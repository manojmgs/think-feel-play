/**
 * Storage Service
 *
 * Handles localStorage operations for user profiles
 */

import type { UserProfile } from '../AuthCore';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

const STORAGE_KEY = 'userProfile';

/**
 * Save user profile to localStorage
 */
export function saveUserToStorage(profile: UserProfile): void {
  try {
    browserStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn('[StorageService] Failed to save user to localStorage:', error);
  }
}

/**
 * Load user profile from localStorage
 */
export function loadUserFromStorage(): UserProfile | null {
  try {
    const stored = browserStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return null;
  } catch (error) {
    console.warn('[StorageService] Failed to load user from localStorage:', error);
    return null;
  }
}

/**
 * Clear user profile from localStorage
 */
export function clearUserFromStorage(): void {
  try {
    browserStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('[StorageService] Failed to clear user from localStorage:', error);
  }
}

/**
 * Simple ID generator for fallback
 */
export function generateUserId(): string {
  if (typeof crypto !== 'undefined') {
    try {
      const c = crypto as unknown as { randomUUID?: () => string };
      if (typeof c.randomUUID === 'function') return c.randomUUID();
    } catch {
      // ignore
    }
  }
  return Math.random().toString(36).substring(2, 15);
}

