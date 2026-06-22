/**
 * useProfileDemo — Demo user helpers.
 *
 * Handles:
 * - Reading active demo metadata from localStorage
 * - Creating/ensuring demo profiles for kid/teacher demos
 *
 * @module profile/useProfileDemo
 */

import { useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { playerRepository } from '@/services/storage/playerRepository';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import type { PlayerProfile, DemoMetadata } from './types';
import { toPlayerProfile, getDeviceId } from './utils';
import type { ProfileIdentityActions } from './useProfileIdentity';
import { FTUE_STORAGE_KEYS, FtueRole, isFtueRole, type FtueRoleValue } from '@/components/ftue/ftue.constants';

export interface UseProfileDemoOptions {
  identity: ProfileIdentityActions;
  setProfiles: (p: PlayerProfile[]) => void;
  setCurrentProfile: React.Dispatch<React.SetStateAction<PlayerProfile | null>>;
}

export function useProfileDemo({ identity, setProfiles, setCurrentProfile }: UseProfileDemoOptions) {
  const { session } = useAuth();
  /** Read and validate active demo metadata from localStorage */
  const getActiveDemoMetadata = useCallback((): DemoMetadata | null => {
    try {
      const raw = browserStorage.getItem(FTUE_STORAGE_KEYS.demoMetadata);
      if (!raw) return null;
      const meta = JSON.parse(raw) as Record<string, unknown>;
      const role = meta?.role;
      if (!isFtueRole(role)) return null;
      if (!meta?.isDemo) return null;

      const currentEmail = session?.user?.email || null;
      const ftueDone = browserStorage.getItem(FTUE_STORAGE_KEYS.completed) === 'true';
      const localOnlyActive = meta?.localOnly === true && (() => {
        try {
          if (sessionStorage.getItem(FTUE_STORAGE_KEYS.demoSessionActive) === 'true') return true;
          return ftueDone;
        } catch { return false; }
      })();

      if (localOnlyActive && !currentEmail) {
        return { role: role as DemoMetadata['role'], demoEmail: meta.demoEmail as string | undefined, age: typeof meta.age === 'number' ? meta.age : undefined, localOnly: true };
      }
      if (!meta?.demoEmail || !currentEmail) return null;
      if (currentEmail !== meta.demoEmail) return null;

      return { role: role as DemoMetadata['role'], demoEmail: meta.demoEmail as string, age: typeof meta.age === 'number' ? meta.age : undefined, localOnly: false };
    } catch { return null; }
  }, [session?.user?.email]);

  const getActiveDemoRole = useCallback((): FtueRoleValue | null => getActiveDemoMetadata()?.role ?? null, [getActiveDemoMetadata]);

  /** Ensure a playable demo profile exists for kid/teacher demos */
  const ensureDemoProfile = useCallback(async (role: FtueRoleValue) => {
    if (role === FtueRole.Parent) return null;

    const demoMeta = getActiveDemoMetadata();
    const demoAge = typeof demoMeta?.age === 'number' ? demoMeta.age : undefined;
    const id = getDeviceId();
    const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);

    // Find existing demo profile
    const existing = localProfiles.find(p => p.deviceId === id && p.id.startsWith('demo_'));
    if (existing) {
      const updatedExisting = demoAge !== undefined && existing.age !== demoAge
        ? { ...existing, age: demoAge }
        : existing;
      const nextProfiles = updatedExisting === existing
        ? localProfiles
        : localProfiles.map(p => p.id === existing.id ? updatedExisting : p);

      identity.commitProfiles(nextProfiles, setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);
      setCurrentProfile(updatedExisting);
      return updatedExisting;
    }

    // Create new demo profile
    const demoId = `demo_${role}_${Date.now()}`;
    const newProfile: PlayerProfile = {
      id: demoId,
      name: role === FtueRole.Teacher ? 'Demo Teacher' : 'Demo Kid',
      avatar: role === FtueRole.Teacher ? '👩‍🏫' : '🧒',
      createdAt: new Date().toISOString(),
      deviceId: id,
      synced: false,
      age: demoAge,
    };

    identity.commitProfiles([...localProfiles, newProfile], setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);
    setCurrentProfile(newProfile);
    return newProfile;
  }, [identity, getActiveDemoMetadata, setProfiles, setCurrentProfile]);

  // Stable object reference across renders — prevents useEffect loops in consumers.
  return useMemo(
    () => ({ getActiveDemoMetadata, getActiveDemoRole, ensureDemoProfile }),
    [getActiveDemoMetadata, getActiveDemoRole, ensureDemoProfile],
  );
}

