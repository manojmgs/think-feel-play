/**
 * Cloud Profile Service - Handles re-entry flow for existing accounts
 *
 * Problem:
 * - When user logs in from another browser, they enter FTUE again
 * - Parent PIN step then asks for PIN again instead of loading from cloud
 *
 * Solution:
 * - Check if profile exists in cloud after parent verification
 * - Load profile data from cloud/local storage
 * - Redirect to dashboard if profile exists
 */

import { ApiClient } from '@/services/api/ApiClient';
import { supabase } from '@/lib/supabase';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

export interface ExistingProfile {
  found: boolean;
  profileId?: string;
  parentEmail?: string;
  displayName?: string;
  hasCloudData?: boolean;
  lastSyncedAt?: string;
}

/**
 * Check if user has an existing profile in the cloud
 * This is called after parent verification succeeds
 */
export async function checkExistingCloudProfile(
  authUserId: string,
  parentEmail: string
): Promise<ExistingProfile> {
  try {
    // First, check via API if this parent already has a profile
    const apiResult = await ApiClient.ftue.getStatus();

    if (apiResult?.data?.userExists) {
      console.info('[CloudProfileService] User already exists in DB', { authUserId, parentEmail });

      // Try to fetch user_profiles via Supabase (may fail due to RLS, but we tried)
      try {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('id, display_name, auth_user_id, created_at, updated_at')
          .eq('auth_user_id', authUserId)
          .maybeSingle();

        if (profile) {
          return {
            found: true,
            profileId: profile.id,
            parentEmail,
            displayName: profile.display_name,
            hasCloudData: true,
            lastSyncedAt: profile.updated_at,
          };
        }
      } catch (dbErr) {
        console.warn('[CloudProfileService] Could not fetch profile from Supabase (RLS?)', dbErr);
        // Fall through to return at least that user exists
      }

      return {
        found: true,
        parentEmail,
        hasCloudData: false,
      };
    }

    return { found: false };
  } catch (err) {
    console.warn('[CloudProfileService] Failed to check existing profile', err);
    return { found: false };
  }
}

/**
 * Load profile data from cloud or local storage
 * Handle gracefully if cloud sync is disabled due to RLS issues
 */
export async function loadExistingProfileData(authUserId: string): Promise<{ success: boolean; profile?: Record<string, unknown>; source?: string }> {
  try {
    // Try to load from Supabase (may fail due to RLS)
    try {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('auth_user_id', authUserId)
        .maybeSingle();

      if (profile) {
        const typedProfile = profile as Record<string, unknown> & { id: string };
        console.info('[CloudProfileService] Loaded profile from Supabase', { id: typedProfile.id });
        return {
          success: true,
          profile: typedProfile,
          source: 'cloud',
        };
      }
    } catch (dbErr) {
      console.warn('[CloudProfileService] Cloud load failed (expected if RLS disabled)', dbErr);
    }

    // Fallback: Try to load from localStorage cache
    const cachedProfile = browserStorage.getItem('pequemente_cached_profile');
    if (cachedProfile) {
      try {
        const profile = JSON.parse(cachedProfile) as Record<string, unknown>;
        const typedProfile = profile as { id?: string };
        console.info('[CloudProfileService] Loaded profile from localStorage cache', { id: typedProfile.id });
        return {
          success: true,
          profile,
          source: 'cache',
        };
      } catch (parseErr) {
        console.warn('[CloudProfileService] Could not parse cached profile', parseErr);
      }
    }

    return { success: false };
  } catch (err) {
    console.error('[CloudProfileService] Unexpected error loading profile', err);
    return { success: false };
  }
}

/**
 * Mark that user has existing account + profile
 * This signals to FTUE to skip interactive steps and just sync
 */
export function markExistingProfileFlow(parentEmail: string, profileId?: string): void {
  try {
    browserStorage.setItem('pequemente_reentry_email', parentEmail);
    if (profileId) {
      browserStorage.setItem('pequemente_reentry_profile_id', profileId);
    }
    console.info('[CloudProfileService] Marked existing profile flow', { parentEmail, profileId });
  } catch {
    // ignore storage errors
  }
}

/**
 * Check if we're in an existing profile re-entry flow
 */
export function isExistingProfileReentry(): boolean {
  try {
    const reentryEmail = browserStorage.getItem('pequemente_reentry_email');
    return !!reentryEmail;
  } catch {
    return false;
  }
}

/**
 * Clear existing profile re-entry markers
 */
export function clearExistingProfileMarkers(): void {
  try {
    browserStorage.removeItem('pequemente_reentry_email');
    browserStorage.removeItem('pequemente_reentry_profile_id');
  } catch {
    // ignore
  }
}

/**
 * Get the re-entry email
 */
export function getReentryEmail(): string | null {
  try {
    return browserStorage.getItem('pequemente_reentry_email');
  } catch {
    return null;
  }
}

/**
 * Cache the profile locally for offline access
 */
export function cacheProfileLocally(profile: Record<string, unknown>): void {
  try {
    browserStorage.setItem('pequemente_cached_profile', JSON.stringify(profile));
    console.info('[CloudProfileService] Cached profile locally');
  } catch {
    console.warn('[CloudProfileService] Could not cache profile');
  }
}



