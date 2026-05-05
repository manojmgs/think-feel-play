import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FTUEFlow, type FTUEState } from '@/components/ftue';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { useAuth } from '@/contexts/useAuth';
import { useFtueCompletion } from '@/hooks/useFtueCompletion';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';
import { getDemoSessionRoute, isDemoSessionActive } from '@/components/ftue/ftueState';
import { HydrationLoadingCard } from '@/components/ui/HydrationLoadingCard';
import ApiClient from '@/services/api/ApiClient';
import { toast } from '@/hooks/use-toast';

export function FTUEPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { ftueRequired, profiles, currentProfile, ensureDemoProfile } = usePlayerProfile();
  const { isAuthenticated, user } = useAuth();
  const { hydrated: completionHydrated, isCompleted: isCompletedHydrated } = useFtueCompletion();
  const isDemoReentry = searchParams.get('reentry') === 'demo';
  const demoSessionRoute = isDemoReentry && isDemoSessionActive() ? getDemoSessionRoute() : null;

  const [dbUserExists, setDbUserExists] = useState<boolean | null>(null);
  const statusCheckInFlight = useRef(false);

  /** Check if the current session is a demo (GuestDemoFlow). */
  const isDemoSession = useCallback((): boolean => {
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      if (!raw) return false;
      const meta = JSON.parse(raw) as { isDemo?: boolean };
      return !!meta?.isDemo;
    } catch {
      return false;
    }
  }, []);

  /**
   * Complete FTUE locally (offline-first fallback).
   * Creates a demo profile, marks FTUE as completed, and navigates home.
   * Used when the API is unreachable but we still need to let the user into the app.
   */
  const completeLocally = useCallback(async (state: FTUEState) => {
    console.info('[FTUE] Completing FTUE locally (offline-first fallback)', { role: state.role });

    // 1. Create a local demo profile so currentProfile is no longer null
    if (state.role === 'kid' || state.role === 'teacher') {
      await ensureDemoProfile(state.role);
    }

    // 2. Mark FTUE as completed locally
    try {
      localStorage.setItem('pequemente_ftue_completed', 'true');
      localStorage.removeItem('pequemente_ftue_state');
      localStorage.removeItem('pequemente_ftue_profile_created_v3');
    } catch {
      // ignore
    }

    await ftueCompletionStore.set({
      completed: true,
      completedAtIso: new Date().toISOString(),
      role: state.role || 'parent',
    });

    // 3. Navigate based on role
    if (state.role === 'parent') {
      try { localStorage.setItem('pequemente_parent_ftue_redirect', 'true'); } catch { /* ignore */ }
      navigate('/parent', { replace: true });
      return;
    }
    if (state.role === 'teacher') {
      navigate('/teacher', { replace: true });
      return;
    }
    navigate('/', { replace: true });
  }, [ensureDemoProfile, navigate]);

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

    // SINGLE POINT OF TRUTH: Call backend API to complete FTUE atomically
    // This creates user + profile in a single transaction (MariaDB + Firestore sync)
    // For demo users: if API is down, fall back to local-only completion (offline-first).

    try {
      // Prepare FTUE completion payload
      const payload: Parameters<typeof ApiClient.ftue.complete>[0] = {
        role: state.role || 'parent',
        parentName: state.parentName || state.avatar?.name || user?.displayName || 'Parent',
        parentEmail: state.parentEmail || undefined,
        teacherEmail: state.teacherEmail || undefined,
        language: state.language || 'en',
        // Convert ConsentSettings to Record<string, unknown> via unknown to satisfy TypeScript
        consentSettings: state.consentSettings ? (state.consentSettings as unknown as Record<string, unknown>) : undefined,
        parentSettings: state.parentSettings ? {
          screenTimeLimit: state.parentSettings.screenTimeLimit,
          ageAppropriateOnly: state.parentSettings.ageAppropriateOnly,
          allowCompetitive: state.parentSettings.allowCompetitive,
          allowSocial: state.parentSettings.allowSocial,
        } : undefined,
      };

      // PARENT FLOW: Always create first child profile (even if avatar was skipped)
      if (state.role === 'parent') {
        payload.childProfile = {
          name: state.avatar?.name || 'My Child',
          avatar: state.avatar?.emoji || '🧒',
          age: state.age || 6,
          language: state.language || 'en',
        };
        console.info('[FTUE] Parent flow - creating child profile:', payload.childProfile);
      }

      // KID FLOW: Create kid profile with parent as guardian
      if (state.role === 'kid') {
        payload.childProfile = {
          name: state.avatar?.name || 'Child',
          avatar: state.avatar?.emoji || '🧒',
          age: state.age || 6,
          language: state.language || 'en',
        };
        console.info('[FTUE] Kid flow - creating profile:', payload.childProfile);
      }

      console.info('[FTUE] Calling FTUE completion API', { role: state.role, hasChildProfile: !!payload.childProfile });

      // Call backend API - single atomic transaction
      const response = await ApiClient.ftue.complete(payload);

      if (response.error || !(response.data as { success?: boolean })?.success) {
        console.error('[FTUE] API call failed:', response.error);

        // OFFLINE-FIRST: For demo users, don't block on API — complete locally
        if (isDemoSession()) {
          console.info('[FTUE] Demo session detected — completing locally despite API failure');
          await completeLocally(state);
          return;
        }

        toast({
          title: 'Setup failed',
          description: response.error || 'Failed to complete setup. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      console.info('[FTUE] ✅ FTUE completion successful', response.data);

      // Mark FTUE as completed locally
      try {
        localStorage.setItem('pequemente_ftue_completed', 'true');
        localStorage.removeItem('pequemente_ftue_state'); // Clear draft
        localStorage.removeItem('pequemente_ftue_profile_created_v3'); // Clear old flag
      } catch {
        // ignore
      }

      await ftueCompletionStore.set({
        completed: true,
        completedAtIso: new Date().toISOString(),
        role: state.role || 'parent',
      });

      toast({
        title: '✅ Setup complete!',
        description: 'Your account is ready.',
      });

      // Redirect based on role
      if (state.role === 'parent') {
        try {
          localStorage.setItem('pequemente_parent_ftue_redirect', 'true');
        } catch {
          // ignore
        }
        navigate('/parent', { replace: true });
        return;
      }

      if (state.role === 'teacher') {
        navigate('/teacher', { replace: true });
        return;
      }

      // Default redirect
      navigate('/', { replace: true });

    } catch (error) {
      console.error('[FTUE] Completion failed:', error);

      // OFFLINE-FIRST: For demo users, complete locally even if API is unreachable
      if (isDemoSession()) {
        console.info('[FTUE] Demo session detected — completing locally after API error');
        await completeLocally(state);
        return;
      }

      toast({
        title: 'Setup failed',
        description: error instanceof Error ? error.message : 'Failed to complete setup. Please try again.',
        variant: 'destructive',
      });
    }
  }, [user, navigate, isDemoSession, completeLocally]);

  // Authenticated redirect policy:
  // - DO NOT auto-navigate just because the user is authenticated.
  // - Only skip FTUE if the user already exists in MariaDB (authoritative).
  useEffect(() => {
    if (demoSessionRoute) {
      if (demoSessionRoute === '/parent') {
        try {
          localStorage.setItem('pequemente_parent_portal_enabled', 'true');
        } catch {
          // ignore
        }
      }
      navigate(demoSessionRoute, { replace: true });
      return;
    }
    if (isDemoReentry) return;
    if (!isAuthenticated) {
      setDbUserExists(null);
      return;
    }
    if (!completionHydrated) return;
    if (statusCheckInFlight.current) return;

    statusCheckInFlight.current = true;

    (async () => {
      try {
        const res = await ApiClient.ftue.getStatus();
        const exists = !!res?.data?.userExists;
        setDbUserExists(exists);

        if (!ftueRequired && exists) {
          console.info('[FTUE] ✅ Authenticated + user exists in DB + no FTUE requirement; redirecting to home');

          // IMPORTANT: Do NOT set pequemente_ftue_completed here.
          // FTUE completion marker must only be written after a successful /ftue/complete.
          // Otherwise we can end up in a corrupted state: ftueCompleted=true while FTUE draft is mid-flow.

          navigate('/', { replace: true });
        } else {
          console.info('[FTUE] Authenticated but FTUE continues', {
            ftueRequired,
            dbUserExists: exists,
            hasAnyProfile: (profiles?.length ?? 0) > 0,
            isCompletedHydrated,
          });
        }
      } catch (e) {
        console.warn('[FTUE] ftue/status check failed; defaulting to showing FTUE for safety', e);
        setDbUserExists(false);
      } finally {
        statusCheckInFlight.current = false;
      }
    })();
  }, [completionHydrated, demoSessionRoute, ftueRequired, isAuthenticated, isCompletedHydrated, isDemoReentry, navigate, profiles?.length]);

  // Redirect authenticated users only when FTUE is clearly NOT needed.
  // Being authenticated alone does NOT mean onboarding is complete (parents still need privacy/consent/PIN).
  // NOTE: Redirect is handled by the DB-authoritative /ftue/status check above.
  // (Removed unconditional redirect-on-auth to preserve FTUE for new users.)

  // If FTUE already completed AND not explicitly required by player profile state, redirect back.
  // Uses hydrated completion so clearing localStorage doesn't force a completed user to stay on /ftue.
  useEffect(() => {
    if (isAuthenticated) return;
    if (!completionHydrated) return;
    if (isDemoReentry) return;

    try {
      const keys = {
        ftue_required_marker: localStorage.getItem('pequemente_ftue_required'),
        ftue_state: localStorage.getItem('pequemente_ftue_state'),
        ftue_completed: localStorage.getItem('pequemente_ftue_completed'),
        current_profile: localStorage.getItem('pequemente_current_profile_id'),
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

    if (!ftueRequired && isCompletedHydrated) {
      console.info('[FTUE] redirecting to home because FTUE not required and completion marker true');
      navigate('/', { replace: true });
    }
  }, [completionHydrated, currentProfile?.id, ftueRequired, isAuthenticated, isCompletedHydrated, isDemoReentry, navigate, profiles?.length]);

  // If authenticated, don't render FTUE only when we know skipping is valid.
  if (!demoSessionRoute && !isDemoReentry && isAuthenticated && completionHydrated && !ftueRequired && dbUserExists === true) {
    console.info('[FTUE] authenticated user - not rendering FTUEFlow (dbUserExists=true), redirecting...');
    return null;
  }

  // While completion is still hydrating, don't render the flow to avoid flicker.
  if (!completionHydrated) {
    return <HydrationLoadingCard />;
  }

  // If FTUE is required by device/profile state, render the FTUEFlow.
  // If not required but not completed, also render (e.g. first visit anonymous).
  if (!demoSessionRoute && (isDemoReentry || ftueRequired || !isCompletedHydrated)) {
    console.info('[FTUE] rendering FTUEFlow', { ftueRequired, completedHydrated: isCompletedHydrated, isDemoReentry });
    return <FTUEFlow onComplete={handleComplete} />;
  }

  console.info('[FTUE] not rendering FTUEFlow (completed and not required)');
  return null;
}

export default FTUEPage;
