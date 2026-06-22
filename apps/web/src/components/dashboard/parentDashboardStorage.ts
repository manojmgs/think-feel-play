/**
 * ParentDashboard Storage & Portal Helpers
 *
 * Extracts storage operations and feature flag checks from the main component.
 * Reduces complexity and centralizes localStorage usage.
 */

import { browserStorageAdapter } from '@pequemente/shared/infra/BrowserStorageAdapter';
import type { ChildSettings } from './childSettingsStorageHelpers';

/**
 * Check if parent portal feature is enabled
 * @returns true if portal is enabled in localStorage
 */
export function isParentPortalEnabled(): boolean {
  try {
    return browserStorageAdapter.getItem('pequemente_parent_portal_enabled') === 'true';
  } catch {
    return false;
  }
}

/**
 * Check if current session is a demo session with parent role
 * @returns true if demo session is active for parent
 */
export function isDemoParentSession(): boolean {
  try {
    const raw = browserStorageAdapter.getItem('pequemente_demo_metadata');
    if (!raw) return false;
    const meta = JSON.parse(raw) as { isDemo?: boolean; role?: string };
    return !!meta?.isDemo && meta.role === 'parent';
  } catch {
    return false;
  }
}

/**
 * Get parent email from FTUE state (fallback when not in auth context)
 * @returns email or null
 */
export function getParentEmailFromFtueState(): string | null {
  try {
    const ftueRaw = browserStorageAdapter.getItem('pequemente_ftue_state');
    if (ftueRaw) {
      const ftue = JSON.parse(ftueRaw) as { parentEmail?: string };
      if (ftue?.parentEmail) return ftue.parentEmail;
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Save child settings to localStorage
 * @param childId - child identifier
 * @param settings - settings object to save
 */
export function saveChildSettings(childId: string | number, settings: ChildSettings): void {
  try {
    const key = `pequemente_child_settings_${childId}`;
    const existingRaw = browserStorageAdapter.getItem(key);
    const existing = existingRaw ? JSON.parse(existingRaw) : {};

    browserStorageAdapter.setItem(
      key,
      JSON.stringify({
        ...existing,
        ...settings,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (e) {
    console.error('Failed to save child settings:', e);
  }
}

/**
 * Get child settings from localStorage
 * @param childId - child identifier
 * @returns settings object or empty object
 */
export function getChildSettings(childId: string | number): Record<string, unknown> {
  try {
    const key = `pequemente_child_settings_${childId}`;
    const raw = browserStorageAdapter.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}



