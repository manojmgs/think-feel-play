/**
 * EditChildProfileModal Storage Helpers
 *
 * Centralizes localStorage operations for child profile settings persistence.
 */

import { browserStorageAdapter } from '@pequemente/shared/infra/BrowserStorageAdapter';

export interface ChildProfileSettings {
  screenTimeLimit: number;
  ageAppropriateOnly: boolean;
  allowCompetitive: boolean;
  allowSocial: boolean;
  allowedGames?: string[];
  startingDifficulty?: 'easy' | 'medium' | 'hard' | 'expert';
}

/**
 * Load child profile settings from storage
 * @param childId - child identifier
 * @returns settings object or null if not found
 */
export function loadChildProfileSettings(childId: string | number): ChildProfileSettings | null {
  try {
    const key = `pequemente_child_settings_${childId}`;
    const raw = browserStorageAdapter.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const migrated: Record<string, unknown> = { ...parsed };

    // Handle legacy migration: allowedCategories → allowedGames
    if ((parsed as any).allowedCategories && !(parsed as any).allowedGames) {
      migrated.allowedGames = (parsed as any).allowedCategories;
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete (migrated as any).allowedCategories;
    }

    return migrated as unknown as ChildProfileSettings;
  } catch {
    return null;
  }
}

/**
 * Save child profile settings to storage
 * @param childId - child identifier
 * @param settings - settings to persist
 */
export function saveChildProfileSettings(childId: string | number, settings: ChildProfileSettings): void {
  try {
    const key = `pequemente_child_settings_${childId}`;
    browserStorageAdapter.setItem(key, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to persist child settings locally', e);
  }
}


