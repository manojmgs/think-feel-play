// @languagebee-mode
/**
 * Feedback timing policy (MODULE_BIBLE §2 — age-banded feedback timing).
 *
 * Pure Strategy data: maps {ageBand, qualityRank} → how long feedback shows and
 * whether the child must tap to continue. Keeps magic numbers out of the games
 * (DRY) so all five games share one auditable source of truth.
 *
 *   - Correct: brief celebration, auto-advance, tap skips early.
 *   - Miss 3-7: gentle line, auto-advance < 3s (no reading burden).
 *   - Miss 8+: scaffold is the lesson → wait for tap, with a long safety
 *     auto-advance so nobody gets stuck.
 */

export type FeedbackQuality = 0 | 3;

export interface FeedbackTiming {
  /** Toast display duration (ms). */
  readonly toastMs: number;
  /** Auto-advance delay (ms). */
  readonly autoAdvanceMs: number;
  /** When true, the child taps "Next" to continue; autoAdvanceMs is a safety net. */
  readonly requireTap: boolean;
}

function isYoung(ageBand: string): boolean {
  return ageBand === '3-5' || ageBand === '6-7';
}

/** Resolve feedback timing for a given age band and qualityRank (0 best, 3 miss). */
export function resolveFeedbackTiming(
  ageBand: string,
  qualityRank: FeedbackQuality,
): FeedbackTiming {
  if (qualityRank === 0) {
    return { toastMs: 1800, autoAdvanceMs: isYoung(ageBand) ? 1800 : 1200, requireTap: false };
  }
  // Miss: young learners keep momentum; 8+ dwell on the scaffold until ready.
  if (isYoung(ageBand)) {
    return { toastMs: 2500, autoAdvanceMs: 2500, requireTap: false };
  }
  return { toastMs: 8000, autoAdvanceMs: 12000, requireTap: true };
}
