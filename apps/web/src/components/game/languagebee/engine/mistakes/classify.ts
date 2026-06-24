// @languagebee-mode
/**
 * LanguageBee — Mistake classification (Phase 3, pure).
 *
 * Maps a weak attempt to the *kind* of error it represents (D-M1: the Mistake
 * Garden owns "what kind of error", SR owns "which concept is weak"). The format
 * that surfaced the miss is the signal — a recall game miss is a recall error, a
 * pronunciation game miss is a pronunciation error, etc.
 *
 * V1 only *routes* `recall | meaning | pronunciation` (PRD D-M2 — the engines
 * that exist today). Other types are still classified here so the data is
 * captured, but `routeToWorld` sends them to a generic vocab review until their
 * own engines ship.
 */
import type { LanguageGameType, MistakeType } from '@pequemente/shared/types/languagebee';

/** Game format that surfaced a miss → the mistake type it represents. */
export const GAME_FORMAT_TO_MISTAKE_TYPE: Record<LanguageGameType, MistakeType> = {
  flashcard:          'meaning',
  'meaning-to-word':  'recall',
  pronunciation:      'pronunciation',
  'emotion-matching': 'comprehension',
  'sentence-to-word': 'comprehension',
  'sentence-builder': 'word-order',
  'timed-practice':   'recall',
  'mixed-practice':   'recall',
  'rewrite-tone':     'comprehension',
  'argument-debate':  'comprehension',
  'bee-cafe':         'false-friend',
};

/** A weak attempt to classify. `qualityRank` 0 = best … 3 = needs scaffolding. */
export interface AttemptToClassify {
  readonly gameFormat: LanguageGameType;
  readonly qualityRank: number;
}

/** Only weak attempts (qualityRank ≥ 2) are mistakes worth planting. */
export function isMistake(attempt: AttemptToClassify): boolean {
  return attempt.qualityRank >= 2;
}

/** Classify a weak attempt into its mistake type (pure, total). */
export function classify(attempt: AttemptToClassify): MistakeType {
  return GAME_FORMAT_TO_MISTAKE_TYPE[attempt.gameFormat];
}
