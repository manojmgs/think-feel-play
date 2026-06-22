/**
 * ChildSettingsModal Storage Helpers
 *
 * Extracts settings loading logic from localStorage to reduce component complexity.
 */

import { browserStorageAdapter } from '@pequemente/shared/infra/BrowserStorageAdapter';

export interface ChildSettings {
  screenTimeLimit: number; // minutes per day, 0 = unlimited
  ageAppropriateOnly: boolean;
  allowCompetitive: boolean;
  allowSocial: boolean;
}

const DEFAULT_SETTINGS = (childAge: number): ChildSettings => ({
  screenTimeLimit: getRecommendedLimit(childAge),
  ageAppropriateOnly: true,
  allowCompetitive: false,
  allowSocial: false,
});

/**
 * Get recommended screen time limit for age
 */
export function getRecommendedLimit(age: number): number {
  if (age <= 5) return 30;
  if (age <= 9) return 60;
  return 120;
}

/**
 * Load child settings from storage with fallback chain
 *
 * Tries multiple keys in order:
 * 1. Per-child key (by ID)
 * 2. Per-child key (by name) - legacy
 * 3. FTUE state
 *
 * @param childId - child identifier (optional)
 * @param childName - child name (fallback)
 * @param childAge - child age for defaults
 * @returns loaded settings or defaults
 */
export function loadChildSettings(
  childId: string | number | undefined,
  childName: string,
  childAge: number
): ChildSettings {
  try {
    const keys = [
      childId !== undefined ? `pequemente_child_settings_${childId}` : null,
      `pequemente_child_settings_${childName}`,
    ].filter(Boolean) as string[];

    for (const key of keys) {
      const stored = browserStorageAdapter.getItem(key);
      if (!stored) continue;
      const parsed = JSON.parse(stored) as Record<string, any>;
      const direct = loadChildDirectSettings(parsed, childAge);
      if (direct) return direct;
    }

    // Try FTUE state as last resort
    const ftueSettings = loadFromFtueState(childAge);
    if (ftueSettings) return ftueSettings;
  } catch (e) {
    console.error('Failed to load child settings:', e);
  }

  // Return defaults
  return DEFAULT_SETTINGS(childAge);
}

/**
 * Exported API functions below
 */

/**
 * Try loading from FTUE state storage
 */
function loadFromFtueState(childAge: number): ChildSettings | null {
  try {
    const stored = browserStorageAdapter.getItem('pequemente_ftue_state');
    if (!stored) return null;

    const parsed = JSON.parse(stored) as Record<string, any>;
    if (!parsed.parentSettings) return null;

    return {
      screenTimeLimit: parsed.parentSettings.screenTimeLimit ?? getRecommendedLimit(childAge),
      ageAppropriateOnly: parsed.parentSettings.ageAppropriateOnly ?? true,
      allowCompetitive: parsed.parentSettings.allowCompetitive ?? false,
      allowSocial: parsed.parentSettings.allowSocial ?? false,
    };
  } catch {
    return null;
  }
}

/**
 * Try loading from direct child settings storage
 */
function loadChildDirectSettings(
  parsed: Record<string, any>,
  childAge: number
): ChildSettings | null {
  if (parsed.screenTimeLimit === undefined) return null;

  return {
    screenTimeLimit: parsed.screenTimeLimit,
    ageAppropriateOnly: parsed.ageAppropriateOnly ?? true,
    allowCompetitive: parsed.allowCompetitive ?? false,
    allowSocial: parsed.allowSocial ?? false,
  };
}
