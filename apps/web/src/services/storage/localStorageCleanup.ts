/**
 * localStorage Cleanup Service
 *
 * Clears stale demo and FTUE data on app startup to prevent:
 * - Phantom "3 kids" from old demo sessions
 * - Stale language selections
 * - Old FTUE state from previous sessions
 */

import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';

const DEMO_KEYS_TO_CLEAR = [
  'pequemente_demo_profiles',
  'pequemente_demo_state',
  'pequemente_demo_metadata',
  'pequemente_ftue_demo_profiles',
  'ftue_demo_profiles',
];

const FTUE_KEYS_TO_CLEAR_ON_COMPLETION = [
  'pequemente_ftue_state',
  'pequemente_ftue_step',
  'pequemente_ftue_completed',
];

/**
 * Clear stale demo localStorage (run on app startup)
 * Only clears if not currently in active demo mode
 */
export function cleanupStaleDemoData(): void {
  try {
    // Check if we're actively in demo mode right now
    const demoMetadata = localStorage.getItem('pequemente_ftue_demo_metadata');
    const isActiveDemoSession = demoMetadata ? JSON.parse(demoMetadata).isDemo === true : false;

    if (isActiveDemoSession) {
      console.log('[localStorageCleanup] Active demo session detected - skipping cleanup');
      return;
    }

    let cleared = 0;
    for (const key of DEMO_KEYS_TO_CLEAR) {
      try {
        if (localStorage.getItem(key)) {
          localStorage.removeItem(key);
          cleared++;
        }
      } catch {
        // ignore
      }
    }

    if (cleared > 0) {
      console.log(`[localStorageCleanup] Cleared ${cleared} stale demo localStorage keys`);
    }
  } catch (err) {
    console.warn('[localStorageCleanup] Error during cleanup:', err);
  }
}

/**
 * Clear FTUE state after successful completion
 * This prevents old FTUE data from interfering with subsequent sessions
 */
export async function clearFTUEState(): Promise<void> {
  try {
    for (const key of FTUE_KEYS_TO_CLEAR_ON_COMPLETION) {
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore
      }
    }
    await ftueCompletionStore.clear();
    console.log('[localStorageCleanup] Cleared FTUE state from localStorage');
  } catch (err) {
    console.warn('[localStorageCleanup] Error clearing FTUE state:', err);
  }
}

/**
 * Clear all demo-related localStorage (nuclear option)
 * Use only for explicit cleanup, not on app startup
 */
export async function clearAllDemoData(): Promise<void> {
  try {
    const keysToDelete = Object.keys(localStorage)
      .filter(key => key.includes('demo') || key.includes('ftue') || key.includes('pequemente'));

    for (const key of keysToDelete) {
      localStorage.removeItem(key);
    }
    await ftueCompletionStore.clear();
    console.log(`[localStorageCleanup] Cleared ${keysToDelete.length} total localStorage keys`);
  } catch (err) {
    console.warn('[localStorageCleanup] Error clearing all demo data:', err);
  }
}

