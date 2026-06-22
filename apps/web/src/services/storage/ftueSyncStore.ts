import { createIndexedDbKeyValueStore } from '@/services/storage/indexedDbKeyValueStore';

const OFFLINE_STORAGE_DB_NAME = 'pequemente_offline';
const OFFLINE_STORAGE_STORE_NAME = 'kv';
const KEY = 'ftue:sync:v1';
const FALLBACK_KEY = 'pequemente_ftue_sync_payload';
const OFFLINE_STORAGE_DB_VERSION = 2;

const kv = createIndexedDbKeyValueStore({
  dbName: OFFLINE_STORAGE_DB_NAME,
  storeName: OFFLINE_STORAGE_STORE_NAME,
  version: OFFLINE_STORAGE_DB_VERSION,
});

export type FtueSyncPayload = {
  role: 'kid' | 'parent' | 'teacher';
  parentName: string;
  parentEmail?: string;
  teacherEmail?: string;
  language?: string;
  consentSettings?: Record<string, unknown>;
  parentSettings?: {
    screenTimeLimit?: number;
    ageAppropriateOnly?: boolean;
    allowCompetitive?: boolean;
    allowSocial?: boolean;
  };
  childProfile?: {
    name: string;
    avatar: string;
    age: number;
    language?: string;
  };
  completedAtIso: string;
};

function readFallback(): FtueSyncPayload | null {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as FtueSyncPayload;
  } catch {
    return null;
  }
}

function writeFallback(payload: FtueSyncPayload): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

function clearFallback(): void {
  try {
    localStorage.removeItem(FALLBACK_KEY);
  } catch {
    // ignore
  }
}

export const ftueSyncStore = {
  isSupported: kv.isSupported,

  async load(): Promise<FtueSyncPayload | null> {
    try {
      const marker = await kv.getItem<FtueSyncPayload>(KEY);
      if (marker) return marker;
    } catch (e) {
      console.warn('[ftueSyncStore] load from IndexedDB failed', e);
    }

    return readFallback();
  },

  async set(payload: FtueSyncPayload): Promise<void> {
    try {
      await kv.setItem(KEY, payload);
    } catch (e) {
      console.warn('[ftueSyncStore] set to IndexedDB failed', e);
    }

    writeFallback(payload);
  },

  async clear(): Promise<void> {
    try {
      await kv.removeItem(KEY);
    } catch (e) {
      console.warn('[ftueSyncStore] clear from IndexedDB failed', e);
    }

    clearFallback();
  },
} as const;

