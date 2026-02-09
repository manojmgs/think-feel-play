const STORAGE_KEY = 'pequemente_ftue_state';
const COMPLETED_KEY = 'pequemente_ftue_completed';

import { ftueDraftStore } from '@/services/storage/ftueDraftStore';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';

export function isFTUECompleted(): boolean {
  try {
    return localStorage.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function resetFTUE(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(COMPLETED_KEY);
  } catch {
    // Ignore
  }

  // Also clear IndexedDB draft + completion (best-effort)
  void ftueDraftStore.clear();
  void ftueCompletionStore.clear();
}
