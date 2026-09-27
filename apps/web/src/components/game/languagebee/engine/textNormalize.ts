// @languagebee-mode
/**
 * LanguageBee — text normalisation for rule-based scoring (pure).
 *
 * Meaning-level normalisation: case-folding, Latin diacritic folding, and
 * punctuation removal (incl. ¿ ¡). Spelling/accents are judged separately by the
 * form rules of the rubric scorer, never here.
 */

/** Combining diacritical marks (U+0300–U+036F) — Latin only; Devanagari/Arabic marks are kept. */
const LATIN_COMBINING_MARKS = /[\u0300-\u036f]/g;
const PUNCTUATION_AND_SYMBOLS = /[\p{P}\p{S}]/gu;

function lowerCase(text: string, lang: string): string {
  try {
    return text.toLocaleLowerCase(lang);
  } catch {
    return text.toLowerCase();
  }
}

export function normalizeForMeaning(text: string, lang: string): string {
  return lowerCase(text, lang)
    .normalize('NFD')
    .replace(LATIN_COMBINING_MARKS, '')
    .normalize('NFC')
    .replace(PUNCTUATION_AND_SYMBOLS, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text: string, lang: string): string[] {
  const normalized = normalizeForMeaning(text, lang);
  return normalized ? normalized.split(' ') : [];
}

/** Levenshtein distance (iterative, two rows). */
export function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}
