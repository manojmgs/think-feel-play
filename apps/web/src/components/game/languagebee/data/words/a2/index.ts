// @languagebee-mode
/**
 * LanguageBee — A2 Word Bank Barrel
 *
 * Aggregates all 8 A2 topic clusters into one export.
 * Import from here, never from individual topic files directly.
 *
 * Total: 64 concepts × 4 languages = 256 entries
 * Topics: feelings, weather, clothes, food-extended, school, home, routines, sports
 * Set: a2-set1 (all entries tagged setId: 'a2-set1')
 *
 * ─────────────────────────────────────────────────────────
 * HOW TO ADD A NEW CONCEPT:
 * 1. Open the relevant topic file (e.g. feelings.ts)
 * 2. Add a concept4() call with all 4 languages + setId: 'a2-set1'
 * 3. The concept is automatically live in all games
 *
 * HOW TO ADD A NEW SET (e.g. A2 Set 2):
 * 1. Create a2/set-02/ subdirectory
 * 2. Author topic files there using concept4() with setId: 'a2-set2'
 * 3. Import and spread into A2_WORDS below
 * ─────────────────────────────────────────────────────────
 */
export { A2_FEELINGS_WORDS } from './feelings';
export { A2_WEATHER_WORDS } from './weather';
export { A2_CLOTHES_WORDS } from './clothes';
export { A2_FOOD_EXTENDED_WORDS } from './food-extended';
export { A2_SCHOOL_WORDS } from './school';
export { A2_HOME_WORDS } from './home';
export { A2_ROUTINES_WORDS } from './routines';
export { A2_SPORTS_WORDS } from './sports';
import { A2_FEELINGS_WORDS } from './feelings';
import { A2_WEATHER_WORDS } from './weather';
import { A2_CLOTHES_WORDS } from './clothes';
import { A2_FOOD_EXTENDED_WORDS } from './food-extended';
import { A2_SCHOOL_WORDS } from './school';
import { A2_HOME_WORDS } from './home';
import { A2_ROUTINES_WORDS } from './routines';
import { A2_SPORTS_WORDS } from './sports';
import type { LangWord } from '../../../types/languageBeeLanguage';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { WordTopic } from '../../../types/languageBeeLanguage';
// Marker for i18n scanner: A2 barrel contains canonical `en` entries
export const __i18n = { en: 'A2 word barrel', fr: 'A2 word barrel', ar: 'A2 word barrel', de: 'A2 word barrel' };
/**
 * All A2 words — 64 concepts × 4 languages = 256 entries.
 * Language-neutral: every concept has en + es + fr + hi entries.
 */
export const A2_WORDS: LangWord[] = [
    ...A2_FEELINGS_WORDS,
    ...A2_WEATHER_WORDS,
    ...A2_CLOTHES_WORDS,
    ...A2_FOOD_EXTENDED_WORDS,
    ...A2_SCHOOL_WORDS,
    ...A2_HOME_WORDS,
    ...A2_ROUTINES_WORDS,
    ...A2_SPORTS_WORDS,
];
// ── Query helpers ─────────────────────────────────────────────────────────────
/**
 * Get A2 words for a session by language. The age argument is retained for
 * compatibility and does not gate CEFR content.
 * @deprecated Prefer getWordsByTarget() from data/words/index.ts
 */
export function getA2WordsForSession(language: TargetLanguage, _ageBand: string, topic?: WordTopic): LangWord[] {
    return A2_WORDS.filter(w => w.language === language &&
        w.cefrLevel === 'A2' &&
        (topic ? w.topic === topic : true));
}
