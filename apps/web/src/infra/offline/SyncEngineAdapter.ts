/**
 * Sync Engine Adapter — orchestrates offline→online action replay.
 *
 * Strategy:
 * 1. On start(), poll connectivity every POLL_INTERVAL_MS
 * 2. When online, drain the PendingActionsQueue in FIFO order
 * 3. For each action: attempt API → attempt Firestore → fallback skip
 * 4. On failure: bump retryCount, apply exponential backoff
 * 5. After MAX_RETRIES (5): leave action in queue, wait for next cycle
 * 6. On connectivity change: trigger immediate sync
 *
 * All actions carry a `clientActionId` (the action's UUID `id`) for
 * server-side idempotency. The server must ignore duplicate actions.
 */

import type { ISyncEngine, SyncEngineState } from '@pequemente/shared/ports/ISyncEngine';
import type { IConnectivityPort } from '@pequemente/shared/ports/IConnectivityPort';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';
import type { IOfflineProfileStore } from '@pequemente/shared/ports/IOfflineProfileStore';

const POLL_INTERVAL_MS = 30_000; // 30 seconds
const MAX_RETRIES = 5;
const BASE_BACKOFF_MS = 1_000; // 1 second

export interface SyncActionHandler {
  /**
   * Process a single pending action.
   * Returns true if the action was successfully synced (and should be removed).
   * Returns false if the action should be retried later.
   * Throws on unrecoverable errors (action will NOT be retried).
   */
  handle(action: PendingAction, context: {
    apiAvailable: boolean;
    firestoreAvailable: boolean;
  }): Promise<boolean>;
}

export class SyncEngineAdapter implements ISyncEngine {
  private readonly connectivity: IConnectivityPort;
  private readonly queue: IPendingActionsQueue;
  private readonly profileStore: IOfflineProfileStore;
  private readonly actionHandler: SyncActionHandler;
  private listeners = new Set<(state: SyncEngineState) => void>();
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private connectivityUnsub: (() => void) | null = null;
  private syncing = false;

  private state: SyncEngineState = {
    status: 'idle',
    pendingCount: 0,
    lastSyncAt: null,
    lastError: null,
  };

  constructor(
    connectivity: IConnectivityPort,
    queue: IPendingActionsQueue,
    profileStore: IOfflineProfileStore,
    actionHandler: SyncActionHandler,
  ) {
    this.connectivity = connectivity;
    this.queue = queue;
    this.profileStore = profileStore;
    this.actionHandler = actionHandler;
  }

  start(): void {
    if (this.pollTimer) return; // already running

    // Poll periodically
    this.pollTimer = setInterval(() => {
      void this.syncNow();
    }, POLL_INTERVAL_MS);

    // React to connectivity changes
    this.connectivityUnsub = this.connectivity.onStatusChange((status) => {
      if (status.online && (status.apiAvailable || status.firestoreAvailable)) {
        void this.syncNow();
      }
    });

    // Initial sync attempt
    void this.syncNow();
  }

  stop(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    if (this.connectivityUnsub) {
      this.connectivityUnsub();
      this.connectivityUnsub = null;
    }
    this.updateState({ status: 'stopped' });
  }

