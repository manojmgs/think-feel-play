/**
 * useProfileHydration — Backend fetch + hydration state management.
 *
 * Handles:
 * - Fetching profiles from the Express API on mount
 * - Merging server profiles with local state
 * - Reporting hydration readiness (for FTUE gate)
 * - Rate-limiting backend calls to prevent 429 storms
 *
 * @module profile/useProfileHydration
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { ApiClient } from '@/services/api/ApiClient';
import { playerRepository } from '@/services/storage/playerRepository';
import type { PlayerProfile } from './types';
import { toPlayerProfile } from './utils';
import type { ProfileIdentityActions } from './useProfileIdentity';

/** Minimum ms between consecutive backend profile calls */
const BACKEND_CALL_COOLDOWN_MS = 10_000;

export interface HydrationState {
  profilesHydrated: boolean;
  profilesHydrationStatus: 'ok' | 'error';
}

export interface UseProfileHydrationOptions {
  identity: ProfileIdentityActions;
  setProfiles: (p: PlayerProfile[]) => void;
  setCurrentProfile: (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void;
  localProfiles: PlayerProfile[];
}

/**
 * Fetches profiles from the backend once on mount, merges with local,
 * and surfaces hydration readiness for the FTUE gate.
 */
export function useProfileHydration({
  identity,
  setProfiles,
  setCurrentProfile,
  localProfiles,
}: UseProfileHydrationOptions): HydrationState {
  const { isAuthenticated } = useAuth();
  const [profilesHydrated, setProfilesHydrated] = useState(false);
  const [profilesHydrationStatus, setProfilesHydrationStatus] = useState<'ok' | 'error'>('ok');
  const inFlightRef = useRef(false);
  const lastFetchAtRef = useRef(0);

  const fetchBackendProfiles = useCallback(async () => {
    if (!isAuthenticated) {
      setProfilesHydrated(true);
      setProfilesHydrationStatus('ok');
      return;
    }

    const now = Date.now();
    if (inFlightRef.current) return;
    if (now - lastFetchAtRef.current < BACKEND_CALL_COOLDOWN_MS) return;
    inFlightRef.current = true;
    lastFetchAtRef.current = now;

    try {
      const response = await ApiClient.profiles.list();

      if (response.status === 401 || response.status === 403) {
        setProfilesHydrationStatus('ok');
        return;
      }
      if (response.status === 429) {
        console.warn('[useProfileHydration] Rate limited (429). Using local profiles.');
        lastFetchAtRef.current = Date.now();
        setProfilesHydrationStatus('error');
        return;
      }
      if (response.status >= 500) {
        setProfilesHydrationStatus('error');
        return;
      }
      if (response.error) {
        setProfilesHydrationStatus('error');
        return;
      }

      setProfilesHydrationStatus('ok');

      if (response.data && Array.isArray(response.data)) {
        // Drop tombstoned rows so a profile deleted locally (pending server-delete)
        // does not resurrect from the cloud before the delete confirms.
        const liveRows = playerRepository.filterTombstonedServerRows(
          (response.data as unknown[]).map((row) => (row ?? {}) as Record<string, unknown>),
        );
        const backendProfiles: PlayerProfile[] = liveRows.map(toPlayerProfile);
        const reconciled = identity.reconcileLocalTempWithServer(localProfiles, backendProfiles);
        identity.commitProfiles(
          reconciled.map(toPlayerProfile),
          setProfiles,
          setCurrentProfile,
        );
      }
    } catch (e) {
      console.warn('[useProfileHydration] Failed to fetch backend profiles:', e);
      setProfilesHydrationStatus('error');
    } finally {
      inFlightRef.current = false;
      setProfilesHydrated(true);
    }
  }, [identity, isAuthenticated, localProfiles, setProfiles, setCurrentProfile]);

  useEffect(() => {
    void fetchBackendProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { profilesHydrated, profilesHydrationStatus };
}

