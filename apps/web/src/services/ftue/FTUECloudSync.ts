/**
 * FTUECloudSync — Cloud-first FTUE state management (Phase 3 refactored)
 *
 * Architecture (write order per ARCHITECT.md):
 *  1. IStoragePort (sync, instant — UI never blocked)
 *  2. Cloud via /api/ftue-<role> (authenticated, with Bearer token)
 *  3. SyncQueue — retried when user authenticates
 *
 * IStoragePort replaces all direct localStorage calls (SOLID-D: DIP).
 * Concrete adapters: BrowserLocalStorageAdapter (prod), InMemoryStorageAdapter (tests).
 * DI: call FTUECloudSync.setStorage(adapter) before first use.
 */

import type { IStoragePort } from '@pequemente/shared/ports/IStoragePort';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import type { SupportedLanguage } from '@/contexts/i18n';

// ─── Domain Types ────────────────────────────────────────────────────────────

/** Canonical FTUE role values — kept in sync with FtueRole enum in ftue.constants.ts */
export type FTUERole = 'parent' | 'kid' | 'teacher';

/** FTUE state shape persisted in storage and synced to cloud. */
export interface FTUEState {
  // Common
  language: SupportedLanguage;
  age_group?: string;
  completed_at?: string;

  // Parent
  parent_email?: string;
  parent_name?: string;
  parent_pin_set?: boolean;
  parent_consent_version?: string;

  // Kid
  kid_name?: string;
  kid_age?: number;
  /** Avatar configuration — persisted as opaque JSON blob */
  avatar_config?: Record<string, unknown>;

  // Teacher
  teacher_name?: string;
  teacher_email?: string;
  teacher_institution?: string;
  teacher_path?: 'school' | 'independent';
  school_code?: string;
}

/** Result of a sync operation. */
export interface SyncResult {
  success: boolean;
  source: 'database' | 'storage' | 'offline';
  queued?: boolean;
  error?: string;
}

// ─── Storage Key Constants (Enum — no magic strings) ────────────────────────

/** Storage keys for FTUE sync — avoids magic strings (coding standards). */
export enum FTUESyncStorageKey {
  QueueV1 = 'ftue_sync_queue_v1',
}

/** Derive cache key for a given role — pure function, CC = 1. */
const cacheKey = (role: FTUERole): string => `ftue_state_${role}_v1`;

// ─── Queue Item Type ──────────────────────────────────────────────────────────

interface FTUEQueueItem {
  id: string;
  role: FTUERole;
  operation: 'create' | 'update' | 'delete';
  payload: FTUEState;
  timestamp: number;
  retry_count: number;
}

// ─── FTUECloudSync (SOLID-D: storage injected via IStoragePort) ──────────────

/**
 * Cloud-first FTUE state manager.
 *
 * Replace storage in tests:
 * ```ts
 * FTUECloudSync.setStorage(new InMemoryStorageAdapter());
 * ```
 */
export class FTUECloudSync {
  /** Injected storage port — default is BrowserLocalStorageAdapter singleton. */
  private static _storage: IStoragePort = browserStorage;

