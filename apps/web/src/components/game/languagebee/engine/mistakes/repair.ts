// @languagebee-mode
/**
 * LanguageBee — Repair progress + bloom rule (Phase 3, pure).
 *
 * Owns *when a plant blooms* (D-M6 / AC3.7):
 *   - A repair counts only when it is `qualityRank` 0–1 AND served in a format
 *     different from the one that failed.
 *   - The plant blooms once successful repairs reach the age-band threshold:
 *     2 for 8+, 1 for 3–7.
 *
 * Pure + total — the repository persists the outcome; this file never touches
 * storage (SRP).
 */
import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import type { MistakeEvent } from '../../types/mistakes';

/** Successful repairs needed before a plant blooms (D-M6). */
export const REPAIR_THRESHOLD_BY_BAND: Record<AgeBand, number> = {
  '3-5': 1,
  '5-7': 1,
  '8-10': 2,
  '11-13': 2,
  '14-17': 2,
};

export function repairThreshold(ageBand: AgeBand): number {
  return REPAIR_THRESHOLD_BY_BAND[ageBand];
}

/** One repair attempt against an open plant. */
export interface RepairAttempt {
  readonly format: LanguageGameType;
  readonly qualityRank: number;
}

/**
 * A repair "counts" only if it is strong (qualityRank 0–1) AND uses a format
 * different from the one that originally failed (AC3.7).
 */
export function isGoodRepair(event: MistakeEvent, attempt: RepairAttempt): boolean {
  return attempt.qualityRank <= 1 && attempt.format !== event.gameFormat;
}

export interface RepairOutcome {
  /** Whether this attempt counted toward the bloom threshold. */
  readonly counted: boolean;
  /** Repair successes after applying this attempt. */
  readonly repairSuccesses: number;
  /** Whether the plant has now bloomed (reached threshold). */
  readonly bloomed: boolean;
}

/**
 * Compute the repair outcome for one attempt against an open plant. Already-
 * bloomed plants are idempotent (no further progress). Pure.
 */
export function repairOutcome(
  event: MistakeEvent,
  attempt: RepairAttempt,
  ageBand: AgeBand,
): RepairOutcome {
  if (event.repaired) {
    return { counted: false, repairSuccesses: event.repairSuccesses, bloomed: true };
  }
  const counted = isGoodRepair(event, attempt);
  const repairSuccesses = event.repairSuccesses + (counted ? 1 : 0);
  const bloomed = repairSuccesses >= repairThreshold(ageBand);
  return { counted, repairSuccesses, bloomed };
}
