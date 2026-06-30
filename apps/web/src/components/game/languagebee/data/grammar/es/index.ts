// @languagebee-mode
// LanguageBee — Spanish grammar barrel (CEFR a1–c2).
export * from './a1/index';
export * from './a2/index';
export * from './b1/index';
export * from './b2/index';
export * from './c1/index';
export * from './c2/index';

import type { GrammarConcept } from '../../../types/languageBeeGrammar';
import * as a1 from './a1/index';
import * as a2 from './a2/index';
import * as b1 from './b1/index';
import * as b2 from './b2/index';
import * as c1 from './c1/index';

/** Flatten every named GrammarConcept[] export of a level barrel into one array. */
function collectConcepts(barrel: Record<string, unknown>): GrammarConcept[] {
  return Object.values(barrel).filter(Array.isArray).flat() as GrammarConcept[];
}

/**
 * All authored Spanish grammar concepts (A1 + A2 + B1 + B2 + C1). The C2 barrel
 * is an empty stub today, so it is intentionally excluded until that content
 * lands.
 */
export const ES_GRAMMAR_CONCEPTS: GrammarConcept[] = [
  ...collectConcepts(a1 as unknown as Record<string, unknown>),
  ...collectConcepts(a2 as unknown as Record<string, unknown>),
  ...collectConcepts(b1 as unknown as Record<string, unknown>),
  ...collectConcepts(b2 as unknown as Record<string, unknown>),
  ...collectConcepts(c1 as unknown as Record<string, unknown>),
];
