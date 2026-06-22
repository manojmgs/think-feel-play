/**
 * IndexedDB-backed Pending Actions Queue adapter.
 *
 * Uses the `pequemente_offline` database with a `pending_actions` object store.
 * Actions are stored with a `createdAt` index for FIFO ordering.
 * Each action has a UUID `id` that doubles as the `clientActionId` for
 * idempotent replay on the server.
 */

import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';
import { OFFLINE_STORES, openOfflineDb, resetOfflineDb } from '@/services/storage/offlineDb';

const OFFLINE_STORAGE_STORE_NAME = OFFLINE_STORES.pendingActions;

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

export class IndexedDbPendingActionsQueueAdapter implements IPendingActionsQueue {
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

  async enqueue(action: PendingAction): Promise<void> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.add(action);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve();
      });
    } catch (e) {
      console.warn('[PendingActionsQueue] enqueue failed', e);
    }
  }

  async dequeue(): Promise<PendingAction | null> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const index = store.index('createdAt');
        const cursorReq = index.openCursor();
        cursorReq.onerror = () => reject(cursorReq.error);
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (!cursor) {
            resolve(null);
            return;
          }
          const action = cursor.value as PendingAction;
          cursor.delete();
          resolve(action);
        };
      });
    } catch {
      return null;
    }
  }

  async peek(): Promise<PendingAction | null> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readonly');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const index = store.index('createdAt');
        const cursorReq = index.openCursor();
        cursorReq.onerror = () => reject(cursorReq.error);
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          resolve(cursor ? (cursor.value as PendingAction) : null);
        };
      });
    } catch {
      return null;
    }
  }

  async getAll(): Promise<PendingAction[]> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readonly');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const index = store.index('createdAt');
        const req = index.getAll();
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve((req.result as PendingAction[]) ?? []);
      });
    } catch {
      return [];
    }
  }

  async count(): Promise<number> {
    try {
      const db = await this.getDb();
      // `await` here (not bare `return`) ensures a synchronous `db.transaction`
      // throw is caught below and falls back to 0 instead of escaping.
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readonly');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.count();
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve(req.result);
      });
    } catch {
      return 0;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.delete(id);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve();
      });
    } catch (e) {
      console.warn('[PendingActionsQueue] remove failed', e);
    }
  }

  async update(action: PendingAction): Promise<void> {
    try {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(OFFLINE_STORAGE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(OFFLINE_STORAGE_STORE_NAME);
        const req = store.put(action);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve();
      });
    } catch (e) {
      console.warn('[PendingActionsQueue] update failed', e);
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
      console.warn('[PendingActionsQueue] clear failed', e);
    }
  }

  async migrateUid(oldUid: string, newUid: string): Promise<number> {
    let migrated = 0;
    try {
      const all = await this.getAll();
      for (const action of all) {
        const payloadUid = (action.payload as Record<string, unknown>).uid;
        const originMatches = action.originUid === oldUid;
        const payloadMatches = payloadUid === oldUid;

        if (originMatches || payloadMatches) {
          const updated: PendingAction = {
            ...action,
            originUid: newUid,
            payload: {
              ...action.payload,
              uid: newUid,
              previousUid: oldUid,
            },
          };
          await this.update(updated);
          migrated++;
        }
      }
    } catch (e) {
      console.warn('[PendingActionsQueue] migrateUid failed', e);
    }
    return migrated;
  }
}

