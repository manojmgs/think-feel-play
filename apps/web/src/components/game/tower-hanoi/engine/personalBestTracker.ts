/**
 * Tower of Hanoi — Personal Best Tracker.
 *
 * Moved from: services/game/HanoiPersonalBestService.ts
 *
 * Per ARCHITECT.md Commandment #6: "Compare Only to Past Self"
 */
import type { HanoiPersonalBest, HanoiPersonalBests } from '../types/core';
import { AnalyticsService } from '@/services/AnalyticsService';

const STORAGE_KEY_PREFIX = 'hanoi_personal_bests_';

const getStorageKey = (userId: string): string =>
  `${STORAGE_KEY_PREFIX}${userId || 'anonymous'}`;

/**
 * Save a new personal best if it beats the existing record.
 * Returns true if this was a new personal best.
 */
export function saveHanoiPersonalBest(
  userId: string,
  diskCount: number,
  moves: number,
  planningTimeMs: number,
  tier: string,
): boolean {
  const key = getStorageKey(userId);
  try {
    const existing: HanoiPersonalBests = JSON.parse(localStorage.getItem(key) || '{}');
    const currentBest = existing[diskCount];
    const isNewBest = !currentBest || moves < currentBest.bestMoves;

    if (isNewBest) {
      existing[diskCount] = {
        bestMoves: moves,
        achievedAt: new Date().toISOString(),
        planningTimeMs,
        tier,
      };
      localStorage.setItem(key, JSON.stringify(existing));

      AnalyticsService.trackEvent('personal_best_achieved', {
        userId,
        details: {
          gameId: 'tower-hanoi',
          diskCount,
          moves,
          planningTimeMs,
          previousBest: currentBest?.bestMoves || null,
        },
      });
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/** Get personal best for a specific disk count. */
export function getHanoiPersonalBest(userId: string, diskCount: number): HanoiPersonalBest | null {
  const key = getStorageKey(userId);
  try {
    const existing: HanoiPersonalBests = JSON.parse(localStorage.getItem(key) || '{}');
    return existing[diskCount] || null;
  } catch {
    return null;
  }
}

/** Get all personal bests for a user. */
export function getAllHanoiPersonalBests(userId: string): HanoiPersonalBests {
  const key = getStorageKey(userId);
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}

/**
 * Generate improvement message — informative, not evaluative.
 * Per ARCHITECT.md: "Information over Evaluation"
 */
export function getImprovementMessage(
  currentMoves: number,
  personalBest: HanoiPersonalBest | null,
  optimalMoves: number,
): string {
  if (!personalBest) {
    return currentMoves === optimalMoves
      ? 'Perfect! You matched the optimal solution on your first try.'
      : 'First attempt recorded! This is now your personal record.';
  }

  const diff = currentMoves - personalBest.bestMoves;

  if (diff < 0) {
    const improvement = Math.abs(diff);
    return currentMoves === optimalMoves
      ? `New personal best! Perfect ${optimalMoves} moves — ${improvement} fewer than before!`
      : `New personal best! ${improvement} fewer move${improvement > 1 ? 's' : ''} than your previous record.`;
  }

  if (diff === 0) {
    return currentMoves === optimalMoves
      ? 'Perfect again! You matched your best possible performance.'
      : 'You matched your personal best!';
  }

  return `${diff} more move${diff > 1 ? 's' : ''} than your best (${personalBest.bestMoves}). Try planning a bit longer?`;
}

/**
 * Generate planning time insight — age-appropriate.
 * Per ARCHITECT.md §8: Age-Specific Design Rules.
 */
export function getPlanningInsight(planningTimeMs: number, ageGroup = '8-10'): string {
  const seconds = Math.round(planningTimeMs / 1000);

  if (ageGroup === '6-7' || ageGroup === '3-5') {
    return seconds < 3
      ? 'You jumped right in!'
      : `You thought for ${seconds} seconds before starting.`;
  }

  if (seconds < 5) return `You started after ${seconds} seconds. Taking more time to plan often helps!`;
  if (seconds < 15) return `You planned for ${seconds} seconds before your first move — thoughtful approach!`;
  if (seconds < 30) return `${seconds} seconds of planning — you're developing a strategic mindset!`;
  return `${seconds} seconds of careful planning. Great strategic thinking!`;
}

