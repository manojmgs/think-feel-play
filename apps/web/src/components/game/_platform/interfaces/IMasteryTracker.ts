import type { MasteryRecord } from '../types/mastery';

/**
 * Strategy: Mastery Tracker
 *
 * Each module tracks per-skill mastery differently (window-based, streak-based, etc.)
 * but the platform reads the common MasteryRecord shape for dashboards.
 *
 * Generic parameters let each module define its own Mastery map and Attempt shape.
 */
export interface IMasteryTracker<TMastery = unknown, TAttempt = unknown> {
  /** Pure function — returns updated mastery map after an attempt. */
  update(mastery: TMastery, attempt: TAttempt): TMastery;

  /** Get accuracy for a specific skill tag. Returns 0 if not tracked. */
  getAccuracy(mastery: TMastery, skillTag: string): number;

  /** Check if a skill tag is mastered. */
  isMastered(mastery: TMastery, skillTag: string): boolean;
}

