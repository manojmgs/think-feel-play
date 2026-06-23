// @languagebee-mode

import { tField } from '@pequemente/shared/types/localizedString';
import type { LanguageGameResults } from '@pequemente/shared/types/languagebee';
import { getWordsByTarget } from '../data/words';
import type { CEFRLevel, SupportLanguage, TargetLanguage } from '../types/languageBeeLanguage';

export interface LanguageBeeReviewWord {
  readonly wordId: string;
  readonly word: string;
  readonly definition: string;
}

export function buildReviewWords(
  results: LanguageGameResults,
  language: TargetLanguage,
  cefrLevel: CEFRLevel,
  ageBand: string,
  supportLanguage: SupportLanguage,
): LanguageBeeReviewWord[] {
  const reviewIds = uniqueReviewWordIds(results);
  if (reviewIds.length === 0) return [];

  const wordsById = new Map(
    getWordsByTarget(language, cefrLevel, ageBand).map((word) => [word.id, word]),
  );

  return reviewIds.flatMap((wordId) => {
    const word = wordsById.get(wordId);
    if (!word) return [];
    return [{
      wordId,
      word: word.target.word,
      definition: tField(word.target.definition, supportLanguage),
    }];
  });
}

function uniqueReviewWordIds(results: LanguageGameResults): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const result of results.questionResults) {
    if (result.qualityRank < 2 || seen.has(result.wordId)) continue;
    seen.add(result.wordId);
    ids.push(result.wordId);
  }
  return ids;
}