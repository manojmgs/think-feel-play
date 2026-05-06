/**
 * useProfileDemo — Demo user helpers.
 *
 * Handles:
 * - Reading active demo metadata from localStorage
 * - Creating/ensuring demo profiles for kid/teacher demos
 *
 * @module profile/useProfileDemo
 */

import { useCallback } from 'react';
import { auth } from '@/config/firebase';
import { playerRepository } from '@/services/storage/playerRepository';
import type { PlayerProfile, DemoMetadata } from './types';
import { toPlayerProfile, getDeviceId } from './utils';
import type { ProfileIdentityActions } from './useProfileIdentity';

export interface UseProfileDemoOptions {
  identity: ProfileIdentityActions;
  setProfiles: (p: PlayerProfile[]) => void;
  setCurrentProfile: React.Dispatch<React.SetStateAction<PlayerProfile | null>>;
}

export function useProfileDemo({ identity, setProfiles, setCurrentProfile }: UseProfileDemoOptions) {
  /** Read and validate active demo metadata from localStorage */
  const getActiveDemoMetadata = useCallback((): DemoMetadata | null => {
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      if (!raw) return null;
      const meta = JSON.parse(raw) as Record<string, unknown>;
      const role = meta?.role;
      if (!(role === 'kid' || role === 'parent' || role === 'teacher')) return null;
      if (!meta?.isDemo) return null;

      const currentEmail = auth.currentUser?.email || null;
      const ftueDone = (() => { try { return localStorage.getItem('pequemente_ftue_completed') === 'true'; } catch { return false; } })();
      const localOnlyActive = meta?.localOnly === true && (() => {
        try {
          if (sessionStorage.getItem('pequemente_demo_session_active') === 'true') return true;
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
  }, []);

  const getActiveDemoRole = useCallback((): 'kid' | 'parent' | 'teacher' | null => getActiveDemoMetadata()?.role ?? null, [getActiveDemoMetadata]);

  /** Ensure a playable demo profile exists for kid/teacher demos */
  const ensureDemoProfile = useCallback(async (role: 'kid' | 'parent' | 'teacher') => {
    if (role === 'parent') return null;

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
      name: role === 'teacher' ? 'Demo Teacher' : 'Demo Kid',
      avatar: role === 'teacher' ? '👩‍🏫' : '🧒',
      createdAt: new Date().toISOString(),
      deviceId: id,
      synced: false,
      age: demoAge,
    };

    identity.commitProfiles([...localProfiles, newProfile], setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);
    setCurrentProfile(newProfile);
    return newProfile;
  }, [identity, getActiveDemoMetadata, setProfiles, setCurrentProfile]);

  return { getActiveDemoMetadata, getActiveDemoRole, ensureDemoProfile };
}

