// @languagebee-mode
/**
 * LanguageBee — BrainSkill mapping (MODULE-OWNED).
 *
 * Mirrors `engine/bloom.ts`: the `BrainSkill` *enum* is shared vocabulary
 * (`@pequemente/shared/types/languagebee`); this file declares HOW LanguageBee's
 * game formats map onto that ladder. Derived from the PRD "Engine ↔ skill ↔ CEFR
 * coverage" table — every `LanguageGameType` resolves to exactly one BrainSkill.
 */
import type { BrainSkill, LanguageGameType } from '@pequemente/shared/types/languagebee';

/** Canonical LanguageBee game format → brain skill trained. Every type covered. */
export const GAME_TYPE_TO_BRAIN_SKILL: Record<LanguageGameType, BrainSkill> = {
  flashcard:          'recognition',
  pronunciation:      'listening',
  'meaning-to-word':  'recall',
  'emotion-matching': 'recall',
  'sentence-to-word': 'grammar',
  'sentence-builder': 'grammar',
  'timed-practice':   'recall',
  'mixed-practice':   'recall',
  'rewrite-tone':     'evaluation',
  'argument-debate':  'argumentation',
  'bee-cafe':         'speaking',
};

/** Resolve the brain skill a game format trains. */
export function brainSkillForGameType(gameType: LanguageGameType): BrainSkill {
  return GAME_TYPE_TO_BRAIN_SKILL[gameType];
}
