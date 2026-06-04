/**
 * OfflineSyncQueue — Unified IndexedDB-backed queue for all offline writes.
 *
 * All mutations (profile creates, session results, FTUE completions, question
 * uploads) go through this queue. Writes are persisted locally first and flushed
 * to the backend when the network is available.
 *
 * Architecture:
 * - IndexedDB primary store (durable across page reloads)
 * - localStorage fast-path for critical markers (FTUE completed)
 * - Automatic flush on `online` event + periodic retry
 * - Exponential backoff per item on transient failures
 * - Permanent-failure items are moved to a dead-letter store after MAX_ATTEMPTS
 *
 * @module services/storage/OfflineSyncQueue
 */

import { createIndexedDbKeyValueStore } from './indexedDbKeyValueStore';

// ─── Types ───────────────────────────────────────────────────────────────────

export type SyncItemType =
  | 'profile:create'
  | 'profile:update'
  | 'profile:delete'
  | 'session:save'
  | 'ftue:complete'
  | 'question:submit'
  /** Sprint 3: GDPR consent sync — only when analytics consent is given */
  | 'consent:save'
  /** Runtime offline write durability record. */
  | 'runtime:offline_write';

export interface SyncQueueItem {
  /** Unique ID for this queue entry */
  id: string;
  /** Discriminator for the handler to use */
  type: SyncItemType;
  /** Serializable payload */
  payload: Record<string, unknown>;
  /** ISO timestamp of creation */
  createdAt: string;
  /** Number of flush attempts so far */
  attempts: number;
  /** ISO timestamp of last attempt (null if never attempted) */
  lastAttemptAt: string | null;
  /** ISO timestamp of next eligible retry */
  nextRetryAt: string | null;
  /** Last error message (for debugging) */
  lastError: string | null;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const STORE_KEY = 'offline_sync_queue:v1';
const DEAD_LETTER_KEY = 'offline_sync_dead_letter:v1';
const MAX_ATTEMPTS = 5;
const BASE_BACKOFF_MS = 2_000;
const MAX_BACKOFF_MS = 60_000;
const FLUSH_INTERVAL_MS = 30_000;

// ─── Queue Store (IndexedDB-backed) ─────────────────────────────────────────

const OFFLINE_STORAGE_DB_NAME = 'pequemente_offline';
const OFFLINE_STORAGE_STORE_NAME = 'kv';
const OFFLINE_STORAGE_DB_VERSION = 2;

const kv = createIndexedDbKeyValueStore({
  dbName: OFFLINE_STORAGE_DB_NAME,
  storeName: OFFLINE_STORAGE_STORE_NAME,
  version: OFFLINE_STORAGE_DB_VERSION,
});

const store = {
  async load(): Promise<SyncQueueItem[] | null> {
    try { return await kv.getItem<SyncQueueItem[]>(STORE_KEY); } catch { return null; }
  },
  async save(items: SyncQueueItem[]): Promise<void> {
    try { await kv.setItem(STORE_KEY, items); } catch { /* best-effort */ }
  },
};

const deadLetterStore = {
  async load(): Promise<SyncQueueItem[] | null> {
    try { return await kv.getItem<SyncQueueItem[]>(DEAD_LETTER_KEY); } catch { return null; }
  },
  async save(items: SyncQueueItem[]): Promise<void> {
    try { await kv.setItem(DEAD_LETTER_KEY, items); } catch { /* best-effort */ }
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generateId(): string {
  return `sq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function computeBackoff(attempts: number): number {
  const backoff = BASE_BACKOFF_MS * Math.pow(2, attempts - 1);
  return Math.min(backoff, MAX_BACKOFF_MS);
}

// ─── Handler Registry ────────────────────────────────────────────────────────

type FlushHandler = (item: SyncQueueItem) => Promise<{ success: boolean; permanent?: boolean }>;

const handlers = new Map<SyncItemType, FlushHandler>();

/** Register a flush handler for a given item type */
export function registerSyncHandler(type: SyncItemType, handler: FlushHandler): void {
  handlers.set(type, handler);
}

// ─── Public API ──────────────────────────────────────────────────────────────

/** Enqueue a new item for background sync */
export async function enqueue(type: SyncItemType, payload: Record<string, unknown>): Promise<SyncQueueItem> {
  const item: SyncQueueItem = {
    id: generateId(),
    type,
    payload,
    createdAt: new Date().toISOString(),
    attempts: 0,
    lastAttemptAt: null,
    nextRetryAt: null,
    lastError: null,
  };

  const existing = await store.load() ?? [];
  existing.push(item);
  await store.save(existing);
  return item;
}

/** Get all pending items (for debugging/UI) */
export async function getPendingItems(): Promise<SyncQueueItem[]> {
  return await store.load() ?? [];
}

/** Get dead-letter items */
export async function getDeadLetterItems(): Promise<SyncQueueItem[]> {
  return await deadLetterStore.load() ?? [];
}

/** Flush all eligible items (called on reconnect or periodic timer) */
export async function flush(): Promise<{ flushed: number; failed: number; deadLettered: number }> {
  const items = await store.load() ?? [];
  if (items.length === 0) return { flushed: 0, failed: 0, deadLettered: 0 };

  const now = Date.now();
  let flushed = 0;
  let failed = 0;
  let deadLettered = 0;
  const remaining: SyncQueueItem[] = [];
  const dead: SyncQueueItem[] = [];

  for (const item of items) {
    // Check if eligible for retry
    if (item.nextRetryAt && new Date(item.nextRetryAt).getTime() > now) {
      remaining.push(item);
      continue;
    }

    const handler = handlers.get(item.type);
    if (!handler) {
      // No handler registered — keep for later
      remaining.push(item);
      continue;
    }

    try {
      const result = await handler(item);
      if (result.success) {
        flushed++;
      } else if (result.permanent || item.attempts + 1 >= MAX_ATTEMPTS) {
        // Move to dead letter
        dead.push({ ...item, attempts: item.attempts + 1, lastAttemptAt: new Date().toISOString(), lastError: 'permanent failure or max attempts' });
        deadLettered++;
      } else {
        // Transient failure — schedule retry
        const nextAttempts = item.attempts + 1;
        remaining.push({
          ...item,
          attempts: nextAttempts,
          lastAttemptAt: new Date().toISOString(),
          nextRetryAt: new Date(now + computeBackoff(nextAttempts)).toISOString(),
        });
        failed++;
      }
    } catch (err) {
      const nextAttempts = item.attempts + 1;
      if (nextAttempts >= MAX_ATTEMPTS) {
        dead.push({ ...item, attempts: nextAttempts, lastAttemptAt: new Date().toISOString(), lastError: (err as Error)?.message ?? 'Unknown' });
        deadLettered++;
      } else {
        remaining.push({
          ...item,
          attempts: nextAttempts,
          lastAttemptAt: new Date().toISOString(),
          lastError: (err as Error)?.message ?? 'Unknown',
          nextRetryAt: new Date(now + computeBackoff(nextAttempts)).toISOString(),
        });
        failed++;
      }
    }
  }

  await store.save(remaining);

  if (dead.length > 0) {
    const existingDead = await deadLetterStore.load() ?? [];
    await deadLetterStore.save([...existingDead, ...dead]);
  }

  return { flushed, failed, deadLettered };
}

/** Clear entire queue (for dev/reset) */
export async function clearAll(): Promise<void> {
  await store.save([]);
  await deadLetterStore.save([]);
}

// ─── Auto-flush on network restore + periodic retry ──────────────────────────

let flushInterval: ReturnType<typeof setInterval> | null = null;

function handleOnline(): void {
  void flush();
}

/** Start the background auto-flush (call once at app bootstrap) */
export function startAutoFlush(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('online', handleOnline);

  if (!flushInterval) {
    flushInterval = setInterval(() => {
      if (navigator.onLine) void flush();
    }, FLUSH_INTERVAL_MS);
  }
}

/** Stop auto-flush (for cleanup/testing) */
export function stopAutoFlush(): void {
  if (typeof window === 'undefined') return;

  window.removeEventListener('online', handleOnline);
  if (flushInterval) {
    clearInterval(flushInterval);
    flushInterval = null;
  }
}

// ─── Convenience: single export ──────────────────────────────────────────────

export const offlineSyncQueue = {
  enqueue,
  flush,
  getPendingItems,
  getDeadLetterItems,
  clearAll,
  registerHandler: registerSyncHandler,
  startAutoFlush,
  stopAutoFlush,
} as const;



