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
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { useAuth } from '@/contexts/useAuth';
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
  profileListsEqual,
} from './profile';
import { resolveInitialCurrentProfile } from './profile/resolveInitialCurrentProfile';

// Re-export types for backward compatibility
export type { PlayerProfile, GameSession } from './profile/types';
export { toPlayerProfile, toGameSession, fromPlayerProfile } from './profile/utils';

/**
 * Module-level throttle shared across every usePlayerProfile instance/persona so
 * reconnect/focus bursts (or multiple mounted consumers) can't hammer the server.
 */
let lastForcedProfileSyncAt = 0;
const FORCED_PROFILE_SYNC_THROTTLE_MS = 15_000;

export function resolveProfileFtueRequired(input: {
  isAuthenticated: boolean;
  ftueIsCompleted: boolean;
  profileCount: number;
}): boolean {
  if (input.isAuthenticated) {
    return !input.ftueIsCompleted;
  }

  return input.profileCount === 0 && !input.ftueIsCompleted;
}

export const usePlayerProfile = () => {
  const { isAuthenticated } = useAuth();
  const [profiles, setProfiles] = useState<import('./profile/types').PlayerProfile[]>([]);
  const [currentProfile, setCurrentProfile] = useState<import('./profile/types').PlayerProfile | null>(null);
  const [deviceId, setDeviceId] = useState('');

  const { hydrated: ftueCompletionHydrated, isCompleted: ftueIsCompleted, status: ftueCompletionStatus } = useFtueCompletion();

  // Sub-hooks
  const identity = useProfileIdentity();

  // Typed setters for commitProfiles interface.
  // Equality-guarded: commitProfiles now always pushes the canonical list, so we
  // bail out (return the previous reference) when the content is unchanged to
  // avoid redundant re-renders, while still hydrating empty state on mount.
  const commitSetProfiles = useCallback(
    (p: import('./profile/types').PlayerProfile[]) =>
      setProfiles((prev) => (profileListsEqual(prev, p) ? prev : p)),
    [],
  );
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
    const forcedId = browserStorage.getItem('pequemente_current_profile_id');
    const { selectedProfile, shouldClearForcedId } = resolveInitialCurrentProfile({
      profiles: filtered,
      deviceId: id,
      forcedId,
    });

    if (shouldClearForcedId) {
      browserStorage.removeItem('pequemente_current_profile_id');
    }

    if (selectedProfile) {
      setCurrentProfile(selectedProfile);
      browserStorage.setItem('pequemente_current_profile_id', selectedProfile.id);
    } else {
      setCurrentProfile(null);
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

  // Mount sync + multi-device convergence triggers.
  // Shared by EVERY persona (parent, teacher, kid, demo) via this core hook:
  // - mount: weekly reconcile (throttled inside the sync cycle).
  // - online / tab-focus: force-flush the pending create/update/delete queue
  //   (local → DB) and reconcile from the server (DB → local) so a change made
  //   on one device shows up on the others. Module-throttled to avoid hammering.
  useEffect(() => {
    void syncProfilesWithServer();

    const triggerForcedSync = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastForcedProfileSyncAt < FORCED_PROFILE_SYNC_THROTTLE_MS) return;
      lastForcedProfileSyncAt = now;
      void syncProfilesWithServer({ force: true });
    };

    window.addEventListener('online', triggerForcedSync);
    document.addEventListener('visibilitychange', triggerForcedSync);
    return () => {
      window.removeEventListener('online', triggerForcedSync);
      document.removeEventListener('visibilitychange', triggerForcedSync);
    };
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
  const profileSystemHydrated = profilesHydrated && ftueCompletionHydrated;
  const ftueRequired = resolveProfileFtueRequired({
    isAuthenticated,
    ftueIsCompleted,
    profileCount: profiles.length,
  });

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
    ftueCompletionStatus,
    profilesHydrated: profileSystemHydrated,
    profilesHydrationStatus,
  } as const;
};
