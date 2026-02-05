import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import ThinkFeelGame from '@/components/game/ThinkFeelGame';
import TeacherEntryGuard from '@/components/auth/TeacherEntryGuard';
import { FTUEFlow, isFTUECompleted, resetFTUE, type FTUEState } from '@/components/ftue';
import { GameLoadingScreen } from '@/components/game/GameLoadingScreen';
import { useAuth } from '@/contexts/useAuth';
import { auth, db } from '@/config/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

// Demo session timeout: 30 minutes
const DEMO_SESSION_TIMEOUT_MS = 30 * 60 * 1000;

/**
 * Check if demo session is expired (30 min timeout or page refresh)
 * Returns true if demo should be cleared
 */
function isDemoSessionExpiredOrRefresh(): { expired: boolean; metadata: Record<string, unknown> | null } {
  try {
    const raw = localStorage.getItem('pequemente_demo_metadata');
    if (!raw) return { expired: false, metadata: null };

    const meta = JSON.parse(raw) as { isDemo?: boolean; createdAt?: string; demoEmail?: string };
    if (!meta?.isDemo) return { expired: false, metadata: null };

    // Check if session is older than 30 minutes
    if (meta.createdAt) {
      const createdAt = new Date(meta.createdAt).getTime();
      const now = Date.now();
      if (now - createdAt > DEMO_SESSION_TIMEOUT_MS) {
        return { expired: true, metadata: meta };
      }
    }

    // Check if this is a page refresh (sessionStorage flag)
    const sessionStarted = sessionStorage.getItem('pequemente_demo_session_active');
    if (!sessionStarted) {
      // This is a new browser session (refresh or new tab) - expire demo
      return { expired: true, metadata: meta };
    }

    return { expired: false, metadata: meta };
  } catch {
    return { expired: false, metadata: null };
  }
}

/**
 * Synchronous cleanup of demo data from localStorage
 * Called BEFORE React renders to prevent stale demo profiles from appearing
 */
function syncClearDemoLocalData(): void {
  console.log('[Index] Sync clearing demo local data...');

  try {
    // Clear demo metadata
    localStorage.removeItem('pequemente_demo_metadata');
    localStorage.removeItem('pequemente_demo_verified');
    localStorage.removeItem('pequemente_demo_policy_accepted');

    // Clear demo profiles from thinkfeel_profiles
    const profilesRaw = localStorage.getItem('thinkfeel_profiles');
    if (profilesRaw) {
      try {
        const profiles = JSON.parse(profilesRaw) as Array<{ id?: string }>;
        const filtered = profiles.filter(p => !p.id?.startsWith('demo_'));
        if (filtered.length !== profiles.length) {
          localStorage.setItem('thinkfeel_profiles', JSON.stringify(filtered));
          console.log('[Index] Removed', profiles.length - filtered.length, 'demo profiles from localStorage');
        }
      } catch {
        // If parse fails, leave profiles alone
      }
    }

    // Reset FTUE so user sees onboarding again
    resetFTUE();
  } catch (e) {
    console.warn('[Index] syncClearDemoLocalData failed:', e);
  }

  // Clear sessionStorage
  try {
    sessionStorage.removeItem('pequemente_demo_session_active');
  } catch {
    // ignore
  }
}

/**
 * Log demo session end to Firestore (for marketing tracking)
 */
async function logDemoSessionEnd(metadata: Record<string, unknown>) {
  try {
    const demoEmail = metadata.demoEmail as string;
    const originalEmail = metadata.email as string;

    if (demoEmail) {
      const logRef = doc(db, 'demo_logs', `session_${Date.now()}`);
      await setDoc(logRef, {
        demoEmail,
        originalEmail: originalEmail || null,
        role: metadata.role || 'unknown',
        action: 'session_expired',
        createdAt: metadata.createdAt || null,
        expiredAt: serverTimestamp(),
      });
      console.log('[Index] Demo session end logged to Firestore');
    }
  } catch (e) {
    console.warn('[Index] Failed to log demo session end', e);
  }
}

// ============================================================
// CRITICAL: Run demo cleanup SYNCHRONOUSLY before React renders
// This prevents stale demo profiles from ever appearing in UI
// ============================================================
const { expired: demoExpiredOnLoad, metadata: demoMetadataOnLoad } = isDemoSessionExpiredOrRefresh();
if (demoExpiredOnLoad && demoMetadataOnLoad) {
  console.log('[Index] Demo session expired on page load - clearing synchronously');
  syncClearDemoLocalData();

  // Fire-and-forget: log to Firestore and sign out Firebase (async, non-blocking)
  void (async () => {
    await logDemoSessionEnd(demoMetadataOnLoad);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('[Index] Firebase sign out failed:', e);
    }
  })();
}

