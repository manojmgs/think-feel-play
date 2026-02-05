const STORAGE_KEY = 'pequemente_ftue_state';
const COMPLETED_KEY = 'pequemente_ftue_completed';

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
}
