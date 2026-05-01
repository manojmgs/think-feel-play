/**
 * Port: Pending Actions Queue — offline action queue with retry semantics.
 *
 * Every write operation (profile create, FTUE complete, etc.) is captured
 * as a PendingAction and replayed when connectivity returns.
 *
 * Actions are FIFO-ordered by createdAt and carry a clientActionId for
 * idempotent replay on the server.
 *
 * Concrete adapter: IndexedDbPendingActionsQueueAdapter (apps/web/src/infra/offline/)
 */

export type PendingActionType =
  | 'CREATE_PROFILE'
  | 'SET_PARENT_EMAIL'
  | 'FTUE_COMPLETE'
  | 'UPDATE_PROFILE'
  | 'MIGRATE_DEMO'
  | 'GAME_SESSION_COMPLETE'
  | 'PROGRESS_UPDATE'
  | 'LOGIN_TRACK'
  | 'PARENT_PIN_UPDATE'
  | 'SUBSCRIPTION_UPDATE';

export interface PendingAction {
  /** UUID — also used as the idempotency key (clientActionId) sent to backend. */
  id: string;
  type: PendingActionType;
  payload: Record<string, unknown>;
  createdAt: number;
  retryCount: number;
  /** Optional: original UID at time of enqueue. Used for demo→real migration. */
  originUid?: string;
}

export interface IPendingActionsQueue {
  /** Add an action to the end of the queue. */
  enqueue(action: PendingAction): Promise<void>;

  /** Remove and return the oldest action. Returns null if empty. */
  dequeue(): Promise<PendingAction | null>;

  /** Return the oldest action without removing it. Returns null if empty. */
  peek(): Promise<PendingAction | null>;

  /** Return all queued actions in FIFO order. */
  getAll(): Promise<PendingAction[]>;

  /** Return the number of queued actions. */
  count(): Promise<number>;

  /** Remove a specific action by id. */
  remove(id: string): Promise<void>;

  /** Update an existing action (e.g., bump retryCount). */
  update(action: PendingAction): Promise<void>;

  /** Clear all queued actions. */
  clear(): Promise<void>;

  /** Re-key all actions from oldUid to newUid (demo→real migration). */
  migrateUid(oldUid: string, newUid: string): Promise<number>;

  /** Check if the underlying storage is available. */
  isAvailable(): boolean;
}

