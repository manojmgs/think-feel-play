// @languagebee-mode
/**
 * LanguageBee — Mistake Map Lite + Revision Queue (Phase 3, pure).
 *
 * A read-model over the open `MistakeEvent`s (PRD §9.3). Two views, one data
 * source — no new storage, no mastery re-derivation (D-M1 holds):
 *
 *   - Mistake Map Lite — the child's weak areas folded into four friendly
 *     buckets: "Words I forget", "Grammar I miss", "Sounds I confuse",
 *     "Sentences I need to rebuild". Counts only; the UI owns the labels (i18n).
 *   - Revision Queue — the same open mistakes flattened into a prioritised,
 *     pre-routed list (most-failed first, then most overdue), each already
 *     pointing at the repair format that fixes it (reuses `routeToWorld`).
 *
 * ⚠️ MODULE_BIBLE: no "wrong/correct" framing, no scores. Category IDs are
 *   opaque keys — never English strings. Pure + total.
 */
import type { LanguageGameType, MistakeType } from '@pequemente/shared/types/languagebee';
import type { MistakeEvent } from '../../types/mistakes';
import { byMistakePriority } from './garden';
import { routeToWorld } from './route';

/**
 * The four child-friendly buckets (PRD §9.3). Opaque IDs — the UI maps each to a
 * localized label + icon. Order here is the canonical display order.
 */
export type MistakeCategory =
  | 'words-i-forget'      // vocabulary: recall, meaning, false-friend
  | 'grammar-i-miss'      // agreement: gender / article / plural
  | 'sounds-i-confuse'    // listening / pronunciation
  | 'sentences-i-rebuild'; // syntax / sequencing / comprehension

/** Canonical display order for the Mistake Map (matches PRD §9.3 listing). */
export const MISTAKE_CATEGORY_ORDER: readonly MistakeCategory[] = [
  'words-i-forget',
  'grammar-i-miss',
  'sounds-i-confuse',
  'sentences-i-rebuild',
] as const;

/** Each detectable mistake type folds into exactly one friendly bucket. */
export const MISTAKE_TYPE_TO_CATEGORY: Record<MistakeType, MistakeCategory> = {
  recall:           'words-i-forget',
  meaning:          'words-i-forget',
  'false-friend':   'words-i-forget',
  'gender-article': 'grammar-i-miss',
  pronunciation:    'sounds-i-confuse',
  'word-order':     'sentences-i-rebuild',
  comprehension:    'sentences-i-rebuild',
};

/** One bucket of the Mistake Map: how many open plants live in this area. */
export interface MistakeCategorySummary {
  readonly category: MistakeCategory;
  /** Open mistake events in this bucket. */
  readonly openCount: number;
  /** Distinct concepts behind those events (a concept may fail several ways). */
  readonly conceptCount: number;
  /** Total accumulated failures across the bucket (weakness signal, not a score). */
  readonly totalFails: number;
}

/**
 * Mistake Map Lite: fold open mistakes into the four buckets, keeping only
 * buckets that have at least one open plant, in canonical display order.
 * Pure + total.
 */
export function buildMistakeMap(
  openMistakes: readonly MistakeEvent[],
): MistakeCategorySummary[] {
  const open = openMistakes.filter(e => !e.repaired);

  return MISTAKE_CATEGORY_ORDER.map(category => {
    const inBucket = open.filter(
      e => MISTAKE_TYPE_TO_CATEGORY[e.mistakeType] === category,
    );
    return {
      category,
      openCount: inBucket.length,
      conceptCount: new Set(inBucket.map(e => e.conceptId)).size,
      totalFails: inBucket.reduce((sum, e) => sum + e.failCount, 0),
    };
  }).filter(summary => summary.openCount > 0);
}

/** One revisable item: the open mistake, its bucket, and where to repair it. */
export interface RevisionQueueItem {
  readonly event: MistakeEvent;
  readonly category: MistakeCategory;
  /** Repair format to launch — different from the format that failed (AC3.7). */
  readonly repairFormat: LanguageGameType;
}

/**
 * Revision Queue: every open mistake, prioritised (most-failed first, then most
 * overdue — the shared garden order) and pre-routed to its repair format. The
 * queue is uncapped; surfaces decide how many to show. Pure + total.
 */
export function buildRevisionQueue(
  openMistakes: readonly MistakeEvent[],
): RevisionQueueItem[] {
  return openMistakes
    .filter(e => !e.repaired)
    .slice()
    .sort(byMistakePriority)
    .map(event => ({
      event,
      category: MISTAKE_TYPE_TO_CATEGORY[event.mistakeType],
      repairFormat: routeToWorld(event.mistakeType, event.gameFormat),
    }));
}
