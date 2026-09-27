// @languagebee-mode
/**
 * LanguageBee — rule-based (lexical) meaning check (D6-R). Pure; no model, no network.
 *
 * A reply matches when it covers enough of the content words of one accepted
 * wording (after synonym folding and small typo tolerance) and contains none of
 * the authored meaning-flipping words. Extra words and word order are allowed:
 * this checks MEANING only; form (spelling, agreement, order) is scored separately.
 */
import type {
  IMeaningCheckPort,
  MeaningCheckResult,
  MeaningReference,
} from '@pequemente/shared/ports/IMeaningCheckPort';
import { editDistance, normalizeForMeaning, tokenize } from './textNormalize';

/** Share of an accepted wording's words the reply must cover. */
export const MIN_MEANING_COVERAGE = 0.8;

/** Typos are tolerated only on longer words, so short minimal pairs (casa/cosa) stay distinct. */
const MIN_FUZZY_WORD_LENGTH = 5;

const NO_MATCH: MeaningCheckResult = { matches: false, similarity: 0, matchedIndex: null };

type SynonymMap = ReadonlyMap<string, string>;

function buildSynonymMap(groups: MeaningReference['synonyms'], lang: string): SynonymMap {
  const map = new Map<string, string>();
  for (const group of groups ?? []) {
    const canonical = normalizeForMeaning(group[0] ?? '', lang);
    for (const word of group) map.set(normalizeForMeaning(word, lang), canonical);
  }
  return map;
}

function canonicalTokens(text: string, lang: string, synonyms: SynonymMap): string[] {
  return tokenize(text, lang).map((token) => synonyms.get(token) ?? token);
}

function wordsMatch(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < MIN_FUZZY_WORD_LENGTH) return false;
  return editDistance(a, b) <= 1;
}

function coverage(expected: readonly string[], reply: readonly string[]): number {
  const unique = [...new Set(expected)];
  if (unique.length === 0) return 0;
  const covered = unique.filter((word) => reply.some((token) => wordsMatch(word, token)));
  return covered.length / unique.length;
}

function containsForbidden(reply: readonly string[], reference: MeaningReference, lang: string): boolean {
  const forbidden = (reference.mustNotContain ?? []).map((w) => normalizeForMeaning(w, lang));
  return forbidden.some((word) => reply.includes(word));
}

export function checkMeaningLexically(
  response: string,
  reference: MeaningReference,
  lang: string,
): MeaningCheckResult {
  const synonyms = buildSynonymMap(reference.synonyms, lang);
  const reply = canonicalTokens(response, lang, synonyms);
  if (reply.length === 0 || containsForbidden(reply, reference, lang)) return NO_MATCH;

  let best = NO_MATCH;
  reference.accepted.forEach((wording, index) => {
    const similarity = coverage(canonicalTokens(wording, lang, synonyms), reply);
    if (similarity > best.similarity) {
      best = { matches: similarity >= MIN_MEANING_COVERAGE, similarity, matchedIndex: index };
    }
  });
  return best.matches ? best : { ...best, matchedIndex: null };
}

/** Port implementation backed by the lexical checker. */
export function createLexicalMeaningChecker(): IMeaningCheckPort {
  return {
    check: async (response, reference, lang) => checkMeaningLexically(response, reference, lang),
  };
}
