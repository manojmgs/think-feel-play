/**
 * Backend Sync Service
 *
 * Handles syncing user data with backend API (MariaDB)
 */

import type { UserProfile } from '../AuthCore';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';
const MAX_SYNC_ATTEMPTS = 3;

interface SyncOptions {
  force?: boolean;
  maxAttempts?: number;
}

/**
 * Sync user with backend
 */
export async function syncUserWithBackend(
  user: UserProfile,
  idToken: string,
  options: SyncOptions = {}
): Promise<boolean> {
  const { maxAttempts = MAX_SYNC_ATTEMPTS } = options;

  try {
    console.info('[BackendSyncService] Syncing user with backend:', {
      userId: user.id,
      firebaseUid: user.firebaseUid,
      hasToken: !!idToken
    });

    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json',
        'X-API-Version': '1.0.0'
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.info('[BackendSyncService] ✅ Backend sync successful:', data);
      return true;
    }

    if (response.status === 404) {
      console.info('[BackendSyncService] User not found in backend, will be created on next API call');
      return true; // Not an error - user will be created by backend
    }

    console.warn('[BackendSyncService] Backend sync returned non-ok status:', response.status);
    return false;

  } catch (error) {
    console.error('[BackendSyncService] Backend sync failed:', error);
    return false;
  }
}

/**
 * Update user on backend
 */
export async function updateUserOnBackend(
  updates: Partial<UserProfile>,
  idToken: string
): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json',
        'X-API-Version': '1.0.0'
      },
      body: JSON.stringify(updates)
    });

    if (response.ok) {
      console.info('[BackendSyncService] ✅ User updated on backend');
      return true;
    }

    console.warn('[BackendSyncService] Backend update failed:', response.status);
    return false;

  } catch (error) {
    console.error('[BackendSyncService] Backend update error:', error);
    return false;
  }
}

