import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ThinkFeelGame from '@/components/game/ThinkFeelGame';
import TeacherEntryGuard from '@/components/auth/TeacherEntryGuard';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { useAuth } from '@/contexts/useAuth';
import { AuthRole } from '@/contexts/AuthCore';
import { HydrationLoadingCard } from '@/components/ui/HydrationLoadingCard';
import { FTUE_STORAGE_KEYS, FtueRoute } from '@/components/ftue/ftue.constants';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import {
  clearExistingAuthenticatedSession,
  hasExistingAuthenticatedSession,
} from '@/services/auth/authNavigation';

function hasParentRole(user: { role?: string; activeRole?: string; roles?: string[] } | null | undefined): boolean {
  return user?.role === AuthRole.Parent
    || user?.role === AuthRole.ParentAdmin
    || user?.activeRole === AuthRole.Parent
    || user?.activeRole === AuthRole.ParentAdmin
    || user?.roles?.includes(AuthRole.Parent) === true
    || user?.roles?.includes(AuthRole.ParentAdmin) === true;
}

const Index = () => {
  const navigate = useNavigate();
  const { ftueRequired, ftueCompletionStatus, profiles, currentProfile, profilesHydrated, profilesHydrationStatus } = usePlayerProfile();
  const { isAuthenticated, user } = useAuth();
  // FTUE-incomplete is cloud-first: if the cloud status is unreachable we cannot
  // safely decide routing, so we hold on a "try again later" state instead of
  // guessing (never the game shell, never a forced FTUE redirect).
  const ftueCloudUnavailable = isAuthenticated && ftueCompletionStatus === 'error';
  const missingProfileAfterHydration = profilesHydrated && profiles.length === 0 && !currentProfile;
  const shouldUseParentSetupFallback = isAuthenticated
    && (hasParentRole(user) || profilesHydrationStatus === 'error');
  const missingProfileRoute = shouldUseParentSetupFallback
    ? FtueRoute.ParentDashboard
    : FtueRoute.Ftue;

  // Check for one-time parent FTUE redirect flag - check IMMEDIATELY on every render
  const parentFtueRedirect = (() => {
    try {
      return browserStorage.getItem(FTUE_STORAGE_KEYS.parentRedirect);
    } catch {
      return null;
    }
  })();

  console.info('[Index] Component render', {
    ftueRequired,
    profilesCount: profiles.length,
    currentProfileId: currentProfile?.id ?? null,
    profilesHydrationStatus,
    isAuthenticated,
    userRole: user?.role ?? null,
    userActiveRole: user?.activeRole ?? null,
    userRoles: user?.roles ?? [],
    missingProfileAfterHydration,
    missingProfileRoute,
    shouldUseParentSetupFallback,
    localStorage_ftue_completed: browserStorage.getItem(FTUE_STORAGE_KEYS.completed),
    localStorage_parent_redirect: parentFtueRedirect,
  });

  // Parent one-time redirect (post-FTUE)
  useEffect(() => {
    if (parentFtueRedirect === 'true') {
      try {
        browserStorage.removeItem(FTUE_STORAGE_KEYS.parentRedirect);
      } catch { /* ignore */ }
      navigate(FtueRoute.ParentDashboard, { replace: true });
    }
  }, [parentFtueRedirect, navigate]);

  // FTUE gate: if required, leave `/` immediately.
  useEffect(() => {
    if (!profilesHydrated || !ftueRequired || ftueCloudUnavailable) return;
    console.info('[Index] Routing to FTUE because FTUE is required', {
      profilesHydrated,
      ftueRequired,
      isAuthenticated,
    });
    if (isAuthenticated && hasExistingAuthenticatedSession()) {
      clearExistingAuthenticatedSession();
    }
    navigate(FtueRoute.Ftue, { replace: true });
  }, [ftueRequired, ftueCloudUnavailable, isAuthenticated, navigate, profilesHydrated]);

  useEffect(() => {
    if (!missingProfileAfterHydration || ftueRequired) return;
    console.info('[Index] Routing empty-profile state', {
      route: missingProfileRoute,
      isAuthenticated,
      profilesHydrationStatus,
      shouldUseParentSetupFallback,
      hasParentRole: hasParentRole(user),
    });
    navigate(missingProfileRoute, { replace: true });
  }, [ftueRequired, missingProfileAfterHydration, missingProfileRoute, navigate]);

  // Show loading card when we know we will navigate away from `/`.
  if (parentFtueRedirect === 'true') {
    return (
      <HydrationLoadingCard
        title="Opening parent dashboard…"
        description="Taking you to the parent area."
        tip=""
      />
    );
  }

  // Cloud-first: FTUE status unreachable → hold and let the parent retry.
  // Never fall through to the game shell or force a redirect on a 503.
  if (ftueCloudUnavailable) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
        <div className="w-full max-w-md text-center">
          <h1 className="text-slate-900 font-semibold text-lg">We couldn’t reach the server</h1>
          <p className="text-slate-600 text-sm mt-2">
            Your setup is saved safely. Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // Any FTUE-required user is leaving `/`; never flash the generic game profile picker.
  if (profilesHydrated && ftueRequired) {
    return (
      <HydrationLoadingCard
        title="Preparing your first-time setup…"
        description="Just a moment while we get things ready."
        tip=""
      />
    );
  }

  if (missingProfileAfterHydration) {
    return (
      <HydrationLoadingCard
        title="Opening setup..."
        description="Taking you to the right place to add a child profile."
        tip=""
      />
    );
  }

  if (!profilesHydrated) {
    return <HydrationLoadingCard title="Loading your profiles…" description="Syncing this device and restoring your progress." />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <TeacherEntryGuard />
      <ThinkFeelGame />
    </div>
  );
};

export default Index;
