/**
 * clearAllLocalData — wipe every browser-local store on logout.
 *
 * Logout is destructive by design: it removes the device's offline copy of
 * profiles, sessions, drafts, and cached state. Anything not already synced to
 * the cloud is lost. Callers MUST warn the user and offer a sync first.
 *
 * Order: delete IndexedDB (durable offline source) → clear localStorage and
 * sessionStorage (caches / UI guards). Every step is best-effort and never
 * throws, so logout can always complete.
 */

import { deleteOfflineDb } from './offlineDb';

function clearWebStorage(storage: Storage | undefined): void {
  if (!storage) return;
  try {
    storage.clear();
  } catch {
    // Storage may be unavailable (private mode / disabled). Best-effort only.
  }
}

export async function clearAllLocalData(): Promise<void> {
  try {
    await deleteOfflineDb();
  } catch {
    // deleteOfflineDb already resolves on failure; guard defensively.
  }

  if (typeof window !== 'undefined') {
    clearWebStorage(window.localStorage);
    clearWebStorage(window.sessionStorage);
  }
}
