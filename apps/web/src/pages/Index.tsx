import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ThinkFeelGame from '@/components/game/ThinkFeelGame';
import TeacherEntryGuard from '@/components/auth/TeacherEntryGuard';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { useAuth } from '@/contexts/useAuth';
import { HydrationLoadingCard } from '@/components/ui/HydrationLoadingCard';
import { FTUE_STORAGE_KEYS, FtueRoute } from '@/components/ftue/ftue.constants';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { hasExistingAuthenticatedSession } from '@/services/auth/authNavigation';

const Index = () => {
  const navigate = useNavigate();
  const { ftueRequired, profiles, currentProfile, profilesHydrated } = usePlayerProfile();
  const { isAuthenticated } = useAuth();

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
  // Exception: returning authenticated users stay at `/` while DB profiles hydrate
  // (their parent dashboard is PIN-gated — `/` is the correct landing).
  useEffect(() => {
    if (!profilesHydrated || !ftueRequired) return;
    if (isAuthenticated && hasExistingAuthenticatedSession()) return;
    navigate(FtueRoute.Ftue, { replace: true });
  }, [ftueRequired, isAuthenticated, navigate, profilesHydrated]);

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

  // Anonymous user waiting for FTUE redirect
  if (profilesHydrated && ftueRequired && !isAuthenticated) {
    return (
      <HydrationLoadingCard
        title="Preparing your first-time setup…"
        description="Just a moment while we get things ready."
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
