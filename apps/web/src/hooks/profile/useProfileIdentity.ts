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
import type { PlayerProfile } from './types';
import { toPlayerProfile, fromPlayerProfile } from './utils';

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
  const getProfileIdentityKey = useCallback((p: PlayerProfile): string => {
    const serverId = p.serverId ? String(p.serverId) : null;
    if (serverId && serverId.length > 0) return `server:${serverId}`;

    const idStr = String(p.id);
    if (/^\d+$/.test(idStr)) return `server:${idStr}`;

    return `local:${idStr}`;
  }, []);

  const dedupeProfiles = useCallback((input: PlayerProfile[]): PlayerProfile[] => {
    const map = new Map<string, PlayerProfile>();

    for (const raw of input) {
      const p = toPlayerProfile(raw);
      const key = getProfileIdentityKey(p);
      const existing = map.get(key);

      if (!existing) {
        map.set(key, p);
        continue;
      }

      const existingHasServer = !!(existing.serverId && String(existing.serverId).length > 0) || /^\d+$/.test(String(existing.id));
      const pHasServer = !!(p.serverId && String(p.serverId).length > 0) || /^\d+$/.test(String(p.id));

      if (pHasServer && !existingHasServer) {
        map.set(key, { ...existing, ...p, synced: true, serverId: p.serverId || existing.serverId });
        continue;
      }

      if (p.synced && !existing.synced) {
        map.set(key, { ...existing, ...p });
        continue;
      }

      const et = Date.parse(existing.createdAt || '') || 0;
      const pt = Date.parse(p.createdAt || '') || 0;
      if (pt > et) map.set(key, { ...existing, ...p });
    }

    const arr = Array.from(map.values());
    arr.sort((a, b) => {
      const aIsServer = getProfileIdentityKey(a).startsWith('server:');
      const bIsServer = getProfileIdentityKey(b).startsWith('server:');
      if (aIsServer !== bIsServer) return aIsServer ? -1 : 1;
      return (Date.parse(a.createdAt || '') || 0) - (Date.parse(b.createdAt || '') || 0);
    });
    return arr;
  }, [getProfileIdentityKey]);

  const reconcileLocalTempWithServer = useCallback((localList: PlayerProfile[], serverList: PlayerProfile[]): PlayerProfile[] => {
    const fingerprint = (p: PlayerProfile) => {
      const name = (p.name || '').trim().toLowerCase();
      const age = typeof p.age === 'number' ? p.age : null;
      const avatar = (p.avatar || '').trim();
      return `${name}|${age ?? ''}|${avatar}`;
    };

    const serverByFp = new Map<string, PlayerProfile>();
    for (const sp of serverList) {
      const fp = fingerprint(sp);
      if (!serverByFp.has(fp)) serverByFp.set(fp, sp);
    }

    const consumedLocalIds = new Set<string>();
    const result: PlayerProfile[] = [];

    for (const sp of serverList) {
      const fp = fingerprint(sp);
      const matchLocal = localList.find(lp => String(lp.id).startsWith('local_') && fingerprint(lp) === fp);
      if (matchLocal) {
        consumedLocalIds.add(String(matchLocal.id));
        result.push({
          ...matchLocal,
          ...sp,
          id: String(sp.id),
          serverId: sp.serverId || String(sp.id),
          synced: true,
          createdAt: matchLocal.createdAt || sp.createdAt,
          deviceId: matchLocal.deviceId || sp.deviceId,
        });
      } else {
        result.push(sp);
      }
    }

    for (const lp of localList) {
      if (consumedLocalIds.has(String(lp.id))) continue;
      const fp = fingerprint(lp);
      if (serverByFp.has(fp) && String(lp.id).startsWith('local_')) continue;
      result.push(lp);
    }

    return result;
  }, []);

  const commitProfiles = useCallback((
    next: PlayerProfile[],
    setProfiles: (p: PlayerProfile[]) => void,
    setCurrentProfile: (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void,
    opts?: { keepCurrent?: boolean },
  ): PlayerProfile[] => {
    const deduped = dedupeProfiles(next);

    setProfiles(deduped);
    playerRepository.saveProfiles(deduped.map(fromPlayerProfile) as unknown as { id: string; synced?: boolean; [key: string]: unknown }[]);
    try { localStorage.setItem('pequemente_profiles', JSON.stringify(deduped)); } catch { /* ignore */ }

    const keepCurrent = opts?.keepCurrent !== false;
    if (keepCurrent) {
      setCurrentProfile((prev: PlayerProfile | null) => {
        if (!prev) return deduped[0] ?? null;
        const prevKey = getProfileIdentityKey(prev);
        return deduped.find(p => getProfileIdentityKey(p) === prevKey)
          || deduped.find(p => String(p.id) === String(prev.id))
          || null;
      });
    }

    try {
      const forced = localStorage.getItem('pequemente_current_profile_id');
      if (forced) {
        const forcedMatch = deduped.find(p => String(p.id) === String(forced) || String(p.serverId) === String(forced));
        if (forcedMatch) localStorage.setItem('pequemente_current_profile_id', forcedMatch.id);
      }
    } catch { /* ignore */ }

    return deduped;
  }, [dedupeProfiles, getProfileIdentityKey]);

  // Stable object reference across renders — prevents useEffect loops in consumers
  // that include this hook's return value in their dependency arrays.
  return useMemo(
    () => ({ getProfileIdentityKey, dedupeProfiles, reconcileLocalTempWithServer, commitProfiles }),
    [getProfileIdentityKey, dedupeProfiles, reconcileLocalTempWithServer, commitProfiles],
  );
}

