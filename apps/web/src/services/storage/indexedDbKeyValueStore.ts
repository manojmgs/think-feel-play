// Minimal IndexedDB key-value store (no external deps)
// Use for PWA/offline persistence where localStorage is too fragile.

export type IndexedDbKvValue = unknown;

type OpenDbOptions = {
  dbName: string;
  storeName: string;
  version?: number;
  /**
   * Optional custom opener. Use when the database is shared by multiple stores
   * and needs a single schema (see `offlineDb.openOfflineDb`). When omitted, a
   * single-store database is created for `storeName`.
   */
  open?: () => Promise<IDBDatabase>;
};

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDb({ dbName, storeName, version = 1 }: OpenDbOptions): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error('indexeddb_unavailable'));
      return;
    }

    const req = window.indexedDB.open(dbName, version);

    req.onerror = () => reject(req.error || new Error('indexeddb_open_failed'));

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName);
      }
    };

    req.onsuccess = () => resolve(req.result);
  });
}

function txGet<T>(db: IDBDatabase, storeName: string, key: string): Promise<T | null> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onerror = () => reject(req.error || new Error('indexeddb_get_failed'));
    req.onsuccess = () => resolve((req.result as T) ?? null);
  });
}

function txSet(db: IDBDatabase, storeName: string, key: string, value: IndexedDbKvValue): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req: IDBRequest<IDBValidKey> = store.put(value as unknown, key);
    req.onerror = () => reject(req.error || new Error('indexeddb_put_failed'));
    req.onsuccess = () => resolve();
  });
}

function txRemove(db: IDBDatabase, storeName: string, key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onerror = () => reject(req.error || new Error('indexeddb_delete_failed'));
    req.onsuccess = () => resolve();
  });
}

export function createIndexedDbKeyValueStore(opts: OpenDbOptions) {
  let dbPromise: Promise<IDBDatabase> | null = null;

  const getDb = () => {
    if (!dbPromise) dbPromise = (opts.open ?? (() => openDb(opts)))();
    return dbPromise;
  };

  return {
    isSupported: hasIndexedDb,
    async getItem<T>(key: string): Promise<T | null> {
      const db = await getDb();
      return await txGet<T>(db, opts.storeName, key);
    },
    async setItem(key: string, value: IndexedDbKvValue): Promise<void> {
      const db = await getDb();
      await txSet(db, opts.storeName, key, value);
    },
    async removeItem(key: string): Promise<void> {
      const db = await getDb();
      await txRemove(db, opts.storeName, key);
    },
  } as const;
}
