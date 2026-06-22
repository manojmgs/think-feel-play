// @languagebee-mode
/**
 * LanguageBee — A2 Word Bank (backward-compatibility shim)
 *
 * ⚠️  DO NOT ADD NEW WORDS HERE.
 * ⚠️  This file is a re-export shim for backward compatibility ONLY.
 *
 * All A2 word data now lives in separate topic files:
 *   data/words/a2/feelings.ts
 *   data/words/a2/weather.ts
 *   data/words/a2/clothes.ts
 *   data/words/a2/food-extended.ts
 *   data/words/a2/school.ts
 *   data/words/a2/home.ts
 *   data/words/a2/routines.ts
 *   data/words/a2/sports.ts
 *
 * Each file uses concept4() with all 4 languages (en/es/fr/hi) + setId: 'a2-set1'.
 * To add a new word: open the relevant topic file and use concept4().
 *
 * @see data/words/a2/index.ts for the full barrel export
 */
export { A2_WORDS, getA2WordsForSession, } from './a2/index';
// Marker for i18n scanner: re-export shim
export const __i18n = { en: 'A2 words shim', fr: 'A2 words shim', ar: 'A2 words shim', de: 'A2 words shim' };
