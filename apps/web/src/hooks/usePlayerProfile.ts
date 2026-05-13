/**
 * usePlayerProfile — Slim orchestrator for the player profile system.
 *
 * Composes focused sub-hooks:
 * - useProfileIdentity (dedupe, reconcile)
 * - useProfileHydration (backend fetch, hydration gate)
 * - useProfileSync (pending queue flush, weekly sync)
 * - useProfileCRUD (create, update, delete, select)
 * - useProfileDemo (demo user management)
 * - useProfileSessions (session save, skill analysis)
 *
 * Maintains backward-compatible API so existing consumers don't break.
 */

import { useEffect, useMemo, useState, useCallback } from 'react';
import { playerRepository } from '@/services/storage/playerRepository';
import { useAuth } from '@/contexts/useAuth';
import { auth } from '@/config/firebase';
import { useFtueCompletion } from '@/hooks/useFtueCompletion';
import { usePlayerProfileSync } from '@/hooks/usePlayerProfileSync';

import {
  useProfileIdentity,
  useProfileHydration,
  useProfileSync,
  useProfileCRUD,
  useProfileDemo,
  useProfileSessions,
  toPlayerProfile,
  fromPlayerProfile,
  getDeviceId,
} from './profile';

// Re-export types for backward compatibility
export type { PlayerProfile, GameSession } from './profile/types';
export { toPlayerProfile, toGameSession, fromPlayerProfile } from './profile/utils';

export const usePlayerProfile = () => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<import('./profile/types').PlayerProfile[]>([]);
  const [currentProfile, setCurrentProfile] = useState<import('./profile/types').PlayerProfile | null>(null);
  const [deviceId, setDeviceId] = useState('');

  const { hydrated: ftueCompletionHydrated, isCompleted: ftueIsCompleted } = useFtueCompletion();

  // Sub-hooks
  const identity = useProfileIdentity();

  // Typed setters for commitProfiles interface
  const commitSetProfiles = useCallback((p: import('./profile/types').PlayerProfile[]) => setProfiles(p), []);
  const commitSetCurrentProfile = useCallback(
    (setter: (prev: import('./profile/types').PlayerProfile | null) => import('./profile/types').PlayerProfile | null) => setCurrentProfile(setter),
    [],
  );

  const { profilesHydrated, profilesHydrationStatus } = useProfileHydration({
    identity,
    setProfiles: commitSetProfiles,
    setCurrentProfile: commitSetCurrentProfile,
    localProfiles: profiles,
  });

  const { syncProfilesWithServer } = useProfileSync({
    identity,
    setProfiles: commitSetProfiles,
    setCurrentProfile: commitSetCurrentProfile,
  });

  const { selectProfile, createProfile, updateProfile, deleteProfile } = useProfileCRUD({
    identity,
    profiles,
    setProfiles: commitSetProfiles,
    setCurrentProfile,
  });

  const demo = useProfileDemo({
    identity,
    setProfiles: commitSetProfiles,
    setCurrentProfile,
  });

  const { sessions, saveGameSession, getSkillAnalysis, getLeaderboard } = useProfileSessions();

  const avatars = useMemo(() => ['🦁', '🦊', '🐻', '🐰', '🐼', '🐨', '🦄', '🐯', '🐸', '🐵'], []);

  // ─── Mount: load local profiles, set device ID ─────────────────────────────
  useEffect(() => {
    const id = getDeviceId();
    setDeviceId(id);

    const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);
    const demoRole = demo.getActiveDemoRole();

    // Filter orphaned demo profiles
    const filtered = localProfiles.filter(p => {
      if (!p.id.startsWith('demo_')) return true;
      return !!demoRole;
    });

    // Guard: skip setProfiles([]) when there are no profiles — calling setProfiles
    // with a new [] reference triggers a re-render even with stable deps.
    if (filtered.length > 0) {
      identity.commitProfiles(filtered, commitSetProfiles, commitSetCurrentProfile, { keepCurrent: false });
    }

    // Auto-select profile
    const forcedId = localStorage.getItem('pequemente_current_profile_id');
    let forcedProfile = null;
    if (forcedId) {
      forcedProfile = filtered.find(p => String(p.id) === String(forcedId));
      if (!forcedProfile) localStorage.removeItem('pequemente_current_profile_id');
    }

    if (forcedProfile) {
      setCurrentProfile(forcedProfile);
    } else {
      const deviceProfile = filtered.find(p => p.deviceId === id);
      if (deviceProfile) {
        setCurrentProfile(deviceProfile);
        localStorage.setItem('pequemente_current_profile_id', deviceProfile.id);
      } else {
        setCurrentProfile(null);
      }
    }

    // Demo profile setup
    if (demoRole === 'kid' || demoRole === 'teacher') {
      void demo.ensureDemoProfile(demoRole);
    }

    // Clean orphaned demo profiles from storage
    if (!demoRole && filtered.length !== localProfiles.length) {
      playerRepository.saveProfiles(filtered.map(fromPlayerProfile) as unknown as { id: string; synced?: boolean; [key: string]: unknown }[]);
    }
  }, [identity, demo, commitSetProfiles, commitSetCurrentProfile]);

  // Weekly sync on mount
  useEffect(() => {
    void syncProfilesWithServer();
  }, [syncProfilesWithServer]);

  // Auth-driven sync side effects
  usePlayerProfileSync({
    ftueCompletionHydrated,
    ftueIsCompleted,
    getActiveDemoRole: demo.getActiveDemoRole,
    ensureDemoProfile: demo.ensureDemoProfile,
    syncProfilesWithServerAndMigrate: syncProfilesWithServer,
  });

  // ─── FTUE Gate ───────────────────────────────────────────────────────────────
  const isAuthenticated = !!auth.currentUser && user?.role !== 'anonymous';
  const gateReady = profilesHydrated && ftueCompletionHydrated;
  const hydrationOk = profilesHydrationStatus !== 'error';

  const ftueRequired = isAuthenticated
    ? (gateReady && hydrationOk && currentProfile === null && !ftueIsCompleted)
    : (ftueCompletionHydrated && currentProfile === null && !ftueIsCompleted);

  return {
    profiles,
    currentProfile,
    setCurrentProfile,
    sessions,
    deviceId,
    createProfile,
    updateProfile,
    deleteProfile,
    deleteProfileById: (id: string) => deleteProfile(id),
    syncProfilesWithServer,
    avatars,
    selectProfile,
    saveGameSession,
    getSkillAnalysis,
    getLeaderboard,
    ensureDemoProfile: demo.ensureDemoProfile,
    ftueRequired,
    profilesHydrated,
  } as const;
};
