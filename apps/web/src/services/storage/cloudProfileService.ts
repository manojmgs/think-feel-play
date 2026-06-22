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
import { FTUE_STORAGE_KEYS } from '@/components/ftue/ftue.constants';
import { markFtueCompleted } from '@/services/ftue/ftueCompletionService';
import { playerRepository } from '@/services/storage/playerRepository';
import { ageFromDob } from '@/config/ageBands';

export interface ExistingProfile {
  found: boolean;
  profileId?: string;
  parentEmail?: string;
  displayName?: string;
  hasCloudData?: boolean;
  lastSyncedAt?: string;
}

async function syncLocalFtueCompletionFromDb(profileCount: number, role: string | null = null): Promise<void> {
  if (profileCount <= 0) return;
  await markFtueCompleted({ role, storage: browserStorage });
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

interface HydratableProfile {
  id: string;
  name: string;
  avatar: string;
  createdAt: string;
  deviceId: string;
  serverId?: string;
  synced?: boolean;
  age?: number;
  dob?: string;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeProfileFingerprint(profile: HydratableProfile): string {
  return [
    profile.name.trim().toLowerCase(),
    profile.avatar.trim(),
    profile.dob ?? '',
    String(profile.age ?? ''),
  ].join('|');
}

function canonicalProfileKey(profile: HydratableProfile): string {
  const serverId = isNonEmptyString(profile.serverId) ? profile.serverId : '';
  if (serverId.length > 0) return `server:${serverId}`;
  if (/^\d+$/.test(profile.id)) return `server:${profile.id}`;
  return `local:${profile.id}`;
}

function resolveHydratableServerId(base: HydratableProfile, incoming: HydratableProfile): string | undefined {
  if (isNonEmptyString(incoming.serverId)) return incoming.serverId;
  if (isNonEmptyString(base.serverId)) return base.serverId;
  if (/^\d+$/.test(incoming.id)) return incoming.id;
  if (/^\d+$/.test(base.id)) return base.id;
  return undefined;
}

function resolveHydratableName(base: HydratableProfile, incoming: HydratableProfile): string {
  return isNonEmptyString(incoming.name) ? incoming.name : base.name;
}

function resolveHydratableAvatar(base: HydratableProfile, incoming: HydratableProfile): string {
  return isNonEmptyString(incoming.avatar) ? incoming.avatar : base.avatar;
}

function resolveHydratableAge(base: HydratableProfile, incoming: HydratableProfile): number | undefined {
  return typeof incoming.age === 'number' ? incoming.age : base.age;
}

function mergeHydratableProfiles(base: HydratableProfile, incoming: HydratableProfile): HydratableProfile {
  const mergedServerId = resolveHydratableServerId(base, incoming);
  return {
    ...base,
    ...incoming,
    id: mergedServerId ?? base.id ?? incoming.id,
    serverId: mergedServerId,
    synced: true,
    createdAt: base.createdAt || incoming.createdAt,
    deviceId: base.deviceId || incoming.deviceId,
    name: resolveHydratableName(base, incoming),
    avatar: resolveHydratableAvatar(base, incoming),
    dob: incoming.dob ?? base.dob,
    age: resolveHydratableAge(base, incoming),
  };
}

function buildHydratableLocalProfile(profile: Record<string, unknown>, deviceId: string): HydratableProfile {
  const dob = resolveHydratableDob(profile);
  return {
    id: String(profile.id ?? ''),
    name: resolveHydratableLabel(profile.name, 'Child'),
    avatar: resolveHydratableLabel(profile.avatar ?? profile.avatar_url, '🧒'),
    createdAt: resolveHydratableCreatedAt(profile),
    deviceId: String(profile.deviceId ?? deviceId),
    serverId: isNonEmptyString(profile.serverId) ? profile.serverId : undefined,
    synced: profile.synced === true,
    dob,
    age: ageFromDob(dob) ?? resolveHydratableAgeValue(profile.age),
  };
}

function buildHydratableServerProfile(profile: Record<string, unknown>, deviceId: string): HydratableProfile {
  const dob = resolveHydratableDob(profile);
  return {
    id: String(profile.id ?? ''),
    name: resolveHydratableLabel(profile.nickname ?? profile.name, 'Child'),
    avatar: resolveHydratableLabel(profile.avatar_url ?? profile.avatar, '🧒'),
    createdAt: resolveHydratableCreatedAt(profile),
    deviceId: String(profile.deviceId ?? deviceId),
    serverId: String(profile.id ?? ''),
    synced: true,
    dob,
    age: ageFromDob(dob) ?? resolveHydratableAgeValue(profile.age),
  };
}

function resolveHydratableDob(profile: Record<string, unknown>): string | undefined {
  if (isNonEmptyString(profile.dob)) return profile.dob;
  if (isNonEmptyString(profile.date_of_birth)) return profile.date_of_birth;
  return undefined;
}

function resolveHydratableLabel(value: unknown, fallback: string): string {
  return isNonEmptyString(value) ? value : fallback;
}

function resolveHydratableCreatedAt(profile: Record<string, unknown>): string {
  if (isNonEmptyString(profile.createdAt)) return profile.createdAt;
  if (isNonEmptyString(profile.created_at)) return profile.created_at;
  return new Date().toISOString();
}

function resolveHydratableAgeValue(value: unknown): number | undefined {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function buildHydratableProfileList(
  profiles: Array<Record<string, unknown>>,
  builder: (profile: Record<string, unknown>, deviceId: string) => HydratableProfile,
  deviceId: string,
): HydratableProfile[] {
  return profiles.map((profile) => builder(profile, deviceId));
}

function buildLocalFingerprintMap(localProfiles: HydratableProfile[]): Map<string, HydratableProfile> {
  const fingerprints = new Map<string, HydratableProfile>();
  for (const profile of localProfiles) {
    if (profile.serverId) continue;
    const fingerprint = normalizeProfileFingerprint(profile);
    if (!fingerprints.has(fingerprint)) {
      fingerprints.set(fingerprint, profile);
    }
  }
  return fingerprints;
}

function findMatchingLocalProfile(
  serverProfile: HydratableProfile,
  localProfiles: HydratableProfile[],
  localByFingerprint: Map<string, HydratableProfile>,
): HydratableProfile | undefined {
  const byId = localProfiles.find((local) => local.serverId === serverProfile.serverId || local.id === serverProfile.id);
  if (byId) return byId;
  return localByFingerprint.get(normalizeProfileFingerprint(serverProfile));
}

function dedupeHydratableProfiles(profiles: HydratableProfile[]): HydratableProfile[] {
  const deduped = new Map<string, HydratableProfile>();

  for (const profile of profiles) {
    const key = canonicalProfileKey(profile);
    const existing = deduped.get(key);
    if (!existing) {
      deduped.set(key, profile);
      continue;
    }

    console.error('[CRITICAL] Duplicate profiles detected after hydration', {
      canonicalKey: key,
      existingId: existing.id,
      incomingId: profile.id,
    });

    deduped.set(key, mergeHydratableProfiles(existing, profile));
  }

  return Array.from(deduped.values());
}

function resolveCurrentProfileId(existingProfiles: HydratableProfile[], nextProfiles: HydratableProfile[]): void {
  try {
    const currentId = browserStorage.getItem(FTUE_STORAGE_KEYS.currentProfileId);
    if (!currentId) return;

    const currentProfile = existingProfiles.find((profile) => profile.id === currentId || profile.serverId === currentId);
    const currentFingerprint = currentProfile ? normalizeProfileFingerprint(currentProfile) : null;

    const match = nextProfiles.find((profile) => {
      if (profile.id === currentId || profile.serverId === currentId) return true;
      if (!currentFingerprint) return false;
      return normalizeProfileFingerprint(profile) === currentFingerprint;
    });
    if (!match) return;

    const canonicalId = match.serverId || match.id;
    if (canonicalId !== currentId) {
      browserStorage.setItem(FTUE_STORAGE_KEYS.currentProfileId, canonicalId);
    }
  } catch {
    // ignore
  }
}

function assertNoDuplicateProfiles(profiles: HydratableProfile[]): void {
  const duplicateKeys = new Set<string>();
  const seen = new Set<string>();

  for (const profile of profiles) {
    const key = canonicalProfileKey(profile);
    if (seen.has(key)) {
      duplicateKeys.add(key);
      continue;
    }
    seen.add(key);
  }

  if (duplicateKeys.size > 0) {
    console.error('[CRITICAL] Duplicate profiles detected after hydration', {
      duplicateKeys: Array.from(duplicateKeys),
      count: profiles.length,
    });
  }
}

/**
 * Canonically reconcile local and server profiles.
 *
 * Server identity is canonical. Local temp profiles are merged into matching
 * server records where possible, and the result is deduped by canonical key.
 */
export function reconcileProfiles(
  localProfiles: Array<Record<string, unknown>>,
  serverProfiles: Array<Record<string, unknown>>,
): HydratableProfile[] {
  const deviceId = playerRepository.getDeviceId() ?? `device_${Date.now()}`;
  const normalizedLocal = buildHydratableProfileList(localProfiles, buildHydratableLocalProfile, deviceId);
  const normalizedServer = buildHydratableProfileList(serverProfiles, buildHydratableServerProfile, deviceId);
  const localByFingerprint = buildLocalFingerprintMap(normalizedLocal);
  const usedLocalIds = new Set<string>();

  const reconciled = normalizedServer.map((serverProfile) => {
    const matchedLocal = findMatchingLocalProfile(serverProfile, normalizedLocal, localByFingerprint);
    if (!matchedLocal) return serverProfile;

    usedLocalIds.add(String(matchedLocal.id));
    return mergeHydratableProfiles(matchedLocal, serverProfile);
  });

  for (const local of normalizedLocal) {
    if (usedLocalIds.has(String(local.id))) continue;
    if (canonicalProfileKey(local).startsWith('server:')) continue;
    reconciled.push(local);
  }

  const finalProfiles = dedupeHydratableProfiles(reconciled);
  assertNoDuplicateProfiles(finalProfiles);
  return finalProfiles;
}

/**
 * DB-authoritative child profile hydration.
 *
 * Fetches ALL child profiles from the DB for the authenticated user and writes
 * them into playerRepository (local storage).  Called before redirecting a
 * returning user to `/` so that `usePlayerProfile` sees the profiles
 * immediately on mount without waiting for a background fetch.
 *
 * Write order: localStorage (via playerRepository) — never blocks navigation.
 */
export async function hydrateChildProfilesFromDb(): Promise<{ count: number }> {
  try {
    const response = await ApiClient.profiles.list();

    if (response.error || !Array.isArray(response.data)) {
      console.warn('[CloudProfileService] hydrateChildProfilesFromDb: could not load profiles', response.error);
      return { count: 0 };
    }

    const dbProfiles = response.data as Array<Record<string, unknown>>;
    // Drop tombstoned rows (deleted locally, pending server-delete) so a deleted
    // child never resurrects from the cloud before the delete confirms.
    const liveDbProfiles = playerRepository.filterTombstonedServerRows(dbProfiles);
    const existing = playerRepository.getProfiles() as Array<Record<string, unknown>>;
    const reconciled = reconcileProfiles(existing, liveDbProfiles);

    assertNoDuplicateProfiles(reconciled);
    resolveCurrentProfileId(existing as unknown as HydratableProfile[], reconciled);

    if (reconciled.length > 0) {
      await syncLocalFtueCompletionFromDb(reconciled.length);
    }

    const currentSnapshot = JSON.stringify(existing);
    const nextSnapshot = JSON.stringify(reconciled);
    if (currentSnapshot !== nextSnapshot) {
      playerRepository.saveProfiles(reconciled as unknown as Parameters<typeof playerRepository.saveProfiles>[0]);
    }

    console.info('[CloudProfileService] hydrateChildProfilesFromDb: saved', reconciled.length, 'profiles to local');

    return { count: reconciled.length };
  } catch (err) {
    console.warn('[CloudProfileService] hydrateChildProfilesFromDb failed (non-blocking):', err);
    return { count: 0 };
  }
}




