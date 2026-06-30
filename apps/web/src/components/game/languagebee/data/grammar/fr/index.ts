// @languagebee-mode
// LanguageBee — French grammar barrel (CEFR a1; further levels added as authored).
export * from './a1/index';

import type { GrammarConcept } from '../../../types/languageBeeGrammar';
import * as a1 from './a1/index';

/** Flatten every named GrammarConcept[] export of a level barrel into one array. */
function collectConcepts(barrel: Record<string, unknown>): GrammarConcept[] {
  return Object.values(barrel).filter(Array.isArray).flat() as GrammarConcept[];
}

/** All authored French grammar concepts (A1; more levels light up via fallback as authored). */
export const FR_GRAMMAR_CONCEPTS: GrammarConcept[] = [
  ...collectConcepts(a1 as unknown as Record<string, unknown>),
];
