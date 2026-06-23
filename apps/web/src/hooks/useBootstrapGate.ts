/**
 * useBootstrapGate — Prevents rendering children before async initialization completes.
 *
 * Problem solved:
 *   The app renders an intermediate state (ftueRequired: true, profilesCount: 0) before
 *   async sources (IndexedDB, cloud FTUE check, Supabase profile list) have resolved.
 *   This causes flickering and race-condition-driven navigation bugs.
 *
 * Solution:
 *   A deterministic state machine that gates rendering until ALL of the following
 *   have resolved:
 *     1. localStorage / IndexedDB hydration (synchronous + fast async)
 *     2. Auth state determined (Supabase session or null)
 *     3. FTUE completion status confirmed from canonical source
 *     4. Profile list count known from canonical source
 *
 * Usage:
 *   const { isReady, ftueRequired, profileCount } = useBootstrapGate();
 *   if (!isReady) return <BootstrapSpinner />;
 *
 * @module hooks/useBootstrapGate
 */

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS } from '@/components/ftue/ftue.constants';
import { ApiClient } from '@/services/api/ApiClient';
import { toPlayerProfile } from '@/hooks/profile/utils';
import { readAuthenticatedRuntimeFallback } from '@/hooks/ftueRuntimeFallback';

/** ms to wait before declaring hydration complete even if cloud check hasn't resolved */
const CLOUD_CHECK_TIMEOUT_MS = 4000;

/** ms for the localStorage/IndexedDB fast path to settle */
const LOCAL_HYDRATION_DELAY_MS = 80;

export interface BootstrapGateState {
  /** True when all async sources have resolved (or timed out). Safe to render children. */
  isReady: boolean;
  /** Whether the user still needs to complete FTUE. Undefined while resolving. */
  ftueRequired: boolean | undefined;
  /** How many child profiles exist. Undefined while resolving. */
  profileCount: number | undefined;
  /** Whether the bootstrap check hit the timeout (degraded mode — local data used). */
  isTimedOut: boolean;
}

/** Read the fallback state from localStorage (used when cloud check fails/times out). */
function readLocalBootstrapState(): { ftueRequired: boolean; profileCount: number } {
  const ftueCompleted = browserStorage.getItem(FTUE_STORAGE_KEYS.completed) === 'true';
  try {
    const raw = browserStorage.getItem('pequemente_profiles') ?? '[]';
    const profiles = JSON.parse(raw) as unknown[];
    return { ftueRequired: !ftueCompleted, profileCount: countCanonicalProfiles(profiles) };
  } catch {
    return { ftueRequired: !ftueCompleted, profileCount: 0 };
  }
}

async function readAuthenticatedBootstrapFallback(): Promise<{ ftueRequired: boolean; profileCount: number }> {
  const fallback = await readAuthenticatedRuntimeFallback();
  if (fallback.completed) {
    return { ftueRequired: false, profileCount: fallback.profileCount };
  }

  return { ftueRequired: true, profileCount: 0 };
}

function countCanonicalProfiles(rawProfiles: unknown[]): number {
  const normalized = rawProfiles.map(toPlayerProfile);
  const serverKeysByFingerprint = new Map<string, string>();
  const keys = new Set<string>();

  for (const profile of normalized) {
    const serverKey = getBootstrapServerKey(profile);
    if (serverKey) serverKeysByFingerprint.set(profileFingerprint(profile), serverKey);
  }

  for (const profile of normalized) {
    keys.add(getBootstrapCanonicalKey(profile, serverKeysByFingerprint));
  }

  return keys.size;
}

function getBootstrapServerKey(profile: ReturnType<typeof toPlayerProfile>): string | null {
  if (typeof profile.serverId === 'string' && profile.serverId.trim().length > 0) return `server:${profile.serverId}`;
  if (/^\d+$/.test(String(profile.id))) return `server:${profile.id}`;
  return null;
}

function getBootstrapCanonicalKey(
  profile: ReturnType<typeof toPlayerProfile>,
  serverKeysByFingerprint: Map<string, string>,
): string {
  return getBootstrapServerKey(profile) ?? serverKeysByFingerprint.get(profileFingerprint(profile)) ?? `local:${profile.id}`;
}

function profileFingerprint(profile: ReturnType<typeof toPlayerProfile>): string {
  return `${(profile.name || '').trim().toLowerCase()}|${(profile.avatar || '').trim()}|${String(profile.age ?? '')}`;
}

/** Cloud-authoritative check — determines FTUE status from Supabase. */
async function resolveFromCloud(): Promise<{ ftueRequired: boolean; profileCount: number }> {
  const resp = await ApiClient.ftue.getStatus();
  if (resp.data?.userExists) {
    return { ftueRequired: false, profileCount: resp.data.profileCount ?? 0 };
  }
  return { ftueRequired: true, profileCount: 0 };
}

export function useBootstrapGate(): BootstrapGateState {
  const { isAuthenticated, user } = useAuth();
  const [state, setState] = useState<BootstrapGateState>({
    isReady: false,
    ftueRequired: undefined,
    profileCount: undefined,
    isTimedOut: false,
  });
  const resolvedRef = useRef(false);

  useEffect(() => {
    resolvedRef.current = false;
    let cancelled = false;

    const resolveState = (ftueRequired: boolean, profileCount: number, timedOut = false) => {
      if (cancelled || resolvedRef.current) return;
      resolvedRef.current = true;
      setState({ isReady: true, ftueRequired, profileCount, isTimedOut: timedOut });
    };

    // Timeout: resolve with local data if cloud check takes too long
    const timeoutId = setTimeout(() => {
      if (resolvedRef.current) return;
      if (isAuthenticated && user?.id) {
        console.warn('[useBootstrapGate] Cloud check timed out for authenticated user - using offline runtime fallback when available');
        void readAuthenticatedBootstrapFallback().then((safeFallback) => {
          resolveState(safeFallback.ftueRequired, safeFallback.profileCount, true);
        });
        return;
      }

      console.warn('[useBootstrapGate] Cloud check timed out - using local data');
      const local = readLocalBootstrapState();
      resolveState(local.ftueRequired, local.profileCount, true);
    }, CLOUD_CHECK_TIMEOUT_MS);

    async function run(): Promise<void> {
      await new Promise<void>((r) => setTimeout(r, LOCAL_HYDRATION_DELAY_MS));
      if (cancelled) return;

      if (!isAuthenticated || !user?.id) {
        const local = readLocalBootstrapState();
        resolveState(local.ftueRequired, 0);
        return;
      }

      try {
        const cloud = await resolveFromCloud();
        if (!cancelled) resolveState(cloud.ftueRequired, cloud.profileCount);
      } catch (err) {
        if (!cancelled) {
          console.warn('[useBootstrapGate] Cloud FTUE check failed for authenticated user - using offline runtime fallback when available', err);
          const safeFallback = await readAuthenticatedBootstrapFallback();
          resolveState(safeFallback.ftueRequired, safeFallback.profileCount);
        }
      }
    }

    void run();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [isAuthenticated, user?.id]);

  return state;
}

void useBootstrapGate;

