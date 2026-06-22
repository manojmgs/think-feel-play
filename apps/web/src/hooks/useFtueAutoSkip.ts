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
import { getParentPinStatusFromServer } from '@/services/parent/parentPinApi';
import { checkExistingCloudProfile, getReentryEmail, hydrateChildProfilesFromDb } from '@/services/storage/cloudProfileService';
import { toast } from '@/hooks/use-toast';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { consumeFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import { FtueRole } from '@/components/ftue/ftue.constants';
import type { FTUEState } from '@/components/ftue/FTUEFlow';
import { readParentAccountDraft } from '@/components/privacy/parentAccount/parentAccount.draft';

// ─── Hook Interface ────────────────────────────────────────────────────────────

export interface UseFtueAutoSkipProps {
  state: FTUEState;
  isDraftHydrated: boolean;
  updateState: (updates: Partial<FTUEState>) => void;
  onComplete: (state: FTUEState) => void;
}

// ─── Pure helpers (module-level — CC contribution = 0 to hook) ────────────────

function normalizeDisplayName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function resolveParentDisplayName(
  sessionDisplayName: unknown,
  sessionFullName: unknown,
  profileDisplayName: unknown,
): string | null {
  const draftFullName = normalizeDisplayName(readParentAccountDraft('parent')?.fullName);
  return draftFullName
    ?? normalizeDisplayName(sessionDisplayName)
    ?? normalizeDisplayName(sessionFullName)
    ?? normalizeDisplayName(profileDisplayName);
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

  // ── Effect 0: Teacher account gate → skip only after auth is present ──────
  useEffect(() => {
    if (state.currentStep !== 'teacher-account') return;
    if (!isAuthenticated || !user?.email) return;

    consumeFtueAuthResumeIntent();
    updateState({
      role: FtueRole.Teacher,
      teacherEmail: user.email,
      teacherName: user.displayName ?? null,
      currentStep: 'consent',
    });
  }, [state.currentStep, isAuthenticated, user?.email, user?.displayName, updateState]);

  // ── Effect 1: Cloud-confirmed PIN check → advance past parent PIN only ─────
  useEffect(() => {
    if (!isDraftHydrated || !isAuthenticated) return;
    if (state.role !== FtueRole.Parent || state.currentStep !== 'parent-pin') return;

    const checkPinStatus = async () => {
      try {
        const response = await getParentPinStatusFromServer();
        const isPinSet = response.data?.isPinSet === true;
        if (isPinSet) {
          const hydration = await hydrateChildProfilesFromDb();
          if (hydration.count <= 0) {
            toast({
              title: 'Child name required',
              description: 'Add your child profile before finishing setup.',
              variant: 'destructive',
            });
            updateState({ currentStep: 'create-profile' });
            return;
          }
          updateState({ parentPinSet: true });
        }
      } catch (err) {
        console.warn('[useFtueAutoSkip] Could not check server PIN status:', err);
      }
    };

    void checkPinStatus();
  // Stable primitives — avoids re-run on state updates
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDraftHydrated, isAuthenticated, state.role, state.currentStep, updateState]);

  // ── Effect 2: Re-entry check → never complete FTUE from marker alone ──────
  useEffect(() => {
    if (!isDraftHydrated || !isAuthenticated || hasCheckedReentryRef.current) return;
    if (state.currentStep !== 'parent-verification') return;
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
          updateState({ currentStep: 'create-profile' });
          return;
        }
      } catch (err) {
        console.warn('[useFtueAutoSkip] Re-entry check failed:', err);
        hasCheckedReentryRef.current = false; // allow retry
      }
    };

    void checkReentry();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDraftHydrated, isAuthenticated, user?.id, state.currentStep, state.role, updateState]);

  // ── Effect 3: Parent verification skip → auto-advance if already verified ──
  useEffect(() => {
    if (state.currentStep !== 'parent-verification') return;

    const resolvedParentName = resolveParentDisplayName(
      session?.user?.user_metadata?.display_name,
      session?.user?.user_metadata?.full_name,
      user?.displayName,
    );

    const verifiedEmail =
      sessionStorage.getItem('parent_email_verified') ||
      browserStorage.getItem('pequemente_parent_email_verified');

    if (verifiedEmail) {
      void hydrateChildProfilesFromDb();
      updateState({
        parentEmail: verifiedEmail,
        parentName: resolvedParentName,
        currentStep: 'consent',
      });
      return;
    }

    if (isAuthenticated && user?.email) {
      // Authenticated user hit parent-verification (stale state or new session).
      // Advance straight to consent — their email is already confirmed via auth.
      // Preserve language + role from stale state; ensure role is set to parent.
      void hydrateChildProfilesFromDb();
      updateState({
        role: FtueRole.Parent,
        parentEmail: user.email,
        parentName: resolvedParentName,
        currentStep: 'consent',
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentStep, isAuthenticated, session?.user?.user_metadata, user?.email, user?.displayName]);
}
