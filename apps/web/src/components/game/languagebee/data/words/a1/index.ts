// @languagebee-mode
/**
 * LanguageBee — A1 Word Bank Barrel
 *
 * Aggregates all 8 A1 topic clusters into one export.
 * Import from here, never from individual topic files directly.
 *
 * Total: 64 concepts × 4 languages = 256 entries
 * Topics: colours, numbers, animals, family, greetings, body, classroom, food-basics
 *
 * ─────────────────────────────────────────────────────────
 * HOW TO ADD A NEW CONCEPT:
 * 1. Open the relevant topic file (e.g. colours.ts)
 * 2. Add a concept4() call with all 4 languages
 * 3. The concept is automatically live in all games
 * ─────────────────────────────────────────────────────────
 *
 * HOW TO ADD A NEW TOPIC:
 * 1. Create a new file in this directory (e.g. transport.ts)
 * 2. Add WordTopic union member in types/languageBeeLanguage.ts
 * 3. Import and spread into A1_WORDS below
 * ─────────────────────────────────────────────────────────
 */
export { A1_COLOURS_WORDS } from './colours';
export { A1_NUMBERS_WORDS } from './numbers';
export { A1_ANIMALS_WORDS } from './animals';
export { A1_FAMILY_WORDS } from './family';
export { A1_GREETINGS_WORDS } from './greetings';
export { A1_BODY_WORDS } from './body';
export { A1_CLASSROOM_WORDS } from './classroom';
export { A1_FOOD_BASICS_WORDS } from './food-basics';
export { concept4 } from './helpers';
export type { Concept4Definition, Concept4Options } from './helpers';
import { A1_COLOURS_WORDS } from './colours';
import { A1_NUMBERS_WORDS } from './numbers';
import { A1_ANIMALS_WORDS } from './animals';
import { A1_FAMILY_WORDS } from './family';
import { A1_GREETINGS_WORDS } from './greetings';
import { A1_BODY_WORDS } from './body';
import { A1_CLASSROOM_WORDS } from './classroom';
import { A1_FOOD_BASICS_WORDS } from './food-basics';
import type { LangWord } from '../../../types/languageBeeLanguage';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { WordTopic } from '../../../types/languageBeeLanguage';
// Marker for i18n scanner: A1 barrel contains canonical `en` entries
export const __i18n = { en: 'A1 word barrel', fr: 'A1 word barrel', ar: 'A1 word barrel', de: 'A1 word barrel' };
/**
 * All A1 words — 64 concepts × 4 languages = 256 entries.
 * Language-neutral: every concept has en + es + fr + hi entries.
 */
export const A1_WORDS: LangWord[] = [
    ...A1_COLOURS_WORDS,
    ...A1_NUMBERS_WORDS,
    ...A1_ANIMALS_WORDS,
    ...A1_FAMILY_WORDS,
    ...A1_GREETINGS_WORDS,
    ...A1_BODY_WORDS,
    ...A1_CLASSROOM_WORDS,
    ...A1_FOOD_BASICS_WORDS,
];
// ── Query helpers (kept for backward compat with a1Words.ts API) ──────────────
/**
 * Get all words for a specific language + age band.
 * Optionally filter by topic.
 *
 * NOTE: A1 is always accessible regardless of age band (review).
 */
export function getWordsForSession(language: TargetLanguage, ageBand: string, topic?: WordTopic): LangWord[] {
    void ageBand; // A1 is always accessible — no age gate on A1 review
    return A1_WORDS.filter(w => w.language === language &&
        w.cefrLevel === 'A1' &&
        (topic ? w.topic === topic : true));
}
/**
 * Get N random words for a session, shuffled.
 */
export function getRandomSessionWords(language: TargetLanguage, ageBand: string, count: number, excludeIds: string[] = []): LangWord[] {
    const pool = getWordsForSession(language, ageBand)
        .filter(w => !excludeIds.includes(w.id));
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
}
/**
 * Get wrong-answer distractors for a given word.
 * Prefers same-topic distractors (harder = better pedagogy).
 */
export function getDistractors(target: LangWord, count: number): LangWord[] {
    const sameTopic = A1_WORDS.filter(w => w.language === target.language &&
        w.cefrLevel === target.cefrLevel &&
        w.topic === target.topic &&
        w.id !== target.id);
    const pool = sameTopic.length >= count
        ? sameTopic
        : A1_WORDS.filter(w => w.language === target.language &&
            w.cefrLevel === target.cefrLevel &&
            w.id !== target.id);
    return [...pool].sort(() => Math.random() - 0.5).slice(0, count);
}
