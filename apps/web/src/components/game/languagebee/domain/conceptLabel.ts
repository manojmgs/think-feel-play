// @languagebee-mode
/**
 * LanguageBee — concept label resolver (PURE lookup).
 *
 * The Mistake Garden plants a concept by id; every review surface (session-end
 * garden, Mistake Map revision queue, bloom toast) needs a child-facing label
 * for that id. A concept id may belong to the VOCAB pool (a `LangWord`) OR the
 * GRAMMAR pool (a `GrammarConcept`). This resolves either, so grammar misses
 * surface instead of being silently dropped by a word-only lookup.
 *
 * Returns `null` when the id is in neither pool (e.g. content was retired) — the
 * caller skips those plants, exactly as the old word-only lookup did.
 *
 * @see data/words/index.ts — getWordsByIds (vocab pool)
 * @see engine/grammarSelect.ts — getGrammarConceptsByIds (grammar pool)
 */
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import { tField } from '@pequemente/shared/types/localizedString';
import { getWordsByIds } from '../data/words';
import { getGrammarConceptsByIds } from '../engine/grammarSelect';

/** Resolve a conceptId to a child-facing label from the word or grammar pool. */
export function resolveConceptLabel(
  conceptId: string,
  language: TargetLanguage,
): string | null {
  const word = getWordsByIds([conceptId])[0];
  if (word) return word.target.word;

  const concept = getGrammarConceptsByIds(language, [conceptId])[0];
  if (concept) return tField(concept.title, language);

  return null;
}
