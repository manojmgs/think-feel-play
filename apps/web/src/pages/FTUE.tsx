import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FTUEFlow, type FTUEState } from '@/components/ftue';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { useAuth } from '@/contexts/useAuth';
import { useFtueCompletion } from '@/hooks/useFtueCompletion';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';
import { ftueSyncStore, type FtueSyncPayload } from '@/services/storage/ftueSyncStore';
import { ftueDraftStore } from '@/services/storage/ftueDraftStore';
import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';
import { saveTeacherOnboardingProfile } from '@/services/storage/teacherOnboardingStore';
import { persistFtueConsentRecord } from '@/services/ftueOfflineService';
import { HydrationLoadingCard } from '@/components/ui/HydrationLoadingCard';
import { DevFtuePanel } from '@/components/ftue/DevFtuePanel';
import {
  FtueReentryMode,
  FtueRole,
  FtueRoute,
  FTUE_STORAGE_KEYS,
  resolveFtueRoute,
} from '@/components/ftue/ftue.constants';
import {
  isDemoSessionActive,
  getDemoSessionRoute,
} from '@/components/ftue/ftueState';
import ApiClient from '@/services/api/ApiClient';
import { enqueue as enqueueSyncOperation } from '@/services/syncQueue';
import { toast } from '@/hooks/use-toast';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import {
  hasExistingAuthenticatedSession,
  markExistingAuthenticatedSession,
} from '@/services/auth/authNavigation';
import {
  isExistingProfileReentry,
  clearExistingProfileMarkers,
  hydrateChildProfilesFromDb,
} from '@/services/storage/cloudProfileService';


