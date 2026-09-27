// @languagebee-mode
/**
 * LanguageBee — Bloom's Taxonomy mapping & age-gating (MODULE-OWNED).
 *
 * Implements the vertical depth axis for LanguageBee per the P0-binding spec
 * `doc/BLOOM_TAXONOMY_LAYER.md`. We REUSE the shared Bloom core
 * (`@pequemente/shared/types/bloom`) — there is exactly ONE Bloom enum and ONE
 * age-gating table in the platform. This file only declares HOW LanguageBee's
 * game formats map onto that shared ladder.
 *
 * Mapping rationale (vocabulary pedagogy):
 *   - flashcard         (recognise word ↔ meaning) ........ REMEMBER
 *   - pronunciation     (hear & say a word) ............... REMEMBER  (reproduce/name)
 *   - meaning-to-word   (recall the word from a meaning) .. UNDERSTAND
 *   - emotion-matching  (classify a feeling word) ......... UNDERSTAND
 *   - sentence-to-word  (use the word in context) ......... APPLY
 *   - sentence-builder  (construct with word blocks) ...... APPLY
 *   - timed-practice    (apply under time) ................ APPLY
 *   - mixed-practice    (mixed; gated by its floor) ....... REMEMBER
 *   - rewrite-tone      (transform register) .............. EVALUATE
 *   - argument-debate   (judge & justify a case) .......... EVALUATE
 *
 * Per the spec, "when in doubt about a Bloom tag: DOWNGRADE" — pronunciation and
 * sentence-builder are deliberately tagged at the lower defensible level so they
 * never conflict with their younger age availability.
 */
import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import { isYoungerAgeBand } from '@pequemente/config/ageBands';
import {
  type BloomLevel,
  isBloomAllowedForAge,
  bloomRank,
} from '@pequemente/shared/types/bloom';

/** Canonical LanguageBee game format → Bloom depth. Every game type is covered. */
export const GAME_TYPE_TO_BLOOM: Record<LanguageGameType, BloomLevel> = {
  flashcard: 'REMEMBER',
  pronunciation: 'REMEMBER',
  'meaning-to-word': 'UNDERSTAND',
  'emotion-matching': 'UNDERSTAND',
  'sentence-to-word': 'APPLY',
  'sentence-builder': 'APPLY',
  'timed-practice': 'APPLY',
  'mixed-practice': 'REMEMBER',
  'rewrite-tone': 'EVALUATE',
  'argument-debate': 'EVALUATE',
  'bee-cafe': 'APPLY',
};

/** Resolve the Bloom level a game format trains. */
export function bloomForGameType(gameType: LanguageGameType): BloomLevel {
  return GAME_TYPE_TO_BLOOM[gameType];
}

/**
 * Age-Bloom gate (HARD RULE, spec §4), language domain (D2): a game format may only be served to a
 * child whose age band permits that format's Bloom level. e.g. APPLY games
 * (sentence-to-word) are never served to a 3-5 child.
 */
export function isLanguageGameAllowedForAge(
  gameType: LanguageGameType,
  ageBand: AgeBand,
): boolean {
  return isLanguageBloomAllowedForAge(bloomForGameType(gameType), ageBand);
}

/**
 * Language-domain Bloom gate (D2): the standard age gate, except open CREATE is
 * allowed at every age in language modules.
 */
export function isLanguageBloomAllowedForAge(level: BloomLevel, ageBand: AgeBand): boolean {
  return isBloomAllowedForAge(level, ageBand, 'language');
}

/**
 * Whether an unassisted attempt at this Bloom level may count as level evidence
 * (D2). CREATE is formative practice only for 3–7; it counts from age 8.
 */
export function isLanguageBloomEvidenceEligible(level: BloomLevel, ageBand: AgeBand): boolean {
  if (!isLanguageBloomAllowedForAge(level, ageBand)) return false;
  return level !== 'CREATE' || !isYoungerAgeBand(ageBand);
}

/** All game formats whose Bloom level is age-eligible for the band (any order). */
export function allowedGameTypesForAge(ageBand: AgeBand): LanguageGameType[] {
  return (Object.keys(GAME_TYPE_TO_BLOOM) as LanguageGameType[]).filter(g =>
    isLanguageGameAllowedForAge(g, ageBand),
  );
}

/**
 * Compare two game formats by cognitive depth (low → high). Useful for ordering
 * a session warm-up → stretch, mirroring the spec's "lowest Bloom first" rule.
 */
export function compareGameBloomDepth(a: LanguageGameType, b: LanguageGameType): number {
  return bloomRank(bloomForGameType(a)) - bloomRank(bloomForGameType(b));
}
