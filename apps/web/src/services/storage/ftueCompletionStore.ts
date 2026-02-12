import { createIndexedDbKeyValueStore } from '@/services/storage/indexedDbKeyValueStore';

// IndexedDB-backed FTUE completion marker.
// Needed for PWA/offline resilience when localStorage is cleared.

const DB_NAME = 'pequemente_offline';
const STORE_NAME = 'kv';
const KEY = 'ftue:completed:v1';

const kv = createIndexedDbKeyValueStore({ dbName: DB_NAME, storeName: STORE_NAME, version: 1 });

export type FtueCompletionMarker = {
  completed: true;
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

