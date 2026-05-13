import { createIndexedDbKeyValueStore } from '@/services/storage/indexedDbKeyValueStore';

// IndexedDB-backed FTUE draft persistence (PWA/offline resume)
// - stores only the draft state (multi-step form progress)
// - completion flag remains in localStorage for quick gating
// NOTE: Must use DB_VERSION 2 to match IndexedDbProfileStoreAdapter and IndexedDbPendingActionsQueueAdapter

const DB_NAME = 'pequemente_offline';
const STORE_NAME = 'kv';
const KEY = 'ftue:draft:v1';
const DB_VERSION = 2; // Must match other adapters using pequemente_offline

const kv = createIndexedDbKeyValueStore({ dbName: DB_NAME, storeName: STORE_NAME, version: DB_VERSION });

export const ftueDraftStore = {
  isSupported: kv.isSupported,

  async load<T>(): Promise<T | null> {
    try {
      return await kv.getItem<T>(KEY);
    } catch (e) {
      console.warn('[ftueDraftStore] load failed', e);
      return null;
    }
  },

  async save<T>(draft: T): Promise<void> {
    try {
      await kv.setItem(KEY, draft);
    } catch (e) {
      console.warn('[ftueDraftStore] save failed', e);
    }
  },

  async clear(): Promise<void> {
    try {
      await kv.removeItem(KEY);
    } catch (e) {
      console.warn('[ftueDraftStore] clear failed', e);
    }
  },
} as const;

