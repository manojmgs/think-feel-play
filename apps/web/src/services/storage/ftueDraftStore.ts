import { offlineKv as kv } from '@/services/storage/offlineDb';

// IndexedDB-backed FTUE draft persistence (PWA/offline resume)
// - stores only the draft state (multi-step form progress)
// - completion flag remains in localStorage for quick gating

const KEY = 'ftue:draft:v1';

export const ftueDraftStore = {
  isSupported: kv.isSupported,

  async load<T>(): Promise<T | null> {
    try {
      return await kv.getItem<T>(KEY) ?? readLocalFallback<T>();
    } catch (e) {
      console.warn('[ftueDraftStore] load failed', e);
      return readLocalFallback<T>();
    }
  },

  async save<T>(draft: T): Promise<void> {
    try {
      await kv.setItem(KEY, draft);
      writeLocalFallback(draft);
    } catch (e) {
      console.warn('[ftueDraftStore] save failed', e);
      writeLocalFallback(draft);
    }
  },

  async clear(): Promise<void> {
    try {
      await kv.removeItem(KEY);
      localStorage.removeItem(KEY);
    } catch (e) {
      console.warn('[ftueDraftStore] clear failed', e);
      localStorage.removeItem(KEY);
    }
  },
} as const;

function readLocalFallback<T>(): T | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeLocalFallback<T>(draft: T): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // ignore fallback storage errors
  }
}