const Index = () => {
  const navigate = useNavigate();
  const { user, isLoading, signUpWithEmail, firebaseUser } = useAuth();
  const [showFTUE, setShowFTUE] = useState(false);
  const [ftueChecked, setFtueChecked] = useState(false);

  // Always show loading screen on every page load/refresh for game feel
  const [showLoadingScreen, setShowLoadingScreen] = useState(true);

  // On mount: Mark demo session as active (if not expired)
  useEffect(() => {
    const { expired, metadata } = isDemoSessionExpiredOrRefresh();

    // If demo is active (not expired), mark session as active for refresh detection
    if (!expired && metadata) {
      try {
        sessionStorage.setItem('pequemente_demo_session_active', 'true');
      } catch {
        // ignore
      }
    }
  }, []);

  // Check if FTUE should be shown
  useEffect(() => {
    if (isLoading) return;

    // If user is authenticated (logged in), skip FTUE
    if (user.role !== 'anonymous') {
      setFtueChecked(true);
      return;
    }

    // Check if FTUE was already completed
    const ftueWasCompleted = isFTUECompleted();
    if (!ftueWasCompleted) {
      setShowFTUE(true);
    }
    setFtueChecked(true);
  }, [isLoading, user.role]);

  // Handle loading screen completion
  const handleLoadingComplete = useCallback(() => {
    setShowLoadingScreen(false);
  }, []);

  // Handle FTUE completion
  const handleFTUEComplete = async (state: FTUEState) => {
    setShowFTUE(false);

    // For KIDS: Create local profile from FTUE data so ThinkFeelGame can use it
    if (state.role === 'kid' && state.avatar) {
      try {
        // Storage keys used by playerRepository
        const PROFILES_KEY = 'thinkfeel_profiles';
        const DEVICE_KEY = 'thinkfeel_device_id';

        // Get or create device ID
        let deviceId = localStorage.getItem(DEVICE_KEY);
        if (!deviceId) {
          deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          localStorage.setItem(DEVICE_KEY, deviceId);
        }

        // Create the profile in the format playerRepository expects
        const profileId = `ftue_${Date.now()}`;
        const newProfile = {
          id: profileId,
          name: state.avatar.name || 'Player',
          avatar: state.avatar.emoji || '🧒',
          createdAt: new Date().toISOString(),
          deviceId: deviceId,
          age: state.age || 6,
          synced: false,
        };

        // Get existing profiles and add the new one
        const existingProfilesStr = localStorage.getItem(PROFILES_KEY);
        const existingProfiles = existingProfilesStr ? JSON.parse(existingProfilesStr) : [];
        existingProfiles.push(newProfile);
        localStorage.setItem(PROFILES_KEY, JSON.stringify(existingProfiles));

        console.log('[Index] Created kid profile from FTUE:', newProfile.name);

        // Mark FTUE as completed BEFORE updating state to prevent re-entry
        localStorage.setItem('ftue_completed', 'true');

        // Trigger state update to re-render with the new profile
        // This avoids window.location.reload() which causes infinite loops
        setFtueChecked(true);
        return;
      } catch (e) {
        console.warn('Failed to create kid profile from FTUE:', e);
      }
    }

    // Strict mode: only persist to backend when we have a real Firebase-authenticated user.
    try {
      if (user.role === 'anonymous') {
        const emailToUse = (state.role === 'teacher' ? state.teacherEmail : state.parentEmail) || null;
        const displayName = state.avatar?.name || (state.role === 'teacher' ? 'Teacher' : 'Parent');

        // If we have an email from FTUE, create a real Firebase account.
        if (emailToUse && signUpWithEmail) {
          // Generate a strong temporary password; store locally so user can change later
          const tempPassword = `Pm!${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
          await signUpWithEmail(emailToUse, tempPassword, displayName);
        }

        // Only call backend if we can obtain a real ID token.
        const currentUser = auth.currentUser;
        const token: string | null = currentUser
          ? await currentUser.getIdToken()
          : (firebaseUser ? await firebaseUser.getIdToken() : null);

        if (token) {
          const authHeaders = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
          await fetch('/api/v1/users/me', { method: 'PUT', headers: authHeaders, body: JSON.stringify({ display_name: displayName, email: emailToUse }) });

          if (state.role === 'parent') {
            const childName = state.avatar?.name || 'Child';
            const age = state.age || 6;
            await fetch('/api/v1/profiles', { method: 'POST', headers: authHeaders, body: JSON.stringify({ name: childName, age }) });
          }
        }
      }
    } catch (e) {
      console.warn('Failed to persist FTUE to backend (strict mode):', e);
    }

    // Route based on role selected during FTUE
    if (state.role === 'teacher') {
      navigate('/teacher', { replace: true });
    } else if (state.role === 'parent') {
      navigate('/parent', { replace: true });
    }
    // Kids continue to the game (default)
  };

  // Show animated loading screen first
  if (showLoadingScreen) {
    return (
      <AnimatePresence mode="wait">
        <GameLoadingScreen onComplete={handleLoadingComplete} />
      </AnimatePresence>
    );
  }

  // Show loading while checking auth/FTUE state after loading screen
  if (!ftueChecked || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-100 via-cyan-50 to-teal-100">
        <div className="text-center">
          <div className="text-6xl animate-bounce mb-4">🧠</div>
          <p className="text-lg text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show FTUE for first-time users
  if (showFTUE) {
    return <FTUEFlow onComplete={handleFTUEComplete} />;
  }

  return (
    <>
      {/* Redirect teacher/parent accounts to their respective dashboards */}
      <TeacherEntryGuard />

      <Helmet>
        <title>pequeMente - Little Mind, Big Potential</title>
        <meta
          name="description" 
          content="pequeMente (Little Mind): A fun educational platform where little minds grow big! Enhance emotional intelligence and critical thinking in children ages 3-17."
        />
        <meta name="keywords" content="pequemente, little mind, kids game, educational, emotional intelligence, critical thinking, multiplayer, child development" />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "pequeMente",
              "applicationCategory": "EducationalGame",
              "operatingSystem": "Web",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "description": "A fun educational platform where little minds grow big! Enhance emotional intelligence and critical thinking.",
              "author": {
                "@type": "Organization",
                "name": "pequeMente",
                "url": "https://pequemente.com",
                "logo": "https://pequemente.com/favicon.ico"
              }
            }
          `}
        </script>
      </Helmet>
      
      <main className="min-h-screen">
        <ThinkFeelGame />
      </main>
    </>
  );
};

export default Index;
