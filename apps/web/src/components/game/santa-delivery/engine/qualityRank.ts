/**
 * Santa's Delivery — qualityRank derivation.
 *
 * MODULE_BIBLE.md §7 mandates every assessed outcome emits
 * `qualityRank: 0|1|2|3` (NEVER `isCorrect: boolean`).
 *
 *   0 → not-yet (incomplete delivery, or way under-budget on attempts)
 *   1 → developing (completed but well below optimal)
 *   2 → strong (completed and near-optimal)
 *   3 → mastery (optimal or with strategic bonuses)
 *
 * NOTE: This is the *child-facing* signal. We never show the number;
 * we use it to drive identity-language feedback ("You ARE a careful
 * thinker") and to gate the reflection-gate trigger.
 */

export type QualityRank = 0 | 1 | 2 | 3;

const MASTERY_THRESHOLD = 95;
const STRONG_THRESHOLD = 75;
const DEVELOPING_THRESHOLD = 40;

export interface QualityRankInput {
  readonly completed: boolean;
  readonly overallEfficiency: number;
}

/**
 * Derive qualityRank from an authored result.
 *
 * @complexity O(1)
 */
export const deriveQualityRank = (input: QualityRankInput): QualityRank => {
  if (!input.completed) return 0;
  if (input.overallEfficiency >= MASTERY_THRESHOLD) return 3;
  if (input.overallEfficiency >= STRONG_THRESHOLD) return 2;
  if (input.overallEfficiency >= DEVELOPING_THRESHOLD) return 1;
  return 0;
};

/**
 * Reflection-gate trigger per REFLECTION_GATE_SPECIFICATION_V1.1:
 * fire after 2-3 consecutive sub-optimal completions (rank ≤ 1).
 *
 * @param recentRanks last-N qualityRanks, newest LAST.
 * @param window     how many consecutive low ranks count as a trigger.
 */
export const shouldTriggerReflectionGate = (
  recentRanks: readonly QualityRank[],
  window = 2,
): boolean => {
  if (recentRanks.length < window) return false;
  const tail = recentRanks.slice(-window);
  return tail.every((r) => r <= 1);
};

