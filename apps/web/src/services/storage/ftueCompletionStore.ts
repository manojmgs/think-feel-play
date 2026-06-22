import { offlineKv as kv } from '@/services/storage/offlineDb';

// IndexedDB-backed FTUE completion metadata.
// The completion flag itself is localStorage-only; this store only keeps
// the durable role/timestamp payload used after the flag is already set.

const KEY = 'ftue:completed:v1';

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

