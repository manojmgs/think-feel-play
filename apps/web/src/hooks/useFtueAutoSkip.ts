/**
 * useFtueAutoSkip — Auto-skip effects for FTUE.
 *
 * Sprint K3: extracted from FTUEFlow.tsx (was 3 useEffect blocks, ~100 lines).
 * Each effect: single responsibility, CC ≤ 5.
 *
 * Handles:
 *  1. PIN check — skip FTUE if authenticated parent already has a PIN (cloud-first)
 *  2. Re-entry check — skip FTUE if cloud profile already exists (cross-device re-entry)
 *  3. Parent verification skip — auto-advance if email already verified or auth session found
 */

import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { isParentPinSet } from '@/services/parent/parentPinService';
import { checkExistingCloudProfile, getReentryEmail, hydrateChildProfilesFromDb } from '@/services/storage/cloudProfileService';
import { toast } from '@/hooks/use-toast';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS, FtueRole } from '@/components/ftue/ftue.constants';
import type { FTUEState } from '@/components/ftue/FTUEFlow';

// ─── Hook Interface ────────────────────────────────────────────────────────────

export interface UseFtueAutoSkipProps {
  state: FTUEState;
  isDraftHydrated: boolean;
  updateState: (updates: Partial<FTUEState>) => void;
  onComplete: (state: FTUEState) => void;
}

// ─── Pure helpers (module-level — CC contribution = 0 to hook) ────────────────

/** Cache the PIN marker locally so future loads skip the server round-trip. */
function cachePinLocally(): void {
  try {
    browserStorage.setItem('pequemente_parent_pin_v1', JSON.stringify({
      version: 1, pin: '****', updatedAtIso: new Date().toISOString(),
    }));
  } catch { /* ignore storage errors */ }
}

/** Build the "FTUE already complete" state for a returning authenticated parent. */
function buildCompletedParentState(base: FTUEState, email: string | null, name: string | null): FTUEState {
  return {
    ...base,
    role: FtueRole.Parent,
    parentEmail: email ?? base.parentEmail ?? null,
    parentName: name ?? base.parentName ?? null,
    parentPinSet: true,
    tutorialCompleted: true,
    currentStep: 'complete',
  };
}

/** Fire onComplete for a returning authenticated parent — marks FTUE storage complete. */
function completeFtueForParent(
  state: FTUEState,
  email: string | null,
  name: string | null,
  onComplete: (s: FTUEState) => void,
): void {
  try { browserStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true'); } catch { /* ignore */ }
  onComplete(buildCompletedParentState(state, email, name));
}

/**
 * Query the Vercel API to see if a PIN is set on the server.
 * Pure async function — CC = 3, no React dependencies.
 */
async function fetchServerPinStatus(accessToken: string): Promise<boolean> {
  const res = await fetch('/api/parent-pin?route=status', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return false;
  const data = await res.json() as { isPinSet?: boolean };
  return data.isPinSet === true;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Manages three auto-skip scenarios for FTUE.
 * All effects are fire-and-forget (void); they never block the render cycle.
 */
export function useFtueAutoSkip({
  state,
  isDraftHydrated,
  updateState,
  onComplete,
}: UseFtueAutoSkipProps): void {
  const { isAuthenticated, user, session } = useAuth();
  const hasCheckedReentryRef = useRef(false);

  // ── Effect 1: PIN check → complete FTUE immediately if PIN already set ──────
  useEffect(() => {
    if (!isDraftHydrated || !isAuthenticated) return;

    const checkPinStatus = async () => {
      const userEmail = user?.email ?? null;
      const userName = user?.displayName ?? null;

      // Fast path: local storage cache (CC +1)
      if (isParentPinSet()) {
        const hydration = await hydrateChildProfilesFromDb();
        if (state.role === FtueRole.Parent && hydration.count <= 0) {
          toast({
            title: 'Child name required',
            description: 'Add your child profile before finishing setup.',
            variant: 'destructive',
          });
          updateState({ currentStep: 'avatar' });
          return;
        }
        completeFtueForParent(state, userEmail, userName, onComplete);
        return;
      }

      // Slow path: server check (CC +2)
      const accessToken = session?.access_token;
      if (!accessToken) return;

      try {
        const isPinSet = await fetchServerPinStatus(accessToken);
        if (isPinSet) {
          cachePinLocally();
          const hydration = await hydrateChildProfilesFromDb();
          if (state.role === FtueRole.Parent && hydration.count <= 0) {
            toast({
              title: 'Child name required',
              description: 'Add your child profile before finishing setup.',
              variant: 'destructive',
            });
            updateState({ currentStep: 'avatar' });
            return;
          }
          completeFtueForParent(state, userEmail, userName, onComplete);
        }
      } catch (err) {
        console.warn('[useFtueAutoSkip] Could not check server PIN status:', err);
      }
    };

    void checkPinStatus();
  // Stable primitives — avoids re-run on state updates
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDraftHydrated, isAuthenticated, user?.id, session?.access_token]);

  // ── Effect 2: Re-entry check → skip FTUE if cloud profile already exists ───
  useEffect(() => {
    if (!isDraftHydrated || !isAuthenticated || hasCheckedReentryRef.current) return;
    hasCheckedReentryRef.current = true;

    const checkReentry = async () => {
      try {
        const reentryEmail = getReentryEmail();
        if (!reentryEmail || !user?.id) return;

        const cloudProfile = await checkExistingCloudProfile(user.id, reentryEmail);
        if (!cloudProfile.found) return;

        const hydration = await hydrateChildProfilesFromDb();
        if (state.role === FtueRole.Parent && hydration.count <= 0) {
          toast({
            title: 'Child name required',
            description: 'Add your child profile before finishing setup.',
            variant: 'destructive',
          });
          updateState({ currentStep: 'avatar' });
          return;
        }
        try { browserStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true'); } catch { /* ignore */ }
        onComplete({
          ...state,
          role: FtueRole.Parent,
          isDemoFlow: false,
          tutorialCompleted: true,
          currentStep: 'complete',
        });
      } catch (err) {
        console.warn('[useFtueAutoSkip] Re-entry check failed:', err);
        hasCheckedReentryRef.current = false; // allow retry
      }
    };

    void checkReentry();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDraftHydrated, isAuthenticated, user?.id]);

  // ── Effect 3: Parent verification skip → auto-advance if already verified ──
  useEffect(() => {
    if (state.currentStep !== 'parent-verification') return;

    const verifiedEmail =
      sessionStorage.getItem('parent_email_verified') ||
      browserStorage.getItem('pequemente_parent_email_verified');

    if (verifiedEmail) {
      void hydrateChildProfilesFromDb();
      updateState({ parentEmail: verifiedEmail, currentStep: 'privacy-policy' });
      return;
    }

    if (isAuthenticated && user?.email) {
      // Authenticated user hit parent-verification (stale state or new session).
      // Advance past it — their email is already confirmed via auth.
      // Preserve language + role from stale state; ensure role is set to parent.
      void hydrateChildProfilesFromDb();
      updateState({
        role: FtueRole.Parent,
        parentEmail: user.email,
        parentName: user.displayName ?? null,
        currentStep: 'privacy-policy',
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentStep, isAuthenticated, user?.email, user?.displayName]);
}