  async syncNow(): Promise<void> {
    // Prevent concurrent sync cycles
    if (this.syncing) return;
    this.syncing = true;

    try {
      const pendingCount = await this.queue.count();
      if (pendingCount === 0) {
        this.updateState({ status: 'idle', pendingCount: 0 });
        return;
      }

      // Check connectivity
      const connStatus = await this.connectivity.refresh();
      if (!connStatus.online) {
        this.updateState({ status: 'waiting', pendingCount });
        return;
      }

      if (!connStatus.apiAvailable && !connStatus.firestoreAvailable) {
        this.updateState({ status: 'waiting', pendingCount });
        return;
      }

      this.updateState({ status: 'syncing', pendingCount });

      // Process all actions in FIFO order
      const actions = await this.queue.getAll();
      let processedCount = 0;

      for (const action of actions) {
        // Skip actions that have exceeded max retries
        if (action.retryCount >= MAX_RETRIES) {
          continue;
        }

        // Apply exponential backoff: skip if not enough time has passed
        if (action.retryCount > 0) {
          const backoffMs = BASE_BACKOFF_MS * Math.pow(2, action.retryCount - 1);
          const nextRetryAt = action.createdAt + backoffMs * action.retryCount;
          if (Date.now() < nextRetryAt) {
            continue;
          }
        }

        try {
          const success = await this.actionHandler.handle(action, {
            apiAvailable: connStatus.apiAvailable,
            firestoreAvailable: connStatus.firestoreAvailable,
          });

          if (success) {
            await this.queue.remove(action.id);
            processedCount++;
          } else {
            // Retry later — bump retryCount
            await this.queue.update({
              ...action,
              retryCount: action.retryCount + 1,
            });
          }
        } catch (e) {
          console.warn('[SyncEngine] Action handler threw for', action.type, e);
          // Bump retry count on unexpected errors
          await this.queue.update({
            ...action,
            retryCount: action.retryCount + 1,
          });
        }
      }

      const remaining = await this.queue.count();
      this.updateState({
        status: remaining > 0 ? 'waiting' : 'idle',
        pendingCount: remaining,
        lastSyncAt: Date.now(),
        lastError: null,
      });

      if (processedCount > 0) {
        console.info(`[SyncEngine] Synced ${processedCount} actions, ${remaining} remaining`);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown sync error';
      console.warn('[SyncEngine] syncNow failed', e);
      this.updateState({ status: 'waiting', lastError: msg });
    } finally {
      this.syncing = false;
    }
  }

  getState(): SyncEngineState {
    return { ...this.state };
  }

  onStateChange(listener: (state: SyncEngineState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  destroy(): void {
    this.stop();
    this.listeners.clear();
  }

  private updateState(partial: Partial<SyncEngineState>): void {
    this.state = { ...this.state, ...partial };
    const snapshot = { ...this.state };
    for (const listener of this.listeners) {
      try {
        listener(snapshot);
      } catch (e) {
        console.warn('[SyncEngine] listener error', e);
      }
    }
  }
}

/**
 * Default action handler — sends actions to API with clientActionId header.
 * Falls back to Firestore if API is unavailable.
 */
export class DefaultSyncActionHandler implements SyncActionHandler {
  private readonly apiBaseUrl: string;
  /** Optional token factory — injected by bootstrap so auth headers are sent. */
  private readonly getToken: () => Promise<string | null>;

  constructor(
    apiBaseUrl = '/api/v1',
    getToken: () => Promise<string | null> = async () => null,
  ) {
    this.apiBaseUrl = apiBaseUrl;
    this.getToken = getToken;
  }

  private async buildHeaders(actionId: string): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Client-Action-Id': actionId,
    };
    try {
      const token = await this.getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    } catch {
      // non-blocking — proceed without auth header
    }
    return headers;
  }

  async handle(
    action: PendingAction,
    context: { apiAvailable: boolean; firestoreAvailable: boolean },
  ): Promise<boolean> {
    // Try API first
    if (context.apiAvailable) {
      try {
        const headers = await this.buildHeaders(action.id);
        const response = await fetch(`${this.apiBaseUrl}/offline-sync/actions`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            clientActionId: action.id,
            type: action.type,
            payload: action.payload,
            createdAt: action.createdAt,
          }),
        });

        // 2xx = success, 409 = already processed (idempotent), both mean "done"
        if (response.ok || response.status === 409) {
          return true;
        }

        // 4xx (except 409) = client error, don't retry
        if (response.status >= 400 && response.status < 500) {
          console.warn('[DefaultSyncActionHandler] Client error for', action.type, response.status);
          return true; // Remove from queue — retrying won't help
        }

        // 5xx = server error, retry
        return false;
      } catch {
        // Network error — fall through to Firestore
      }
    }

    // Try Firestore fallback
    if (context.firestoreAvailable) {
      try {
        // Dynamic import to avoid loading Firebase when not needed
        const { getFirestore, doc, setDoc } = await import('firebase/firestore');
        const db = getFirestore();
        const docRef = doc(db, 'pending_actions', action.id);
        await setDoc(docRef, {
          clientActionId: action.id,
          type: action.type,
          payload: action.payload,
          createdAt: action.createdAt,
          syncedAt: Date.now(),
        });
        return true;
      } catch (e) {
        console.warn('[DefaultSyncActionHandler] Firestore write failed', e);
        return false;
      }
    }

    // Neither available — retry later
    return false;
  }
}

