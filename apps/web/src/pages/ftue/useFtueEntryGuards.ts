/**
 * useFtueEntryGuards - owns the FTUE entry redirects and DB-status check.
 *
 * Decides, via cloud-first signals, whether a returning/authenticated user
 * should be routed away from onboarding. Exposes the resolved demo route,
 * reentry flag, and the authoritative `dbUserExists` signal so the page can
 * render the correct guard state.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { type FTUEState } from '@/components/ftue';
import type { FTUEStep } from '@/components/ftue/ftueFlow.types';
import {
  FtueReentryMode,
  FtueRoute,
  FTUE_STORAGE_KEYS,
  resolveFtueRoute,
} from '@/components/ftue/ftue.constants';
import { isDemoSessionActive, getDemoSessionRoute } from '@/components/ftue/ftueState';
import ApiClient from '@/services/api/ApiClient';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import {
  clearExistingAuthenticatedSession,
  hasExistingAuthenticatedSession,
  markExistingAuthenticatedSession,
} from '@/services/auth/authNavigation';
import {
  isExistingProfileReentry,
  clearExistingProfileMarkers,
  hydrateChildProfilesFromDb,
} from '@/services/storage/cloudProfileService';

interface AuthUserLike {
  id?: string;
  role?: string;
}

interface FtueEntryGuardDeps {
  isAuthenticated: boolean;
  user: AuthUserLike | null | undefined;
  completionHydrated: boolean;
  completedRole: FTUEState['role'] | null;
  isCompletedHydrated: boolean;
  ftueRequired: boolean;
}

export interface FtueEntryGuards {
  dbUserExists: boolean | null;
  demoSessionRoute: string | null;
  isDemoReentry: boolean;
  effectiveStep: FTUEStep | null;
}

function setParentRedirectFlagIfNeeded(route: string): void {
  if (route !== FtueRoute.ParentDashboard) return;
  try {
    browserStorage.setItem(FTUE_STORAGE_KEYS.parentRedirect, 'true');
  } catch {
    // ignore
  }
}

export function useFtueEntryGuards({
  isAuthenticated,
  user,
  completionHydrated,
  completedRole,
  isCompletedHydrated,
  ftueRequired,
}: FtueEntryGuardDeps): FtueEntryGuards {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isDemoReentry = searchParams.get('reentry') === FtueReentryMode.Demo;
  const demoSessionRoute = isDemoReentry && isDemoSessionActive() ? getDemoSessionRoute() : null;

  const [dbUserExists, setDbUserExists] = useState<boolean | null>(null);
  const [effectiveStep, setEffectiveStep] = useState<FTUEStep | null>(null);
  const statusCheckInFlight = useRef(false);
  const statusCheckDoneForUid = useRef<string | null>(null);

  const resolveRouteForRole = useCallback(
    (role?: FTUEState['role'] | null) => resolveFtueRoute(role),
    [],
  );

  // Returning user with an existing session marker → role-specific destination.
  useEffect(() => {
    if (!completionHydrated || !isAuthenticated || isDemoReentry || demoSessionRoute) {
      return;
    }
    if (!hasExistingAuthenticatedSession()) {
      return;
    }
    if (ftueRequired || !isCompletedHydrated) {
      clearExistingAuthenticatedSession();
      return;
    }
    const route = resolveRouteForRole((user?.role as FTUEState['role'] | undefined) ?? completedRole);
    setParentRedirectFlagIfNeeded(route);
    navigate(route, { replace: true });
  }, [completedRole, completionHydrated, demoSessionRoute, ftueRequired, isAuthenticated, isCompletedHydrated, isDemoReentry, navigate, resolveRouteForRole, user?.role]);

  // DB-authoritative status check: only skip FTUE if the user already exists.
  useEffect(() => {
    if (demoSessionRoute) {
      if (demoSessionRoute === FtueRoute.ParentDashboard) {
        try {
          browserStorage.setItem(FTUE_STORAGE_KEYS.parentPortalEnabled, 'true');
        } catch {
          // ignore
        }
      }
      navigate(demoSessionRoute, { replace: true });
      return;
    }
    if (isDemoReentry) return;

    if (isAuthenticated && isExistingProfileReentry()) {
      console.info('[FTUE] Detected existing profile re-entry flow, redirecting to dashboard');
      clearExistingProfileMarkers();
      navigate(FtueRoute.KidHome, { replace: true });
      return;
    }

    if (!isAuthenticated) {
      setDbUserExists(null);
      setEffectiveStep(null);
      statusCheckDoneForUid.current = null;
      return;
    }
    if (!completionHydrated) return;

    const currentUid = user?.id ?? null;
    if (statusCheckInFlight.current) return;
    if (statusCheckDoneForUid.current === currentUid && currentUid !== null) return;

    statusCheckInFlight.current = true;
    const checkUid = user?.id ?? null;

    (async () => {
      try {
        const res = await ApiClient.ftue.getStatus();
        const nextEffectiveStep = res?.data?.effectiveStep ?? null;
        const isComplete = nextEffectiveStep === 'complete' || res?.data?.completed === true;
        setDbUserExists(isComplete);
        setEffectiveStep(nextEffectiveStep);
        statusCheckDoneForUid.current = checkUid;

        console.info('[FTUE] status route decision', {
          completed: res?.data?.completed ?? null,
          effectiveStep: nextEffectiveStep,
          role: res?.data?.role ?? null,
          profileCount: res?.data?.profileCount ?? null,
        });

        if (isComplete) {
          void hydrateChildProfilesFromDb().catch((e) =>
            console.warn('[FTUE] hydrateChildProfilesFromDb failed (non-critical)', e),
          );
          markExistingAuthenticatedSession();
          const route = resolveRouteForRole((res?.data?.role as FTUEState['role'] | undefined) ?? completedRole);
          setParentRedirectFlagIfNeeded(route);
          navigate(route, { replace: true });
        }
      } catch (e) {
        console.warn('[FTUE] ftue/status check failed; defaulting to showing FTUE for safety', e);
        setDbUserExists(false);
        setEffectiveStep(null);
        statusCheckDoneForUid.current = checkUid;
      } finally {
        statusCheckInFlight.current = false;
      }
    })();
  }, [completedRole, completionHydrated, demoSessionRoute, isAuthenticated, isDemoReentry, navigate, resolveRouteForRole, user]);

  // Mark existing session once DB confirms the user exists.
  useEffect(() => {
    if (isAuthenticated && dbUserExists === true && !hasExistingAuthenticatedSession()) {
      markExistingAuthenticatedSession();
    }
  }, [isAuthenticated, dbUserExists]);

  // If FTUE already completed and not required, redirect back to the role landing.
  useEffect(() => {
    if (!completionHydrated) return;
    if (isDemoReentry) return;
    if (isAuthenticated && dbUserExists === null) return;

    if (!ftueRequired && isCompletedHydrated) {
      console.info('[FTUE] redirecting because FTUE is already completed');
      const route = resolveRouteForRole(completedRole);
      setParentRedirectFlagIfNeeded(route);
      navigate(route, { replace: true });
    }
  }, [completedRole, completionHydrated, dbUserExists, ftueRequired, isAuthenticated, isCompletedHydrated, isDemoReentry, navigate, resolveRouteForRole]);

  return { dbUserExists, demoSessionRoute, isDemoReentry, effectiveStep };
}
