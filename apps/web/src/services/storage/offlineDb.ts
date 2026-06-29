/**
 * offlineDb — single source of truth for the `pequemente_offline` IndexedDB.
 *
 * Every opener of this database MUST go through `openOfflineDb()` so the schema
 * is created consistently. Previously several modules opened the same DB at the
 * same version but each created a different subset of object stores in
 * `onupgradeneeded`. Whichever opener won the startup race fixed the schema and
 * left the other stores missing — surfacing as `NotFoundError` on every sync
 * tick (`[SyncEngine] syncNow failed`). A shared schema + version bump repairs
 * existing broken databases on next load.
 */
import { createIndexedDbKeyValueStore } from './indexedDbKeyValueStore';

export const OFFLINE_DB_NAME = 'pequemente_offline';

/**
 * Schema version. Bump when stores/indexes change.
 * v3 repairs v2 databases that were created with only the `kv` store.
 * v4 adds the `reflection_text` store for sensitive reflection free-text.
 */
export const OFFLINE_DB_VERSION = 4;

export const OFFLINE_STORES = {
  kv: 'kv',
  profiles: 'profiles',
  pendingActions: 'pending_actions',
  reflectionText: 'reflection_text',
} as const;

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

/** Create every store used by any opener. Idempotent across versions. */
function applyOfflineSchema(db: IDBDatabase): void {
  if (!db.objectStoreNames.contains(OFFLINE_STORES.kv)) {
    db.createObjectStore(OFFLINE_STORES.kv);
  }
  if (!db.objectStoreNames.contains(OFFLINE_STORES.profiles)) {
    db.createObjectStore(OFFLINE_STORES.profiles, { keyPath: 'uid' });
  }
  if (!db.objectStoreNames.contains(OFFLINE_STORES.pendingActions)) {
    const store = db.createObjectStore(OFFLINE_STORES.pendingActions, { keyPath: 'id' });
    store.createIndex('createdAt', 'createdAt', { unique: false });
  }
  if (!db.objectStoreNames.contains(OFFLINE_STORES.reflectionText)) {
    const store = db.createObjectStore(OFFLINE_STORES.reflectionText, { keyPath: 'reflectionId' });
    store.createIndex('idempotencyKey', 'idempotencyKey', { unique: true });
    store.createIndex('childProfileId', 'childProfileId', { unique: false });
    store.createIndex('createdAt', 'createdAt', { unique: false });
  }
}

let dbPromise: Promise<IDBDatabase> | null = null;

/** Open the shared offline DB, creating the full schema on first use. */
export function openOfflineDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error('indexeddb_unavailable'));
      return;
    }
    const req = window.indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);
    req.onerror = () => reject(req.error ?? new Error('indexeddb_open_failed'));
    req.onupgradeneeded = () => applyOfflineSchema(req.result);
    req.onsuccess = () => resolve(req.result);
  }).catch((e) => {
    dbPromise = null; // reset on failure so the next call retries
    throw e;
  });
  return dbPromise;
}

/** Reset the cached connection (tests / after `deleteDatabase`). */
export function resetOfflineDb(): void {
  dbPromise = null;
}

/**
 * Delete the entire offline IndexedDB. Used on logout to wipe all locally
 * stored profiles, pending actions, and cached state. Resolves even when
 * IndexedDB is unavailable so logout can never be blocked by storage.
 */
export function deleteOfflineDb(): Promise<void> {
  resetOfflineDb();
  return new Promise<void>((resolve) => {
    if (!hasIndexedDb()) {
      resolve();
      return;
    }
    const req = window.indexedDB.deleteDatabase(OFFLINE_DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

/** Shared key-value store over the `kv` object store of the offline DB. */
export const offlineKv = createIndexedDbKeyValueStore({
  dbName: OFFLINE_DB_NAME,
  storeName: OFFLINE_STORES.kv,
  version: OFFLINE_DB_VERSION,
  open: openOfflineDb,
});
