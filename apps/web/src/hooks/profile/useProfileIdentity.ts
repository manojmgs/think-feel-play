/**
 * useProfileIdentity — Identity, deduplication, and reconciliation logic.
 *
 * Provides:
 * - Deterministic identity key calculation (server vs local)
 * - Profile list deduplication
 * - Reconciliation of local temp profiles with server truth
 * - Commit helper that persists deduplicated profiles
 *
 * Pure logic extracted from usePlayerProfile to reduce cyclomatic complexity.
 *
 * @module profile/useProfileIdentity
 */

import { useCallback, useMemo } from 'react';
import { playerRepository } from '@/services/storage/playerRepository';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import type { PlayerProfile } from './types';
import { toPlayerProfile, fromPlayerProfile } from './utils';

function isServerProfileId(value: string): boolean {
  return /^\d+$/.test(value);
}

function isServerProfile(profile: PlayerProfile): boolean {
  return hasNonEmptyText(profile.serverId) || isServerProfileId(String(profile.id));
}

function hasNonEmptyText(value: string | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeFingerprint(profile: PlayerProfile): string {
  const name = (profile.name || '').trim().toLowerCase();
  const avatar = (profile.avatar || '').trim();
  return `${name}|${avatar}|${String(profile.age ?? '')}`;
}

function getCanonicalServerKey(profile: PlayerProfile): string | null {
  if (hasNonEmptyText(profile.serverId)) return `server:${String(profile.serverId)}`;
  if (isServerProfileId(String(profile.id))) return `server:${String(profile.id)}`;
  return null;
}

function resolveProfileKey(profile: PlayerProfile, serverKeysByFingerprint: Map<string, string>): string {
  const serverKey = getCanonicalServerKey(profile);
  if (serverKey) return serverKey;

  const fingerprintMatch = serverKeysByFingerprint.get(normalizeFingerprint(profile));
  if (fingerprintMatch) return fingerprintMatch;

  return `local:${String(profile.id)}`;
}

const duplicateProfileLogKeys = new Set<string>();

function mergeProfiles(existing: PlayerProfile, incoming: PlayerProfile): PlayerProfile {
  return buildMergedProfile(existing, incoming, resolveMergedServerId(existing, incoming));
}

function buildMergedProfile(
  existing: PlayerProfile,
  incoming: PlayerProfile,
  mergedServerId: string | undefined,
): PlayerProfile {
  return {
    ...existing,
    ...incoming,
    id: String(mergedServerId ?? existing.id ?? incoming.id),
    serverId: mergedServerId ? String(mergedServerId) : undefined,
    synced: Boolean(existing.synced || incoming.synced || mergedServerId),
    createdAt: existing.createdAt || incoming.createdAt,
    deviceId: existing.deviceId || incoming.deviceId,
    name: resolveMergedText(existing.name, incoming.name),
    avatar: resolveMergedText(existing.avatar, incoming.avatar),
    dob: incoming.dob ?? existing.dob,
    age: resolveMergedAge(existing.age, incoming.age),
  };
}

function resolveMergedServerId(existing: PlayerProfile, incoming: PlayerProfile): string | undefined {
  if (hasNonEmptyText(incoming.serverId)) return incoming.serverId;
  if (hasNonEmptyText(existing.serverId)) return existing.serverId;
  if (isServerProfileId(String(incoming.id))) return String(incoming.id);
  if (isServerProfileId(String(existing.id))) return String(existing.id);
  return undefined;
}

function resolveMergedText(existing: string, incoming: string): string {
  return hasNonEmptyText(incoming) ? incoming : existing;
}

function resolveMergedAge(existing: number | undefined, incoming: number | undefined): number | undefined {
  // Age is derived from the canonical date of birth, so the incoming (freshly hydrated)
  // value is authoritative when present; fall back to the prior value otherwise.
  return typeof incoming === 'number' ? incoming : existing;
}

function profileSignature(profile: PlayerProfile): string {
  return [
    profile.id,
    profile.serverId || '',
    profile.synced ? '1' : '0',
    profile.name,
    profile.avatar,
    profile.createdAt,
    profile.deviceId,
    profile.dob || '',
    typeof profile.age === 'number' ? String(profile.age) : '',
  ].join('|');
}

export function profileListsEqual(left: PlayerProfile[], right: PlayerProfile[]): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (profileSignature(left[index]) !== profileSignature(right[index])) return false;
  }
  return true;
}

function dedupeCanonicalProfiles(
  input: PlayerProfile[],
  getProfileIdentityKey: (profile: PlayerProfile) => string,
): PlayerProfile[] {
  const normalized = input.map(toPlayerProfile);
  const serverKeysByFingerprint = buildServerKeyFingerprintMap(normalized);
  const map = new Map<string, PlayerProfile>();

  for (const profile of normalized) {
    const key = resolveProfileKey(profile, serverKeysByFingerprint);
    const existing = map.get(key);

    if (!existing) {
      map.set(key, profile);
      continue;
    }

    // Two DIFFERENT ids collapsing to one canonical key is the genuinely notable
    // case (e.g. a local copy and its server twin). The same id appearing twice in
    // the input is a benign duplicate row — merge it silently without alarming logs.
    if (existing.id !== profile.id && !duplicateProfileLogKeys.has(key)) {
      duplicateProfileLogKeys.add(key);
      console.warn('[useProfileIdentity] Reconciled duplicate profile identities', {
        canonicalKey: key,
        existingId: existing.id,
        incomingId: profile.id,
      });
    }
    map.set(key, mergeProfiles(existing, profile));
  }

  const arr = Array.from(map.values());
  arr.sort((a, b) => {
    return Number(getProfileIdentityKey(b).startsWith('server:')) - Number(getProfileIdentityKey(a).startsWith('server:'))
      || (Date.parse(a.createdAt || '') || 0) - (Date.parse(b.createdAt || '') || 0);
  });
  return arr;
}

