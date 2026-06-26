// @languagebee-mode
/**
 * LanguageBee — Mistake → repair-world routing (Phase 3, pure).
 *
 * Routes a mistake type to the game format that will repair it, honouring two
 * rules:
 *   - AC3.1 vocab misses repair in Vocabulary Valley; pronunciation in Sound Hunter.
 *   - AC3.7 the repair format differs from the format that failed (a concept you
 *     missed in Word Match comes back as Word Recall, not the same card).
 *
 * Only `available` engines are routable (derived from the world registry — never
 * duplicated here). If a type has no *different* available format (e.g. the only
 * pronunciation engine is Sound Hunter), routing falls back best-effort, and any
 * unclassifiable case lands on the generic vocab review (AC3.4).
 */
import type { LanguageGameType, MistakeType } from '@pequemente/shared/types/languagebee';
import { LANGUAGE_WORLDS } from '../../domain/worldRegistry';

/** Formats whose engine exists today (single source of truth: the world registry). */
const AVAILABLE_FORMATS: ReadonlySet<LanguageGameType> = new Set(
  LANGUAGE_WORLDS.filter(w => w.available).map(w => w.id),
);

/** Generic vocab review — the always-available fallback (Word Garden). */
export const GENERIC_REVIEW_FORMAT: LanguageGameType = 'flashcard';

/**
 * Candidate repair formats per mistake type, in preference order. Filtered to
 * available engines at routing time. Vocab-family types share the Vocabulary
 * Valley engines; pronunciation stays in Sound Hunter (its only engine today).
 */
export const REPAIR_FORMATS_BY_TYPE: Record<MistakeType, readonly LanguageGameType[]> = {
  recall:           ['flashcard', 'meaning-to-word'],
  meaning:          ['flashcard', 'meaning-to-word'],
  pronunciation:    ['pronunciation'],
  comprehension:    ['flashcard', 'meaning-to-word'],
  // Grammar repairs in the grammar engine (Sentence Builder) — a vocab game
  // can't present a grammar concept id. Only one grammar engine exists, so the
  // AC3.7 "different format" preference falls back to the same engine with a
  // *different* practice item, which is still a valid repair.
  'word-order':     ['sentence-builder'],
  'gender-article': ['flashcard', 'meaning-to-word'],
  'false-friend':   ['flashcard', 'meaning-to-word'],
};

/**
 * Pick the repair format for a mistake, preferring one different from the format
 * that failed (AC3.7). Falls back to a same-type available format, then to the
 * generic vocab review (AC3.4). Pure + total.
 */
export function routeToWorld(
  mistakeType: MistakeType,
  failedFormat: LanguageGameType,
): LanguageGameType {
  const candidates = REPAIR_FORMATS_BY_TYPE[mistakeType].filter(f =>
    AVAILABLE_FORMATS.has(f),
  );
  const different = candidates.find(f => f !== failedFormat);
  if (different) return different;
  if (candidates.length > 0) return candidates[0];
  return GENERIC_REVIEW_FORMAT;
}
