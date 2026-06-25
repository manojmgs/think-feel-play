/**
 * Santa's Delivery — Level age gating.
 *
 * MODULE_BIBLE.md §4.2: every module must expose `LEVEL_MIN_AGE` map +
 * `isLevelAllowed(levelId, age)` and ship boundary tests
 * (TEST_BIBLE Rule 1, age 4 boundary etc.).
 *
 * Source-of-truth for age→level access. Derived from each level's
 * authored `ageGroup` band; stored explicitly here so a single change
 * surface owns the gate.
 */

import type { SantaAgeGroup } from '../types/core';
import { ALL_LEVELS } from './levels';

const BAND_MIN_AGE: Readonly<Record<SantaAgeGroup, number>> = {
  '3-5': 3,
  '6-7': 5,
  '8-10': 8,
  '11-13': 11,
  '14-18': 14,
};

/**
 * Map of levelId → minimum allowed age (in years).
 * Generated once at module load from `ALL_LEVELS`.
 */
export const LEVEL_MIN_AGE: Readonly<Record<string, number>> =
  Object.freeze(
    ALL_LEVELS.reduce<Record<string, number>>((acc, level) => {
      acc[level.id] = BAND_MIN_AGE[level.ageGroup];
      return acc;
    }, {}),
  );

/**
 * @returns `true` iff the player's age meets the level's minimum.
 *          Unknown levelId → `false` (fail-closed).
 * @complexity O(1)
 */
export const isLevelAllowed = (levelId: string, age: number): boolean => {
  const min = LEVEL_MIN_AGE[levelId];
  if (typeof min !== 'number') return false;
  return age >= min;
};

