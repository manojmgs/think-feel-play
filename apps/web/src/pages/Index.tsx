import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ThinkFeelGame from '@/components/game/ThinkFeelGame';
import TeacherEntryGuard from '@/components/auth/TeacherEntryGuard';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { HydrationLoadingCard } from '@/components/ui/HydrationLoadingCard';
import { FTUE_STORAGE_KEYS, FtueRoute } from '@/components/ftue/ftue.constants';

const Index = () => {
  const navigate = useNavigate();
  const { ftueRequired, profiles, currentProfile, profilesHydrated } = usePlayerProfile();

  // Check for one-time parent FTUE redirect flag - check IMMEDIATELY on every render
  const parentFtueRedirect = (() => {
    try {
      return localStorage.getItem(FTUE_STORAGE_KEYS.parentRedirect);
    } catch {
      return null;
    }
  })();

  console.info('[Index] Component render', {
    ftueRequired,
    profilesCount: profiles.length,
    currentProfileId: currentProfile?.id ?? null,
    localStorage_ftue_completed: localStorage.getItem(FTUE_STORAGE_KEYS.completed),
    localStorage_parent_redirect: parentFtueRedirect,
  });

  // Parent one-time redirect (post-FTUE)
  useEffect(() => {
    if (parentFtueRedirect === 'true') {
      try {
        localStorage.removeItem(FTUE_STORAGE_KEYS.parentRedirect);
      } catch {
        // ignore
      }
      navigate(FtueRoute.ParentDashboard, { replace: true });
    }
  }, [parentFtueRedirect, navigate]);

  // Single FTUE gate: if required, leave `/` immediately.
  // `ftueRequired` is already hydration-gated in `usePlayerProfile`.
  useEffect(() => {
    if (profilesHydrated && ftueRequired) {
      navigate(FtueRoute.Ftue, { replace: true });
    }
  }, [profilesHydrated, ftueRequired, navigate]);

  // Never mount the game shell when we know we'll navigate away.
  if (parentFtueRedirect === 'true' || (profilesHydrated && ftueRequired)) {
    return (
      <HydrationLoadingCard
        title={parentFtueRedirect === 'true' ? 'Opening parent dashboard…' : 'Preparing your first-time setup…'}
        description={parentFtueRedirect === 'true'
          ? 'Taking you to the parent area.'
          : 'Just a moment while we get things ready.'}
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
