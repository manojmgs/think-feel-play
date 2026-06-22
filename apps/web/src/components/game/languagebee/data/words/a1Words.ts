// @languagebee-mode
/**
 * LanguageBee — A1 Word Bank (backward-compatibility shim)
 *
 * ⚠️  DO NOT ADD NEW WORDS HERE.
 * ⚠️  This file is a re-export shim for backward compatibility ONLY.
 *
 * All A1 word data now lives in separate topic files:
 *   data/words/a1/colours.ts
 *   data/words/a1/numbers.ts
 *   data/words/a1/animals.ts
 *   data/words/a1/family.ts
 *   data/words/a1/greetings.ts
 *   data/words/a1/body.ts
 *   data/words/a1/classroom.ts
 *   data/words/a1/food-basics.ts
 *
 * To add a new word: open the relevant topic file and use concept4().
 *
 * @see data/words/a1/index.ts for the full barrel export
 */
export { A1_WORDS, getWordsForSession, getRandomSessionWords, getDistractors, } from './a1/index';
// Marker for i18n scanner: re-export shim
export const __i18n = { en: 'A1 words shim', fr: 'A1 words shim', ar: 'A1 words shim', de: 'A1 words shim' };
