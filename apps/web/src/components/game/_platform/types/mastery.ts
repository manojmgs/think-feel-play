/**
 * Shared mastery-level type used across modules.
 */
export type MasteryLevel = 'struggling' | 'learning' | 'proficient' | 'mastered';

/**
 * Generic mastery record — each module tracks per-skill mastery in this shape.
 * Modules may extend with extra fields (e.g. HoraEspanola adds lastNAttempts[]).
 */
export interface MasteryRecord {
  readonly accuracy: number;
  readonly consecutiveCorrect: number;
  readonly lastPracticed: number;
  readonly mastered: boolean;
}

