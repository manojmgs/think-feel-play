import { createIndexedDbKeyValueStore } from '@/services/storage/indexedDbKeyValueStore';

// IndexedDB-backed FTUE completion metadata.
// The completion flag itself is localStorage-only; this store only keeps
// the durable role/timestamp payload used after the flag is already set.
// NOTE: Must use DB_VERSION 2 to match IndexedDbProfileStoreAdapter and IndexedDbPendingActionsQueueAdapter

const OFFLINE_STORAGE_DB_NAME = 'pequemente_offline';
const OFFLINE_STORAGE_STORE_NAME = 'kv';
const KEY = 'ftue:completed:v1';
const OFFLINE_STORAGE_DB_VERSION = 2; // Must match other adapters using pequemente_offline

const kv = createIndexedDbKeyValueStore({
  dbName: OFFLINE_STORAGE_DB_NAME,
  storeName: OFFLINE_STORAGE_STORE_NAME,
  version: OFFLINE_STORAGE_DB_VERSION,
});

export type FtueCompletionMarker = {
  completedAtIso: string;
  role?: string | null;
};

export const ftueCompletionStore = {
  isSupported: kv.isSupported,

  async load(): Promise<FtueCompletionMarker | null> {
    try {
      return await kv.getItem<FtueCompletionMarker>(KEY);
    } catch (e) {
      console.warn('[ftueCompletionStore] load failed', e);
      return null;
    }
  },

  async set(marker: FtueCompletionMarker): Promise<void> {
    try {
      await kv.setItem(KEY, marker);
    } catch (e) {
      console.warn('[ftueCompletionStore] set failed', e);
    }
  },

  async clear(): Promise<void> {
    try {
      await kv.removeItem(KEY);
    } catch (e) {
      console.warn('[ftueCompletionStore] clear failed', e);
    }
  },
} as const;

