/**
 * Think-Feel — Age-band gate.
 *
 * MODULE_BIBLE §4 — every module MUST export LEVEL_MIN_AGE and isLevelAllowed().
 *
 * Difficulty levels map to cognitive readiness bands:
 *   easy   → Piaget Pre-operational (3+)  — empathy/feeling identification
 *   medium → Concrete operational   (5+)  — simple consequence reasoning
 *   hard   → Concrete operational   (8+)  — multi-step scenario analysis
 *   expert → Formal operational    (11+)  — abstract ethical dilemmas
 */

import type { DifficultyLevel } from '@/data/contentTemplates';

export const LEVEL_MIN_AGE: Record<DifficultyLevel, number> = {
  easy:   3,
  medium: 5,
  hard:   8,
  expert: 11,
};

/**
 * Returns true when the given age meets the minimum for this difficulty.
 * Age is in years (integer or float — floor is applied).
 */
export function isLevelAllowed(level: DifficultyLevel, playerAge: number): boolean {
  return Math.floor(playerAge) >= LEVEL_MIN_AGE[level];
}