function commitCanonicalProfiles(
  next: PlayerProfile[],
  setProfiles: (p: PlayerProfile[]) => void,
  setCurrentProfile: (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void,
  getProfileIdentityKey: (profile: PlayerProfile) => string,
  opts?: { keepCurrent?: boolean },
): PlayerProfile[] {
  const deduped = dedupeCanonicalProfiles(next, getProfileIdentityKey);
  const current = dedupeCanonicalProfiles(playerRepository.getProfiles().map(toPlayerProfile), getProfileIdentityKey);
  const repoUnchanged = profileListsEqual(current, deduped);

  // Always sync React state from the canonical list. The caller's setter is
  // equality-guarded (see commitSetProfiles), so when the live React state
  // already matches this is a no-op (no re-render). Critically, this hydrates
  // consumers mounted with EMPTY React state even when the repository was
  // already up to date — the previous early-return compared the repository to
  // itself and skipped setProfiles, leaving freshly-mounted instances stuck
  // with an empty profiles list (child picker showed "Create Profile").
  setProfiles(deduped);

  // Persist only when the repository actually changed.
  if (!repoUnchanged) {
    playerRepository.saveProfiles(deduped.map(fromPlayerProfile) as unknown as { id: string; synced?: boolean; [key: string]: unknown }[]);
    try { browserStorage.setItem('pequemente_profiles', JSON.stringify(deduped)); } catch { /* ignore */ }
  }

  const keepCurrent = opts?.keepCurrent !== false;
  if (keepCurrent) {
    setCurrentProfile((prev: PlayerProfile | null) => {
      if (!prev) return deduped[0] ?? null;
      const prevKey = getProfileIdentityKey(prev);
      return deduped.find((profile) => getProfileIdentityKey(profile) === prevKey)
        || deduped.find((profile) => String(profile.id) === String(prev.id))
        || null;
    });
  } else {
    setCurrentProfile(() => deduped[0] ?? null);
  }

  try {
    const forced = browserStorage.getItem('pequemente_current_profile_id');
    if (forced) {
      const forcedMatch = deduped.find((profile) => String(profile.id) === String(forced) || String(profile.serverId) === String(forced));
      if (forcedMatch) browserStorage.setItem('pequemente_current_profile_id', forcedMatch.id);
    }
  } catch { /* ignore */ }

  return deduped;
}

export interface ProfileIdentityActions {
  getProfileIdentityKey: (p: PlayerProfile) => string;
  dedupeProfiles: (input: PlayerProfile[]) => PlayerProfile[];
  reconcileLocalTempWithServer: (local: PlayerProfile[], server: PlayerProfile[]) => PlayerProfile[];
  commitProfiles: (
    next: PlayerProfile[],
    setProfiles: (p: PlayerProfile[]) => void,
    setCurrentProfile: (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void,
    opts?: { keepCurrent?: boolean },
  ) => PlayerProfile[];
}

export function useProfileIdentity(): ProfileIdentityActions {
  const getProfileIdentityKey = useCallback((p: PlayerProfile): string => getCanonicalServerKey(p) ?? `local:${String(p.id)}`, []);

  const dedupeProfiles = useCallback((input: PlayerProfile[]): PlayerProfile[] => dedupeCanonicalProfiles(input, getProfileIdentityKey), [getProfileIdentityKey]);

  const reconcileLocalTempWithServer = useCallback((localList: PlayerProfile[], serverList: PlayerProfile[]): PlayerProfile[] => dedupeCanonicalProfiles([...localList, ...serverList], getProfileIdentityKey), [getProfileIdentityKey]);

  const commitProfiles = useCallback((
    next: PlayerProfile[],
    setProfiles: (p: PlayerProfile[]) => void,
    setCurrentProfile: (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void,
    opts?: { keepCurrent?: boolean },
  ): PlayerProfile[] => commitCanonicalProfiles(next, setProfiles, setCurrentProfile, getProfileIdentityKey, opts), [getProfileIdentityKey]);

  return useMemo(
    () => ({ getProfileIdentityKey, dedupeProfiles, reconcileLocalTempWithServer, commitProfiles }),
    [getProfileIdentityKey, dedupeProfiles, reconcileLocalTempWithServer, commitProfiles],
  );
}

function buildServerKeyFingerprintMap(profiles: PlayerProfile[]): Map<string, string> {
  const serverKeysByFingerprint = new Map<string, string>();

  for (const profile of profiles) {
    if (!isServerProfile(profile)) continue;
    serverKeysByFingerprint.set(normalizeFingerprint(profile), getCanonicalServerKey(profile) ?? `server:${String(profile.id)}`);
  }

  return serverKeysByFingerprint;
}

