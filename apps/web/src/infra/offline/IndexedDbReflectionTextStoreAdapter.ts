/**
 * IndexedDbReflectionTextStoreAdapter — durable, IndexedDB-ONLY store for
 * sensitive reflection free-text (MODULE_BIBLE §5: IndexedDB durable, never
 * localStorage source of truth; §16 reflection PII).
 *
 * HARD RULE: free-text lives in IndexedDB only. There is NO localStorage /
 * sessionStorage / generic-metadata fallback. If IndexedDB is unavailable,
 * blocked, quota-limited, or a write fails, text is dropped and `textSaved`
 * is false — metadata-bearing fields still persist when IndexedDB works.
 * Never logs learner-authored text — only error categories.
 *
 * Scope: this slice persists the full ReflectionEntry (incl. text) in the
 * dedicated `reflection_text` store. A separate metadata-only adapter (reusing
 * session_answers) is out of scope; the ConsentGuardedStore decorator strips
 * text before it reaches here when policy denies retention.
 */

import type { IReflectionStore, StoreSaveOutcome } from '@pequemente/reflection';
import type { ReflectionEntry } from '@pequemente/reflection';
import { OFFLINE_STORES, openOfflineDb, resetOfflineDb } from '@/services/storage/offlineDb';

const STORE = OFFLINE_STORES.reflectionText;

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

export class IndexedDbReflectionTextStoreAdapter implements IReflectionStore {
  resetConnection(): void {
    resetOfflineDb();
  }

  isAvailable(): boolean {
    return hasIndexedDb();
  }

  /** Persist a reflection; upsert by deterministic idempotencyKey (no dupes). */
  async save(entry: ReflectionEntry): Promise<StoreSaveOutcome> {
    if (!hasIndexedDb()) return { textSaved: false };
    try {
      const db = await openOfflineDb();
      const existing = await getByIdempotencyKey(db, entry.idempotencyKey);
      const record: ReflectionEntry = existing
        ? { ...entry, reflectionId: existing.reflectionId, createdAt: existing.createdAt, updatedAt: new Date().toISOString(), textVersion: existing.textVersion + (entry.text ? 1 : 0) }
        : entry;
      await put(db, record);
      return { textSaved: !!entry.text };
    } catch (e) {
      console.warn('[reflectionText] save failed:', errorCategory(e));
      return { textSaved: false };
    }
  }

  async loadForChild(childProfileId: string): Promise<ReflectionEntry[]> {
    if (!hasIndexedDb()) return [];
    try {
      const db = await openOfflineDb();
      return await getAllByIndex(db, 'childProfileId', childProfileId);
    } catch (e) {
      console.warn('[reflectionText] load failed:', errorCategory(e));
      return [];
    }
  }

  async eraseForChild(childProfileId: string): Promise<void> {
    await this.deleteMatching((e) => e.childProfileId === childProfileId);
  }

  async purgeBefore(isoTimestamp: string): Promise<void> {
    await this.deleteMatching((e) => e.createdAt < isoTimestamp);
  }

  private async deleteMatching(pred: (e: ReflectionEntry) => boolean): Promise<void> {
    if (!hasIndexedDb()) return;
    try {
      const db = await openOfflineDb();
      const all = await getAll(db);
      await Promise.all(all.filter(pred).map((e) => del(db, e.reflectionId)));
    } catch (e) {
      console.warn('[reflectionText] purge failed:', errorCategory(e));
    }
  }
}

function getByIdempotencyKey(db: IDBDatabase, key: string): Promise<ReflectionEntry | null> {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).index('idempotencyKey').get(key);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve((req.result as ReflectionEntry) ?? null);
  });
}

function put(db: IDBDatabase, record: ReflectionEntry): Promise<void> {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readwrite').objectStore(STORE).put(record);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve();
  });
}

function del(db: IDBDatabase, reflectionId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readwrite').objectStore(STORE).delete(reflectionId);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve();
  });
}

function getAll(db: IDBDatabase): Promise<ReflectionEntry[]> {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve((req.result as ReflectionEntry[]) ?? []);
  });
}

function getAllByIndex(db: IDBDatabase, index: string, value: string): Promise<ReflectionEntry[]> {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).index(index).getAll(value);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve((req.result as ReflectionEntry[]) ?? []);
  });
}

/** Safe error label — never includes learner text. */
function errorCategory(e: unknown): string {
  return e instanceof Error ? e.name || 'error' : 'unknown';
}