export function FTUEPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { ftueRequired, profiles, currentProfile, ensureDemoProfile, createProfile } = usePlayerProfile();
  const { isAuthenticated, user } = useAuth();
  const { hydrated: completionHydrated, isCompleted: isCompletedHydrated, role: completedRole } = useFtueCompletion();
  const isDemoReentry = searchParams.get('reentry') === FtueReentryMode.Demo;
  const demoSessionRoute = isDemoReentry && isDemoSessionActive() ? getDemoSessionRoute() : null;

  const [dbUserExists, setDbUserExists] = useState<boolean | null>(null);
  const statusCheckInFlight = useRef(false);
  // Guard: once we've done the DB status check for the current auth session,
  // don't re-run it even if ftueRequired or other deps change mid-flight.
  const statusCheckDoneForUid = useRef<string | null>(null);

  /** Check if the current session is a demo (GuestDemoFlow). */
  const isDemoSession = isDemoSessionActive;

  const resolveRouteForRole = useCallback(
    (role?: FTUEState['role'] | null) => resolveFtueRoute(role),
    [],
  );

  const buildChildProfilePayload = useCallback((state: FTUEState) => {
    const hasExplicitChildDetails = Boolean(state.avatar?.name || state.avatar?.emoji || state.age > 0);

    if (state.role === FtueRole.Parent && !hasExplicitChildDetails) {
      return undefined;
    }

    if (state.role !== FtueRole.Parent && state.role !== FtueRole.Kid) {
      return undefined;
    }

    return {
      name: state.avatar?.name || 'Child',
      avatar: state.avatar?.emoji || '🧒',
      age: state.age || 6,
      language: state.language || 'en',
    };
  }, []);

  useEffect(() => {
    if (!completionHydrated || !isAuthenticated || isDemoReentry || demoSessionRoute) {
      return;
    }

    if (!hasExistingAuthenticatedSession()) {
      return;
    }

    // Returning user with existing session marker → land on the role-specific destination.
    // Kid remains the safe default; parent/teacher keep their authenticated landing routes.
    const route = resolveRouteForRole((user?.role as FTUEState['role'] | undefined) ?? completedRole);
    if (route === FtueRoute.ParentDashboard) {
      try {
        browserStorage.setItem(FTUE_STORAGE_KEYS.parentRedirect, 'true');
      } catch {
        // ignore
      }
    }
    navigate(route, { replace: true });
  }, [completionHydrated, completedRole, demoSessionRoute, isAuthenticated, isDemoReentry, navigate, resolveRouteForRole, user?.role]);

  const buildSyncPayload = useCallback((state: FTUEState): FtueSyncPayload => ({
    role: state.role || FtueRole.Parent,
    parentName: state.parentName || state.avatar?.name || user?.displayName || 'Parent',
    parentEmail: state.parentEmail || undefined,
    teacherEmail: state.teacherEmail || undefined,
    language: state.language || 'en',
    consentSettings: state.consentSettings ? (state.consentSettings as unknown as Record<string, unknown>) : undefined,
    parentSettings: state.parentSettings ? {
      screenTimeLimit: state.parentSettings.screenTimeLimit,
      ageAppropriateOnly: state.parentSettings.ageAppropriateOnly,
      allowCompetitive: state.parentSettings.allowCompetitive,
      allowSocial: state.parentSettings.allowSocial,
    } : undefined,
    childProfile: buildChildProfilePayload(state),
    completedAtIso: new Date().toISOString(),
  }), [buildChildProfilePayload, user?.displayName]);

  const ensureLocalFtueChildProfile = useCallback(async (state: FTUEState) => {
    if (state.role !== FtueRole.Parent) {
      return;
    }

    const childProfile = buildChildProfilePayload(state);
    if (!childProfile) {
      return;
    }

    try {
      if (browserStorage.getItem(FTUE_STORAGE_KEYS.ftueProfileCreated) === 'true') {
        return;
      }
    } catch {
      // ignore
    }

    await createProfile(childProfile.name, childProfile.avatar, childProfile.age);

    try {
      browserStorage.setItem(FTUE_STORAGE_KEYS.ftueProfileCreated, 'true');
    } catch {
      // ignore
    }
  }, [buildChildProfilePayload, createProfile]);

  const persistLocalCompletion = useCallback(async (state: FTUEState) => {
    const marker = {
      completed: true as const,
      completedAtIso: new Date().toISOString(),
      role: state.role || FtueRole.Parent,
    };

    try {
      browserStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
      browserStorage.removeItem(FTUE_STORAGE_KEYS.state);
      browserStorage.removeItem(FTUE_STORAGE_KEYS.ftueProfileCreated);
    } catch {
      // ignore
    }

    await ftueCompletionStore.set(marker);
  }, []);

  const queuePendingFtueCompletion = useCallback(async (state: FTUEState) => {
    const payload = buildSyncPayload(state);
    await ftueSyncStore.set(payload);
    await offlineSyncQueue.enqueue('ftue:complete', payload as unknown as Record<string, unknown>);
    await enqueueSyncOperation({
      id: `ftue_complete_${Date.now()}`,
      type: 'FTUE_COMPLETE',
      payload: payload as unknown as Record<string, unknown>,
      priority: 'critical',
      retryCount: 0,
      maxRetries: 5,
      createdAt: new Date().toISOString(),
    });
  }, [buildSyncPayload]);

  const persistDurableConsent = useCallback(async (state: FTUEState) => {
    if (!state.consentSettings) {
      return true;
    }

    try {
      await persistFtueConsentRecord(state);
      return true;
    } catch (err) {
      console.error('[FTUE] Consent write failed:', err);
      toast({ title: 'Storage unavailable', variant: 'destructive' });
      return false;
    }
  }, []);

  const clearPendingSync = useCallback(async () => {
    await ftueSyncStore.clear();
  }, []);

  const clearFtueDraft = useCallback(async () => {
    try {
      browserStorage.removeItem(FTUE_STORAGE_KEYS.state);
      browserStorage.removeItem(FTUE_STORAGE_KEYS.ftueProfileCreated);
    } catch {
      // ignore
    }

    await ftueDraftStore.clear();
  }, []);

  const persistLocalRoleDetails = useCallback((state: FTUEState) => {
    if (state.role !== FtueRole.Teacher || !state.teacherEmail) return;

    saveTeacherOnboardingProfile({
      name: state.teacherName || 'Teacher',
      email: state.teacherEmail,
      institutionName: state.teacherInstitutionName || undefined,
      className: state.teacherClassName || undefined,
      completedAtIso: new Date().toISOString(),
    });
  }, []);

  /**
   * Complete a real-account FTUE locally and queue the backend mutation.
   * Used when the API is unreachable but we still need to let the family into the app.
   */
  const completeLocally = useCallback(async (state: FTUEState) => {
    console.info('[FTUE] Completing real FTUE locally (offline-first fallback)', { role: state.role });

    // 1. Create a local demo profile so currentProfile is no longer null
    if (state.role === FtueRole.Kid || state.role === FtueRole.Teacher) {
      await ensureDemoProfile(state.role);
    }
    if (state.role === FtueRole.Parent) {
      await ensureLocalFtueChildProfile(state);
    }

    persistLocalRoleDetails(state);
    await queuePendingFtueCompletion(state);
    await persistLocalCompletion(state);
    if (isAuthenticated) {
      markExistingAuthenticatedSession();
    }
    await clearFtueDraft();

    // 2. Navigate based on role
    const route = resolveRouteForRole(state.role);
    if (route === FtueRoute.ParentDashboard) {
        try { browserStorage.setItem(FTUE_STORAGE_KEYS.parentRedirect, 'true'); } catch { /* ignore */ }
    }

    navigate(route, { replace: true });
  }, [clearFtueDraft, ensureDemoProfile, navigate, persistLocalCompletion, persistLocalRoleDetails, queuePendingFtueCompletion, resolveRouteForRole]);

  const handleComplete = useCallback(async (state: FTUEState) => {
    try {
      console.info('[FTUE] handleComplete - Starting FTUE completion', {
        role: state.role,
        currentStep: state.currentStep,
        tutorialCompleted: state.tutorialCompleted,
        hasAvatar: !!state.avatar,
        parentEmail: state.parentEmail,
        hasUser: !!user,
      });
    } catch {
      // ignore
    }

    if (state.isDemoFlow) {
      // ⚠️ CRITICAL: Demo flows MUST NOT set ftue_completed flag.
      // Setting it would prevent real FTUE from ever showing for this device.
      // Sprint 2 fix: demo completion only creates demo profile + navigates.
      // The ftue_completed flag is ONLY set for real account holders.
      console.info('[FTUE] Demo completion — NO ftue_completed flag written', { role: state.role });

      if (state.role === FtueRole.Kid || state.role === FtueRole.Teacher) {
        await ensureDemoProfile(state.role);
      }

      persistLocalRoleDetails(state);

      // Clear draft (but NOT the completion marker — demos don't complete FTUE)
      await clearFtueDraft();

      const route = resolveRouteForRole(state.role);

      if (route === FtueRoute.ParentDashboard) {
        try { browserStorage.setItem(FTUE_STORAGE_KEYS.parentRedirect, 'true'); } catch { /* ignore */ }
      }

      navigate(route, { replace: true });
      return;
    }

    const consentSaved = await persistDurableConsent(state);
    if (!consentSaved) {
      return;
    }

    // SINGLE POINT OF TRUTH: Call backend API to complete FTUE atomically
    // This creates user + profile in a single transaction (MariaDB + Firestore sync)
    // For demo users: if API is down, fall back to local-only completion (offline-first).

    try {
      const payload: Parameters<typeof ApiClient.ftue.complete>[0] = {
        role: state.role || FtueRole.Parent,
        parentName: state.parentName || state.avatar?.name || user?.displayName || 'Parent',
        parentEmail: state.parentEmail || undefined,
        teacherEmail: state.teacherEmail || undefined,
        language: state.language || 'en',
        consentSettings: state.consentSettings ? (state.consentSettings as unknown as Record<string, unknown>) : undefined,
        parentSettings: state.parentSettings ? {
          screenTimeLimit: state.parentSettings.screenTimeLimit,
          ageAppropriateOnly: state.parentSettings.ageAppropriateOnly,
          allowCompetitive: state.parentSettings.allowCompetitive,
          allowSocial: state.parentSettings.allowSocial,
        } : undefined,
      };
      const childProfile = buildChildProfilePayload(state);

      if (childProfile) {
        payload.childProfile = childProfile;
        console.info('[FTUE] FTUE child profile payload:', payload.childProfile);
      }

      console.info('[FTUE] Calling FTUE completion API', { role: state.role, hasChildProfile: !!payload.childProfile });

      // Call backend API - single atomic transaction
      const response = await ApiClient.ftue.complete(payload);

      if (response.error || !(response.data as { success?: boolean })?.success) {
        console.error('[FTUE] API call failed:', response.error);

        // OFFLINE-FIRST: never strand the family in FTUE when the backend is unavailable.
        console.info('[FTUE] API call failed; completing locally and retrying sync later if possible');
        await completeLocally(state);
        toast({
          title: 'Saved on this device',
          description: isDemoSession()
            ? 'Your demo is ready now. We will try to sync later.'
            : 'We saved your setup locally and will sync it when the connection returns.',
        });
        return;
      }

      console.info('[FTUE] ✅ FTUE completion successful', response.data);

      await persistLocalCompletion(state);
      if (isAuthenticated) {
        markExistingAuthenticatedSession();
      }
      persistLocalRoleDetails(state);
      await clearPendingSync();
      await clearFtueDraft();

      toast({
        title: '✅ Setup complete!',
        description: 'Your account is ready.',
      });

      const route = resolveRouteForRole(state.role);
      if (route === FtueRoute.ParentDashboard) {
        try {
          browserStorage.setItem(FTUE_STORAGE_KEYS.parentRedirect, 'true');
        } catch {
          // ignore
        }
      }

      navigate(route, { replace: true });

    } catch (error) {
      console.error('[FTUE] Completion failed:', error);

      await completeLocally(state);
      toast({
        title: 'Saved on this device',
        description: error instanceof Error ? error.message : 'We saved your setup locally and will sync it later.',
      });
    }
  }, [buildChildProfilePayload, clearFtueDraft, clearPendingSync, completeLocally, ensureDemoProfile, isAuthenticated, navigate, persistLocalCompletion, persistLocalRoleDetails, resolveRouteForRole, user]);

   // Authenticated redirect policy:
   // - DO NOT auto-navigate just because the user is authenticated.
   // - Only skip FTUE if the user already exists in MariaDB (authoritative).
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
      
      // Check for existing profile re-entry flow
      if (isAuthenticated && isExistingProfileReentry()) {
        console.info('[FTUE] Detected existing profile re-entry flow, redirecting to dashboard');
        clearExistingProfileMarkers();
        navigate(FtueRoute.KidHome, { replace: true });
        return;
      }
      
      if (!isAuthenticated) {
        setDbUserExists(null);
        statusCheckDoneForUid.current = null;
        return;
      }
      if (!completionHydrated) return;

      // Guard: only run once per authenticated user session.
      // Prevents re-firing when ftueRequired or profiles change mid-check.
      const currentUid = user?.id ?? null;
      if (statusCheckInFlight.current) return;
      if (statusCheckDoneForUid.current === currentUid && currentUid !== null) return;

      statusCheckInFlight.current = true;
      const checkUid = user?.id ?? null;

      (async () => {
        try {
          const res = await ApiClient.ftue.getStatus();
          const exists = !!res?.data?.userExists;
          setDbUserExists(exists);
          statusCheckDoneForUid.current = checkUid;

          if (exists) {
            // User EXISTS in DB → always redirect to KidHome (/), regardless of role.
            // Parent dashboard is PIN-gated — the kid home screen is the authoritative
            // landing for all returning users.  DB is the source of truth for profiles.
            console.info('[FTUE] ✅ Authenticated + user exists in DB; loading DB profiles → redirecting to /', {
              ftueRequired,
              dbUserExists: exists,
            });
            // DB-authoritative: hydrate child profiles into local storage (non-blocking)
            void hydrateChildProfilesFromDb().catch((e) =>
              console.warn('[FTUE] hydrateChildProfilesFromDb failed (non-critical)', e),
            );
            markExistingAuthenticatedSession();
            navigate(FtueRoute.KidHome, { replace: true });
          } else {
            console.info('[FTUE] Authenticated but user not in DB yet; FTUE continues', {
              ftueRequired,
              dbUserExists: exists,
              hasAnyProfile: (profiles?.length ?? 0) > 0,
              isCompletedHydrated,
            });
          }
        } catch (e) {
          console.warn('[FTUE] ftue/status check failed; defaulting to showing FTUE for safety', e);
          setDbUserExists(false);
          statusCheckDoneForUid.current = checkUid;
        } finally {
          statusCheckInFlight.current = false;
        }
      })();
    }, [completionHydrated, demoSessionRoute, ftueRequired, isAuthenticated, isCompletedHydrated, isDemoReentry, navigate, profiles?.length, user]);

  // If authenticated, don't render FTUE only when we know skipping is valid.
  // Being authenticated alone does NOT mean onboarding is complete (parents still need privacy/consent/PIN).
  // NOTE: Redirect is handled by the DB-authoritative /ftue/status check above.
  // (Removed unconditional redirect-on-auth to preserve FTUE for new users.)

  // Mark existing session when DB confirms user exists + navigation has fired
  useEffect(() => {
    if (isAuthenticated && dbUserExists === true && !hasExistingAuthenticatedSession()) {
      markExistingAuthenticatedSession();
    }
  }, [isAuthenticated, dbUserExists]);

  // If FTUE already completed AND not explicitly required by player profile state, redirect back.
  // Uses hydrated completion so clearing localStorage doesn't force a completed user to stay on /ftue.
  useEffect(() => {
    if (!completionHydrated) return;
    if (isDemoReentry) return;

    try {
      const keys = {
        ftue_required_marker: browserStorage.getItem(FTUE_STORAGE_KEYS.ftueRequired),
        ftue_state: browserStorage.getItem(FTUE_STORAGE_KEYS.state),
        ftue_completed: browserStorage.getItem(FTUE_STORAGE_KEYS.completed),
        current_profile: browserStorage.getItem(FTUE_STORAGE_KEYS.currentProfileId),
      };
      console.info('[FTUE] mount check', {
        ftueRequired,
        isAuthenticated,
        completedHydrated: isCompletedHydrated,
        profilesCount: profiles?.length ?? 0,
        currentProfileId: currentProfile?.id,
        keys,
      });
    } catch (_e) {
      console.warn('[FTUE] mount check - localStorage read failed', _e);
    }

    if (isAuthenticated && dbUserExists === null) return;

    if (!ftueRequired && isCompletedHydrated) {
      console.info('[FTUE] redirecting because FTUE is already completed');
      const route = resolveRouteForRole(completedRole);
      if (route === FtueRoute.ParentDashboard) {
        try {
          browserStorage.setItem(FTUE_STORAGE_KEYS.parentRedirect, 'true');
        } catch {
          // ignore
        }
      }
      navigate(route, { replace: true });
    }
  }, [completedRole, completionHydrated, dbUserExists, ftueRequired, isAuthenticated, isCompletedHydrated, isDemoReentry, navigate, resolveRouteForRole]);

  // If authenticated, don't render FTUE only when we know skipping is valid.
  // DB existence (`dbUserExists=true`) is the authoritative signal — ignore local `ftueRequired`
  // which can be `true` in private mode (no local profiles/completion marker).
  if (!demoSessionRoute && !isDemoReentry && isAuthenticated && completionHydrated && dbUserExists === true) {
    console.info('[FTUE] authenticated user with DB record — not rendering FTUEFlow, redirecting...');
    return null;
  }

  if (!demoSessionRoute && !isDemoReentry && isAuthenticated && completionHydrated && dbUserExists === null) {
    return <HydrationLoadingCard title="Restoring your setup…" description="We are checking the saved account state before opening the app." />;
  }

  // While completion is still hydrating, don't render the flow to avoid flicker.
  if (!completionHydrated) {
    return <HydrationLoadingCard />;
  }

  // If FTUE is required by device/profile state, render the FTUEFlow.
  // If not required but not completed, also render (e.g. first visit anonymous).
  if (!demoSessionRoute && (isDemoReentry || ftueRequired || !isCompletedHydrated)) {
    console.info('[FTUE] rendering FTUEFlow', { ftueRequired, completedHydrated: isCompletedHydrated, isDemoReentry });
    return (
      <>
        <FTUEFlow onComplete={handleComplete} />
        <DevFtuePanel />
      </>
    );
  }

  console.info('[FTUE] not rendering FTUEFlow (completed and not required)');
  return <DevFtuePanel />;
}

export default FTUEPage;
