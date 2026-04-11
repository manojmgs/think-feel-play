/**
 * Port: Sync Engine — orchestrates offline→online action replay.
 *
 * Drains the PendingActionsQueue in order, pushes each action to the
 * available backend (API and/or Firestore), handles retries with
 * exponential backoff, and stops after MAX_RETRIES per action.
 *
 * Concrete adapter: SyncEngineAdapter (apps/web/src/infra/offline/)
 */

export type SyncEngineStatus = 'idle' | 'syncing' | 'waiting' | 'stopped';

export interface SyncEngineState {
  status: SyncEngineStatus;
  pendingCount: number;
  lastSyncAt: number | null;
  lastError: string | null;
}

export interface ISyncEngine {
  /** Start the background sync loop. Idempotent. */
  start(): void;

  /** Stop the background sync loop. */
  stop(): void;

  /** Trigger an immediate sync cycle (returns when cycle completes). */
  syncNow(): Promise<void>;

  /** Get current engine state. */
  getState(): SyncEngineState;

  /** Subscribe to state changes. Returns unsubscribe function. */
  onStateChange(listener: (state: SyncEngineState) => void): () => void;

  /** Tear down the engine (stop + clean up). */
  destroy(): void;
}

