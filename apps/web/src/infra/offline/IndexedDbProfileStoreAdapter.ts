/**
 * IndexedDB-backed Offline Profile Store adapter.
 *
 * Uses the `pequemente_offline` database with a `profiles` object store.
 * All operations are async and safe to call when IndexedDB is unavailable
 * (methods resolve gracefully with empty data or no-op).
 */

import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';
import { OFFLINE_STORES, openOfflineDb, resetOfflineDb } from '@/services/storage/offlineDb';

const OFFLINE_STORAGE_STORE_NAME = OFFLINE_STORES.profiles;

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

export class IndexedDbProfileStoreAdapter implements IOfflineProfileStore {
  private getDb(): Promise<IDBDatabase> {
    return openOfflineDb();
  }

  /** Reset cached DB connection (useful for testing). */
  resetConnection(): void {
    resetOfflineDb();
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