  /**
   * Swap the storage adapter (DI injection point — useful for tests / SSR).
   */
  static setStorage(storage: IStoragePort): void {
    FTUECloudSync._storage = storage;
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  /**
   * Save FTUE state.
   * Write order: IStoragePort first → cloud (if authenticated).
   */
  static async saveFTUEState(
    state: FTUEState,
    role: FTUERole,
    isAuthenticated: boolean,
    accessToken?: string,
  ): Promise<SyncResult> {
    FTUECloudSync._writeToStorage(role, state, isAuthenticated ? 'pending' : 'offline');

    if (!isAuthenticated || !accessToken) {
      // Not yet authenticated — queue for retry when auth is available.
      // Return queued:true so the consumer treats this as expected, not a failure.
      FTUECloudSync.queueFTUESync('update', role, state);
      return { success: false, source: 'storage', queued: true };
    }

    return FTUECloudSync._syncToCloud(state, role, accessToken);
  }

  /**
   * Load FTUE state.
   * Load order: cloud (if authenticated + token) → IStoragePort cache fallback.
   *
   * When authenticated and cloud returns null, skip localStorage if the cached
   * entry has sync_status='offline' (written during an anonymous session).
   * This prevents a stale anonymous FTUE flow from being loaded after login.
   * Authenticated user's cached state (pending/synced) is still used as
   * offline resilience when the cloud is temporarily unavailable.
   */
  static async loadFTUEState(
    role: FTUERole,
    isAuthenticated: boolean,
    accessToken?: string,
  ): Promise<FTUEState | null> {
    if (isAuthenticated && accessToken) {
      const fromCloud = await FTUECloudSync._loadFromCloud(role, accessToken);
      if (fromCloud !== null) {
        FTUECloudSync._writeToStorage(role, fromCloud, 'synced');
        return fromCloud;
      }
      // Cloud returned null. Guard against stale anonymous-session localStorage.
      // Anonymous session writes use sync_status='offline'; authenticated writes
      // use 'pending' or 'synced'. If the cache is 'offline', discard it so the
      // authenticated user gets a clean FTUE start instead of resuming stale steps.
      const syncStatus = FTUECloudSync._readStorageSyncStatus(role);
      if (syncStatus === 'offline') {
        console.info('[FTUECloudSync] Discarding anonymous-session cache (sync_status=offline) for authenticated user');
        try { FTUECloudSync._storage.removeItem(cacheKey(role)); } catch { /* ignore */ }
        return null;
      }
      // 'pending' / 'synced' cache belongs to this authenticated user — use it.
    }

    return FTUECloudSync._readFromStorage(role);
  }

  /**
   * Read only the sync_status metadata from the cached entry.
   * Pure helper — CC = 2.
   */
  private static _readStorageSyncStatus(role: FTUERole): 'pending' | 'synced' | 'offline' | null {
    try {
      const raw = FTUECloudSync._storage.getItem(cacheKey(role));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const status = parsed['sync_status'];
      if (status === 'pending' || status === 'synced' || status === 'offline') return status;
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Retry all pending FTUE syncs — call when user authenticates.
   */
  static async retrySyncQueue(isAuthenticated: boolean, accessToken?: string): Promise<void> {
    if (!isAuthenticated || !accessToken) return;

    const queue = FTUECloudSync._readQueue();
    if (queue.length === 0) return;

    const completedIds: string[] = [];

    for (const item of queue) {
      const succeeded = await FTUECloudSync._retryQueueItem(item, accessToken);
      if (succeeded) {
        completedIds.push(item.id);
      } else {
        FTUECloudSync._incrementRetry(item.id);
      }
    }

    FTUECloudSync._removeFromQueue(completedIds);
  }

  /**
   * Queue an FTUE sync for later (offline or API failure).
   */
  static queueFTUESync(
    operation: 'create' | 'update' | 'delete',
    role: FTUERole,
    payload: FTUEState,
  ): void {
    const queue = FTUECloudSync._readQueue();
    const existingIndex = queue.findIndex(q => q.role === role);

    const item: FTUEQueueItem = {
      id: `${role}_${Date.now()}`,
      role,
      operation,
      payload,
      timestamp: Date.now(),
      retry_count: 0,
    };

    if (existingIndex >= 0) {
      queue[existingIndex] = item;
    } else {
      queue.push(item);
    }

    FTUECloudSync._writeQueue(queue);
  }

  /** Clear sync queue (testing utility). */
  static clearQueue(): void {
    FTUECloudSync._storage.removeItem(FTUESyncStorageKey.QueueV1);
  }

  /** Queue status for debugging. */
  static getQueueStatus(): { count: number; items: FTUEQueueItem[] } {
    const queue = FTUECloudSync._readQueue();
    return { count: queue.length, items: queue };
  }

  // ─── Private Helpers (each ≤ 15 lines, CC ≤ 3) ────────────────────────────

  private static _writeToStorage(
    role: FTUERole,
    state: FTUEState,
    syncStatus: 'pending' | 'synced' | 'offline',
  ): void {
    try {
      FTUECloudSync._storage.setItem(cacheKey(role), JSON.stringify({
        ...state,
        cached_at: Date.now(),
        sync_status: syncStatus,
      }));
    } catch (e) {
      console.warn('[FTUECloudSync] Failed to write to storage:', e);
    }
  }

  private static _readFromStorage(role: FTUERole): FTUEState | null {
    try {
      const cached = FTUECloudSync._storage.getItem(cacheKey(role));
      if (!cached) return null;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { cached_at: _ca, sync_status: _ss, ...state } = JSON.parse(cached) as Record<string, unknown>;
      return state as unknown as FTUEState;
    } catch (e) {
      console.warn('[FTUECloudSync] Failed to read from storage:', e);
      return null;
    }
  }

  private static async _syncToCloud(
    state: FTUEState,
    role: FTUERole,
    accessToken: string,
  ): Promise<SyncResult> {
    try {
      const response = await fetch(`/api/ftue-${role}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(state),
      });

      if (response.ok) {
        FTUECloudSync._writeToStorage(role, state, 'synced');
        return { success: true, source: 'database' };
      }

      FTUECloudSync.queueFTUESync('update', role, state);
      return { success: false, source: 'storage', queued: true };
    } catch (error) {
      FTUECloudSync.queueFTUESync('update', role, state);
      return { success: false, source: 'storage', queued: true, error: String(error) };
    }
  }

  private static async _loadFromCloud(
    role: FTUERole,
    accessToken: string,
  ): Promise<FTUEState | null> {
    try {
      const response = await fetch(`/api/ftue-${role}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        // API returns { state: FTUEState | null, source: string } — unwrap the envelope.
        const body = await response.json() as { state?: FTUEState | null; [k: string]: unknown };
        // Handle both wrapped format ({ state: {...} }) and legacy flat format.
        const ftueState = (typeof body === 'object' && 'state' in body) ? body.state ?? null : (body as unknown as FTUEState | null);
        return ftueState;
      }
      if (response.status === 404) return null;
    } catch (error) {
      console.warn('[FTUECloudSync] Network error fetching from cloud:', error);
    }
    return null;
  }

  private static async _retryQueueItem(
    item: FTUEQueueItem,
    accessToken: string,
  ): Promise<boolean> {
    try {
      const response = await fetch(`/api/ftue-${item.role}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(item.payload),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private static _readQueue(): FTUEQueueItem[] {
    try {
      const raw = FTUECloudSync._storage.getItem(FTUESyncStorageKey.QueueV1);
      return raw ? JSON.parse(raw) as FTUEQueueItem[] : [];
    } catch {
      return [];
    }
  }

  private static _writeQueue(queue: FTUEQueueItem[]): void {
    try {
      FTUECloudSync._storage.setItem(FTUESyncStorageKey.QueueV1, JSON.stringify(queue));
    } catch (e) {
      console.warn('[FTUECloudSync] Failed to write queue:', e);
    }
  }

  private static _incrementRetry(id: string): void {
    const queue = FTUECloudSync._readQueue();
    const index = queue.findIndex(q => q.id === id);
    if (index >= 0) {
      queue[index] = { ...queue[index], retry_count: queue[index].retry_count + 1 };
      FTUECloudSync._writeQueue(queue);
    }
  }

  private static _removeFromQueue(ids: string[]): void {
    if (ids.length === 0) return;
    const filtered = FTUECloudSync._readQueue().filter(q => !ids.includes(q.id));
    FTUECloudSync._writeQueue(filtered);
  }
}

