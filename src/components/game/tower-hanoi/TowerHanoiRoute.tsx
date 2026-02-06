import { useCallback, useEffect, useState } from 'react';
import { AnalyticsService } from '@/services/AnalyticsService';
import { useAuth } from '@/contexts/useAuth';
import { UnifiedSessionService, createHanoiSession, getCurrentProfileId } from '@/services/game/UnifiedSessionService';
import HanoiStartScreen, { HanoiStartOptions } from './HanoiStartScreen';
import HanoiGame, { HanoiGameResult } from './HanoiGame';
import HanoiWinScreen from './HanoiWinScreen';
import { PuzzleCompletionReflection, type PuzzleReflectionResponse } from '@/components/game/PuzzleCompletionReflection';
import { useNavigate } from 'react-router-dom';

interface TowerHanoiRouteProps {
  onBackToModes: () => void;
}

/**
 * Self-contained router for Tower of Hanoi.
 * Keeps ThinkFeelGame.tsx changes minimal and safe.
 */
const TowerHanoiRoute = ({ onBackToModes }: TowerHanoiRouteProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // IMPORTANT: profileId must refer to the current child profile, not auth userId.
  const profileId = getCurrentProfileId();
  const analyticsDisplayName = user?.displayName || user?.emailOrPhone || profileId;

  // Guard: enforce canonical profileId before starting game
  useEffect(() => {
    if (!profileId || profileId === 'default-profile' || profileId === 'guest' || profileId === 'undefined' || profileId === 'null') {
      console.warn('[TowerHanoiRoute] No valid profileId found, redirecting to FTUE/profile selection');
      navigate('/'); // or FTUE/profile selection route
    }
  }, [profileId, navigate]);

  const [phase, setPhase] = useState<'start' | 'playing' | 'win' | 'reflection'>('start');
  const [options, setOptions] = useState<HanoiStartOptions | null>(null);
  const [result, setResult] = useState<HanoiGameResult | null>(null);

  const [pendingReflection, setPendingReflection] = useState(false);

  const handleStart = useCallback(
    (opts: HanoiStartOptions) => {
      setOptions(opts);
      setResult(null);
      setPhase('playing');
      AnalyticsService.trackEvent('HANOI_START', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        displayName: analyticsDisplayName,
        details: opts,
      });
    },
    [user, analyticsDisplayName]
  );

  const handleWin = useCallback(
    (res: HanoiGameResult) => {
      setResult(res);
      setPhase('win');

      // Track analytics
      AnalyticsService.trackEvent('HANOI_WIN', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        displayName: analyticsDisplayName,
        details: res,
      });

      // Save session to unified storage for parent dashboard
      try {
        console.log('[TowerHanoiRoute] Saving session with profileId:', profileId);

        const sessionInput = createHanoiSession(profileId, {
          disks: res.disks,
          moves: res.moves,
          optimal: res.optimal,
          timeMs: res.timeMs,
          tier: res.tier,
        });

        UnifiedSessionService.saveSession(sessionInput);
        console.log('[TowerHanoiRoute] Session saved for parent dashboard');
      } catch (err) {
        console.warn('[TowerHanoiRoute] Failed to save session:', err);
      }

      // Auto reflection after win (Duolingo-like: help after success, not during celebration)
      setPendingReflection(true);
    },
    [profileId, user, analyticsDisplayName]
  );

  useEffect(() => {
    if (phase !== 'win') return;
    if (!pendingReflection) return;

    const t = window.setTimeout(() => {
      setPhase('reflection');
      setPendingReflection(false);
    }, 800);

    return () => window.clearTimeout(t);
  }, [pendingReflection, phase]);

  const handleReflectionContinue = useCallback(
    (resp: PuzzleReflectionResponse) => {
      AnalyticsService.trackEvent('HANOI_REFLECTION_COMPLETED', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        displayName: analyticsDisplayName,
        details: {
          profileId,
          disks: result?.disks,
          moves: result?.moves,
          optimal: result?.optimal,
          skillsAwarded: resp.skillsAwarded,
          celebrationLevel: resp.celebrationLevel,
          totalPoints: resp.totalPoints,
        },
      });

      // Return to start screen (next challenge) after reflection
      setPhase('start');
    },
    [profileId, result, user?.id, analyticsDisplayName]
  );

  // Get player age from profile or default to 8
  const getPlayerAge = (): number => {
    try {
      const profilesRaw = localStorage.getItem('thinkfeel_profiles');
      if (profilesRaw) {
        const profiles = JSON.parse(profilesRaw);
        const current = profiles.find((p: { id: string }) => p.id === profileId);
        return current?.age || 8;
      }
    } catch {
      // ignore
    }
    return 8;
  };

  if (phase === 'start') {
    return <HanoiStartScreen onBack={onBackToModes} onStart={handleStart} />;
  }

  if (phase === 'playing' && options) {
    return <HanoiGame options={options} onBack={() => setPhase('start')} onWin={handleWin} />;
  }

  if (phase === 'reflection' && result) {
    const playerAge = getPlayerAge();
    const efficiency = Math.max(0, Math.min(100, Math.round((result.optimal / result.moves) * 100)));

    // Map tier to difficulty: baby/little → easy, clever → medium, master → hard
    const getDifficulty = (tier: string): 'easy' | 'medium' | 'hard' => {
      if (tier === 'baby' || tier === 'little') return 'easy';
      if (tier === 'clever') return 'medium';
      return 'hard';
    };

    return (
      <PuzzleCompletionReflection
        result={{
          gameType: 'tower-hanoi',
          completed: true,
          score: efficiency,
          timeSeconds: Math.round(result.timeMs / 1000),
          difficulty: getDifficulty(result.tier),
          moves: result.moves,
          optimalMoves: result.optimal,
        }}
        playerName={user?.displayName || 'Friend'}
        playerAge={playerAge}
        profileId={profileId}
        onComplete={handleReflectionContinue}
        onSkip={() => setPhase('start')}
      />
    );
  }

  if (phase === 'win' && options && result) {
    return (
      <HanoiWinScreen
        result={result}
        onReplay={() => setPhase('playing')}
        onNext={() => setPhase('start')}
        onBackToGames={onBackToModes}
      />
    );
  }

  // Fallback safety
  return <HanoiStartScreen onBack={onBackToModes} onStart={handleStart} />;
};

export default TowerHanoiRoute;

