/**
 * Hanoi Personal Best Service
 *
 * Stores and retrieves personal best records for Tower of Hanoi.
 * Per ARCHITECT.md Section 10: localStorage as primary, Firestore as backup.
 *
 * Framework Alignment:
 * - MASTER_DESIGN_FRAMEWORK.md: "Compare Only to Past Self" (Commandment #6)
 * - Complete Age-Specific Design Rules: Growth over performance
 */

import { AnalyticsService } from '@/services/AnalyticsService';

// === Types ===

export interface HanoiPersonalBest {
  bestMoves: number;
  achievedAt: string; // ISO date
  planningTimeMs: number;
  tier: string;
}

export interface HanoiPersonalBests {
  [diskCount: number]: HanoiPersonalBest;
}

// === Constants ===

const STORAGE_KEY_PREFIX = 'hanoi_personal_bests_';

// === Helper Functions ===

const getStorageKey = (userId: string): string => {
  return `${STORAGE_KEY_PREFIX}${userId || 'anonymous'}`;
};

// === Public API ===

/**
 * Save a new personal best if it beats the existing record.
 * Returns true if this was a new personal best.
 */
export const saveHanoiPersonalBest = (
  userId: string,
  diskCount: number,
  moves: number,
  planningTimeMs: number,
  tier: string
): boolean => {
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

      // Log to analytics for parent dashboard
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
  } catch (error) {
    console.error('[HanoiPersonalBestService] Error saving personal best:', error);
    return false;
  }
};

/**
 * Get the personal best for a specific disk count.
 * Returns null if no record exists.
 */
export const getHanoiPersonalBest = (
  userId: string,
  diskCount: number
): HanoiPersonalBest | null => {
  const key = getStorageKey(userId);

  try {
    const existing: HanoiPersonalBests = JSON.parse(localStorage.getItem(key) || '{}');
    return existing[diskCount] || null;
  } catch (error) {
    console.error('[HanoiPersonalBestService] Error getting personal best:', error);
    return null;
  }
};

/**
 * Get all personal bests for a user.
 */
export const getAllHanoiPersonalBests = (userId: string): HanoiPersonalBests => {
  const key = getStorageKey(userId);

  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch (error) {
    console.error('[HanoiPersonalBestService] Error getting all personal bests:', error);
    return {};
  }
};

/**
 * Generate an improvement message comparing current performance to personal best.
 * Per ARCHITECT.md: "Information over Evaluation" - no "Great job!", just facts.
 */
export const getImprovementMessage = (
  currentMoves: number,
  personalBest: HanoiPersonalBest | null,
  optimalMoves: number
): string => {
  // First time playing this level
  if (!personalBest) {
    if (currentMoves === optimalMoves) {
      return "Perfect! You matched the optimal solution on your first try.";
    }
    return "First attempt recorded! This is now your personal record.";
  }

  const diff = currentMoves - personalBest.bestMoves;

  // New personal best
  if (diff < 0) {
    const improvement = Math.abs(diff);
    if (currentMoves === optimalMoves) {
      return `New personal best! Perfect ${optimalMoves} moves — ${improvement} fewer than before!`;
    }
    return `New personal best! ${improvement} fewer move${improvement > 1 ? 's' : ''} than your previous record.`;
  }

  // Matched personal best
  if (diff === 0) {
    if (currentMoves === optimalMoves) {
      return "Perfect again! You matched your best possible performance.";
    }
    return "You matched your personal best!";
  }

  // Did not beat personal best
  return `${diff} more move${diff > 1 ? 's' : ''} than your best (${personalBest.bestMoves}). Try planning a bit longer?`;
};

/**
 * Generate a planning time insight message.
 * Per ARCHITECT.md: Age-appropriate feedback about thinking patterns.
 */
export const getPlanningInsight = (
  planningTimeMs: number,
  ageGroup: string = '8-10'
): string => {
  const seconds = Math.round(planningTimeMs / 1000);

  // Ages 5-7: Simpler, encouraging messages
  if (ageGroup === '5-7' || ageGroup === '3-5') {
    if (seconds < 3) {
      return "You jumped right in!";
    }
    return `You thought for ${seconds} seconds before starting.`;
  }

  // Ages 8+: More analytical insight
  if (seconds < 5) {
    return `You started after ${seconds} seconds. Taking more time to plan often helps!`;
  }
  if (seconds < 15) {
    return `You planned for ${seconds} seconds before your first move — thoughtful approach!`;
  }
  if (seconds < 30) {
    return `${seconds} seconds of planning — you're developing a strategic mindset!`;
  }
  return `${seconds} seconds of careful planning. Great strategic thinking!`;
};
