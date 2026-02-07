import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ThinkFeelGame from '@/components/game/ThinkFeelGame';
import TeacherEntryGuard from '@/components/auth/TeacherEntryGuard';
import { useAuth } from '@/contexts/useAuth';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { FTUEFlow } from '@/components/ftue';

const Index = () => {
  const navigate = useNavigate();
  const { markUserAsParent } = useAuth();
  const { ftueRequired, createProfile, profiles } = usePlayerProfile();

  // Check for one-time parent FTUE redirect flag - check IMMEDIATELY on every render
  const parentFtueRedirect = (() => {
    try {
      return localStorage.getItem('pequemente_parent_ftue_redirect');
    } catch {
      return null;
    }
  })();

  // Debug: Log component render state
  console.info('[Index] Component render', {
    ftueRequired,
    profilesCount: profiles.length,
    localStorage_ftue_completed: localStorage.getItem('pequemente_ftue_completed'),
    localStorage_parent_redirect: parentFtueRedirect,
  });

  // If redirect flag is set, redirect immediately
  useEffect(() => {
    console.info('[Index] useEffect running - checking redirect flag:', parentFtueRedirect);
    if (parentFtueRedirect === 'true') {
      // Clear the flag immediately so it only happens once
      try {
        localStorage.removeItem('pequemente_parent_ftue_redirect');
        console.info('[Index] Parent FTUE redirect flag cleared, navigating to /parent');
      } catch (e) {
        console.error('[Index] Error clearing redirect flag:', e);
      }
      navigate('/parent', { replace: true });
    }
  }, [parentFtueRedirect, navigate]);

  // FTUE: Render FTUEFlow directly if required
  if (ftueRequired) {
    return (
      <div className="min-h-screen bg-slate-50">
        <FTUEFlow
          onComplete={async (ftueState) => {
            console.info('[Index] FTUEFlow onComplete called', {
              role: ftueState.role,
              currentStep: ftueState.currentStep,
              tutorialCompleted: ftueState.tutorialCompleted,
              parentEmail: ftueState.parentEmail,
            });

            // If parent FTUE, mark user as parent in AuthContext with email
            if (ftueState.role === 'parent') {
              console.info('[Index] FTUE parent complete, email:', ftueState.parentEmail);
              await markUserAsParent(ftueState.parentEmail || undefined);
              console.info('[Index] markUserAsParent completed, now navigating to /');
              // Navigation to /parent will be handled by useEffect checking the redirect flag
              navigate('/', { replace: true });
              return;
            }

            // Only create profile for kids if avatar was selected (not skipped)
            if (ftueState.role === 'kid' && ftueState.avatar && profiles.length === 0) {
              console.info('[Index] Creating kid profile');
              const name = ftueState.avatar?.name || 'Child';
              const avatar = ftueState.avatar?.emoji || '🧒';
              const age = ftueState.age || 6;
              await createProfile(name, avatar, age);
            }

            console.info('[Index] Navigating to /');
            navigate('/', { replace: true });
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Ensure admins are redirected to their dashboards */}
      <TeacherEntryGuard />
      {/* Main game shell (for players) */}
      <ThinkFeelGame />
    </div>
  );
};

export default Index;
