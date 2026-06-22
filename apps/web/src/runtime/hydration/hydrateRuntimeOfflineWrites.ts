import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';

type RuntimePayload = {
  moduleId?: string;
  kind?: string;
  key?: string;
  data?: unknown;
  ts?: number;
};

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export async function hydrateRuntimeOfflineWrites(): Promise<void> {
  try {
    const items = await offlineSyncQueue.getPendingItems();
    if (!items || items.length === 0) return;

    const writes: Array<{ key: string; ts: number; payload: RuntimePayload }> = [];

    for (const item of items) {
      if (item.type !== 'runtime:offline_write') continue;
      const payload = item.payload as unknown;
      if (!isPlainObject(payload)) {
        console.warn('[hydrateRuntimeOfflineWrites] skipping non-object payload', item.id);
        continue;
      }

      const p = payload as RuntimePayload;
      if (!p.key || typeof p.key !== 'string') {
        console.warn('[hydrateRuntimeOfflineWrites] missing key in payload', item.id, p);
        continue;
      }

      const ts = typeof p.ts === 'number' ? p.ts : Date.now();
      writes.push({ key: p.key, ts, payload: p });
    }

    if (writes.length === 0) return;

    // Dedupe by key, keep newest ts
    const map = new Map<string, { ts: number; payload: RuntimePayload }>();
    for (const w of writes) {
      const existing = map.get(w.key);
      if (!existing || w.ts > existing.ts) map.set(w.key, { ts: w.ts, payload: w.payload });
    }

    const storage = typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
    if (!storage) return;

    for (const [key, entry] of map.entries()) {
      try {
        const kind = entry.payload.kind;
        const data = entry.payload.data === undefined ? null : entry.payload.data;

        // Always remove on clear or explicit null
        if (kind === 'snapshot_clear' || data === null) {
          storage.removeItem(key);
          continue;
        }

        // If a value already exists in localStorage, do not overwrite it.
        try {
          const existing = storage.getItem(key);
          if (existing !== null) {
            // Skip writing to avoid overwriting newer runtime state
            continue;
          }
        } catch (err) {
          console.warn('[hydrateRuntimeOfflineWrites] failed to read existing key', key, err);
          // proceed to attempt write if read failed
        }

        try {
          storage.setItem(key, JSON.stringify(data));
        } catch (err) {
          console.warn('[hydrateRuntimeOfflineWrites] failed to setItem', key, err);
        }
      } catch (err) {
        console.warn('[hydrateRuntimeOfflineWrites] storage op failed for key', key, err);
      }
    }
  } catch (err) {
    console.warn('[hydrateRuntimeOfflineWrites] failed', err);
  }
}
