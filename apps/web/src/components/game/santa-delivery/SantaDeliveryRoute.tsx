/**
 * Santa's Delivery - Main Route Component
 *
 * Self-contained router for Santa's Delivery game.
 * Similar pattern to TowerHanoiRoute.tsx
 *
 * Framework Alignment:
 * - ARCHITECT.md: Consistent component patterns
 * - Tracks analytics events
 */

import { useCallback, useState } from 'react';
import { AnalyticsService } from '@/services/AnalyticsService';
import { useAuth } from '@/contexts/useAuth';
import { UnifiedSessionService, getCurrentProfileId } from '@/services/game/UnifiedSessionService';
import { SantaStartScreen } from './SantaStartScreen';
import { SantaGame } from './SantaGame';
import { SantaWinScreen } from './SantaWinScreen';
import { getNextLevel } from './levels';
import type { SantaStartOptions, SantaGameResult } from './types';

interface SantaDeliveryRouteProps {
  onBackToModes: () => void;
}

/**
 * Self-contained router for Santa's Delivery.
 * Manages game flow: start → playing → win → next level
 */
export function SantaDeliveryRoute({ onBackToModes }: SantaDeliveryRouteProps) {
  const { user } = useAuth();

  const [phase, setPhase] = useState<'start' | 'playing' | 'win'>('start');
  const [options, setOptions] = useState<SantaStartOptions | null>(null);
  const [result, setResult] = useState<SantaGameResult | null>(null);

  // Track attempts per level (persisted) so we can gate coaching after 3 tries
  const [attemptsForCurrentLevel, setAttemptsForCurrentLevel] = useState<number>(1);

  const getAttemptsStorageKey = useCallback((levelId: string) => {
    const profileId = getCurrentProfileId(user?.id);
    return `santa_attempts_${profileId || 'anon'}_${levelId}`;
  }, [user?.id]);

  const incrementAttempts = useCallback((levelId: string) => {
    if (typeof window === 'undefined') return 1;

    const key = getAttemptsStorageKey(levelId);
    const prev = parseInt(localStorage.getItem(key) || '0', 10);
    const next = Number.isFinite(prev) ? prev + 1 : 1;
    localStorage.setItem(key, next.toString());
    return next;
  }, [getAttemptsStorageKey]);

  // Handle game start
  const handleStart = useCallback(
    (opts: SantaStartOptions) => {
      setOptions(opts);
      setResult(null);

      const nextAttempts = incrementAttempts(opts.levelId);
      setAttemptsForCurrentLevel(nextAttempts);

      setPhase('playing');

      AnalyticsService.trackEvent('santa_level_start', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        details: {
          levelId: opts.levelId,
          tier: opts.tier,
          ageGroup: opts.ageGroup,
          attempts: nextAttempts,
        },
      });
    },
    [user, incrementAttempts]
  );

  // Handle game completion
  const handleWin = useCallback(
    (res: SantaGameResult) => {
      // Attach attempts to result so win screen can gate coaching/strategy reveals
      const resWithAttempts: SantaGameResult = {
        ...res,
        attempts: attemptsForCurrentLevel,
      };

      setResult(resWithAttempts);
      setPhase('win');

      AnalyticsService.trackEvent('santa_delivery_complete', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        details: {
          levelId: res.levelId,
          completed: res.completed,
          efficiency: res.overallEfficiency,
          planningTimeMs: res.planningTimeMs,
          pathsConsidered: res.pathsConsidered,
          timeUsed: res.timeUsed,
          costUsed: res.costUsed,
          attempts: attemptsForCurrentLevel,
        },
      });

      // Save to unified session storage for parent dashboard
      try {
        const profileId = getCurrentProfileId(user?.id);
        console.log('[SantaDelivery] Saving session with profileId:', profileId);

        UnifiedSessionService.saveSession({
          profileId: profileId,
          gameId: 'santa-delivery',
          gameName: 'Santa Delivery',
          gameCategory: 'logic',
          startedAt: new Date(Date.now() - (res.timeUsed || 0) * 1000).toISOString(),
          completedAt: new Date().toISOString(),
          durationSeconds: res.timeUsed || 0,
          score: res.overallEfficiency,
          scoreType: 'percentage',
          skillsPracticed: ['strategic-thinking', 'problem-solving'],
          difficulty: res.levelId.includes('1') ? 'easy' : res.levelId.includes('2') ? 'medium' : 'hard',
          level: res.levelId,
          metadata: {
            pathsConsidered: res.pathsConsidered,
            planningTimeMs: res.planningTimeMs,
            attempts: attemptsForCurrentLevel,
          },
        });
        console.log('[SantaDelivery] Session saved for parent dashboard');
      } catch (err) {
        console.warn('[SantaDelivery] Failed to save session:', err);
      }
    },
    [user, attemptsForCurrentLevel]
  );

  // Handle replay
  const handleReplay = useCallback(() => {
    setPhase('playing');
    setResult(null);
  }, []);

  // Handle next level
  const handleNext = useCallback(() => {
    if (options && result) {
      const nextLevel = getNextLevel(result.levelId);

      if (nextLevel) {
        setOptions({
          levelId: nextLevel.id,
          tier: nextLevel.tier,
          ageGroup: nextLevel.ageGroup,
        });
        setResult(null);
        setPhase('playing');
      } else {
        // No more levels in this tier, go back to start
        setPhase('start');
      }
    }
  }, [options, result]);

  // Render based on phase
  if (phase === 'start') {
    return <SantaStartScreen onBack={onBackToModes} onStart={handleStart} />;
  }

  if (phase === 'playing' && options) {
    return (
      <SantaGame
        options={options}
        attempts={attemptsForCurrentLevel}
        onBack={() => setPhase('start')}
        onWin={handleWin}
      />
    );
  }

  if (phase === 'win' && result) {
    return (
      <SantaWinScreen
        result={result}
        onReplay={handleReplay}
        onNext={handleNext}
        onBackToGames={onBackToModes}
      />
    );
  }

  // Fallback safety
  return <SantaStartScreen onBack={onBackToModes} onStart={handleStart} />;
}

export default SantaDeliveryRoute;
