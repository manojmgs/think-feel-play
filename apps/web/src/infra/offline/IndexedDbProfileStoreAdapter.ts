/**
 * IndexedDB-backed Offline Profile Store adapter.
 *
 * Uses the `pequemente_offline` database with a `profiles` object store.
 * All operations are async and safe to call when IndexedDB is unavailable
 * (methods resolve gracefully with empty data or no-op).
 */

import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';

const OFFLINE_STORAGE_DB_NAME = 'pequemente_offline';
const OFFLINE_STORAGE_STORE_NAME = 'profiles';
const OFFLINE_STORAGE_DB_VERSION = 2; // bumped to add `profiles` store alongside existing `kv`

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error('indexeddb_unavailable'));
      return;
    }
    const req = indexedDB.open(OFFLINE_STORAGE_DB_NAME, OFFLINE_STORAGE_DB_VERSION);
    req.onerror = () => reject(req.error ?? new Error('indexeddb_open_failed'));
    req.onupgradeneeded = () => {
      const db = req.result;
      // Preserve existing `kv` store (used by ftueCompletionStore)
      if (!db.objectStoreNames.contains('kv')) {
        db.createObjectStore('kv');
      }
      if (!db.objectStoreNames.contains(OFFLINE_STORAGE_STORE_NAME)) {
        db.createObjectStore(OFFLINE_STORAGE_STORE_NAME, { keyPath: 'uid' });
      }
      // Also create pending_actions store while we're upgrading
      if (!db.objectStoreNames.contains('pending_actions')) {
        const store = db.createObjectStore('pending_actions', { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
  });
}

export class IndexedDbProfileStoreAdapter implements IOfflineProfileStore {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDb(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = openDb().catch((e) => {
        this.dbPromise = null; // Reset on failure so next call retries
        throw e;
      });
    }
    return this.dbPromise;
  }

  /** Reset cached DB connection (useful for testing). */
  resetConnection(): void {
    this.dbPromise = null;
  }

  isAvailable(): boolean {
    return hasIndexedDb();
  }

  async getAll(): Promise<OfflineProfile[]> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readonly');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.getAll();
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve((req.result as OfflineProfile[]) ?? []);
      });
    } catch {
      return [];
    }
  }

  async getById(uid: string): Promise<OfflineProfile | null> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readonly');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.get(uid);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve((req.result as OfflineProfile) ?? null);
      });
    } catch {
      return null;
    }
  }

  async upsert(profile: OfflineProfile): Promise<void> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.put(profile);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve();
      });
    } catch (e) {
      console.warn('[IndexedDbProfileStoreAdapter] upsert failed', e);
    }
  }

  async delete(uid: string): Promise<void> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.delete(uid);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve();
      });
    } catch (e) {
      console.warn('[IndexedDbProfileStoreAdapter] delete failed', e);
    }
  }

  async clear(): Promise<void> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.clear();
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve();
      });
    } catch (e) {
      console.warn('[IndexedDbProfileStoreAdapter] clear failed', e);
    }
  }
}

