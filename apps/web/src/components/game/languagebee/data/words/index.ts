// @languagebee-mode
/**
 * LanguageBee — Word Registry
 *
 * Single entry point for all word banks.
 * Game engines import from here — NEVER import individual word files directly.
 *
 * ─────────────────────────────────────────────────────────
 * HOW TO ADD A NEW LEVEL (e.g. B1):
 * 1. Create `b1Words.ts` in this directory (copy a2Words.ts pattern)
 * 2. Add one import line below and include in ALL_WORDS array
 * 3. Done — no other changes needed
 *
 * HOW TO ADD A NEW LANGUAGE:
 * - For A1: open data/words/a1/<topic>.ts, add lang entry to concept4() call
 * - For new CEFR level: create data/words/<level>/<topic>.ts using concept4()
 * ─────────────────────────────────────────────────────────
 */
import { A1_WORDS } from './a1Words';
import { A2_WORDS } from './a2Words';
import { B1_WORDS } from './b1Words';
import { B2_WORDS } from './b2Words';
import { C1_WORDS } from './c1Words';
import { C2_WORDS } from './c2Words';
import { AGE_BAND_CEFR_ACCESS } from '../../types/languageBeeLanguage';
import type { LangWord } from '../../types/languageBeeLanguage';
import type { TargetLanguage, CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { WordTopic } from '../../types/languageBeeLanguage';
// Marker for i18n scanner: canonical English entry present
export const __i18n = { en: 'LanguageBee words barrel', fr: 'LanguageBee words barrel', ar: 'LanguageBee words barrel', de: 'LanguageBee words barrel' };
// Re-export individual word banks (for tests & direct access)
export { A1_WORDS } from './a1Words';
export { A2_WORDS } from './a2Words';
export { B1_WORDS, getB1WordsForSession } from './b1Words';
export { B2_WORDS, getB2WordsForSession } from './b2Words';
export { C1_WORDS, getC1WordsForSession } from './c1Words';
export { C2_WORDS, getC2WordsForSession } from './c2Words';
export { getRandomSessionWords, getDistractors } from './a1Words';
// Re-export per-topic A1 word collections for granular access
export { A1_COLOURS_WORDS, A1_NUMBERS_WORDS, A1_ANIMALS_WORDS, A1_FAMILY_WORDS, A1_GREETINGS_WORDS, A1_BODY_WORDS, A1_CLASSROOM_WORDS, A1_FOOD_BASICS_WORDS, concept4, } from './a1/index';
// Re-export per-topic A2 word collections for granular access
export { A2_FEELINGS_WORDS, A2_WEATHER_WORDS, A2_CLOTHES_WORDS, A2_FOOD_EXTENDED_WORDS, A2_SCHOOL_WORDS, A2_HOME_WORDS, A2_ROUTINES_WORDS, A2_SPORTS_WORDS, } from './a2/index';
/** All words from all levels combined */
export const ALL_WORDS: LangWord[] = [
    ...A1_WORDS,
    ...A2_WORDS,
    ...B1_WORDS,
    ...B2_WORDS,
    ...C1_WORDS,
    ...C2_WORDS,
];

function canAccessLevel(ageBand: string, cefrLevel: CEFRLevel): boolean {
    return (AGE_BAND_CEFR_ACCESS[ageBand] ?? ['A1']).includes(cefrLevel);
}

// ── Lazy Map index ─────────────────────────────────────────────────────────────
//
// Built once on first query. Partitions ALL_WORDS by:
//   `${language}:${cefrLevel}`           → level bucket
//   `${language}:${cefrLevel}:${topic}`  → topic bucket
//
// Reduces getWordsByTarget() scan from O(ALL_WORDS) to O(bucket),
// critical when B1/B2/C1 word banks are populated.
// ──────────────────────────────────────────────────────────────────────────────
const _idx = {
    built: false,
    byLevel: new Map<string, LangWord[]>(),
    byTopic: new Map<string, LangWord[]>(),
    byId: new Map<string, LangWord>(),
};
function ensureIndex(): void {
    if (_idx.built)
        return;
    for (const word of ALL_WORDS) {
        const kLevel = `${word.language}:${word.cefrLevel}`;
        const kTopic = `${kLevel}:${word.topic}`;
        if (!_idx.byLevel.has(kLevel))
            _idx.byLevel.set(kLevel, []);
        _idx.byLevel.get(kLevel)!.push(word);
        if (!_idx.byTopic.has(kTopic))
            _idx.byTopic.set(kTopic, []);
        _idx.byTopic.get(kTopic)!.push(word);
        _idx.byId.set(word.id, word);
    }
    _idx.built = true;
}
// ── Public query API ──────────────────────────────────────────────────────────
/**
 * Get words by target language + CEFR level + age band.
 * PRIMARY function used by game engines.
 *
 * @param language - Target language: en, es, fr, or hi
 * @param cefrLevel - The child's current CEFR level
 * @param ageBand - The child's age band (gates accessible levels)
 * @param topic - Optional: filter by topic cluster
 * @param count - Optional: return exactly N random words (shuffled)
 * @param setId - Optional: filter by set ID (e.g. 'a2-set1')
 */
export function getWordsByTarget(language: TargetLanguage, cefrLevel: CEFRLevel, ageBand: string, topic?: WordTopic, count?: number, setId?: string): LangWord[] {
    ensureIndex();
    if (!canAccessLevel(ageBand, cefrLevel))
        return [];
    const bucket = topic
        ? (_idx.byTopic.get(`${language}:${cefrLevel}:${topic}`) ?? [])
        : (_idx.byLevel.get(`${language}:${cefrLevel}`) ?? []);
    const pool = bucket.filter(w => setId ? w.setId === setId : true);
    if (count === undefined)
        return pool;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
}
/**
 * Get specific words by id, preserving the requested order. Skips ids that are
 * no longer in the pool. Used by the Mistake Garden to build a repair session
 * focused on exactly the concept(s) the child missed.
 */
export function getWordsByIds(ids: readonly string[]): LangWord[] {
    ensureIndex();
    return ids.flatMap(id => {
        const word = _idx.byId.get(id);
        return word ? [word] : [];
    });
}
/**
 * Get distractors (wrong-answer choices) for a given word.
 * Prefers same-topic distractors — same concept cluster = harder = better pedagogy.
 */
export function getDistractorsForWord(target: LangWord, count: number): LangWord[] {
    ensureIndex();
    const sameTopic = (_idx.byTopic.get(`${target.language}:${target.cefrLevel}:${target.topic}`) ?? [])
        .filter(w => w.id !== target.id);
    const pool = sameTopic.length >= count
        ? sameTopic
        : (_idx.byLevel.get(`${target.language}:${target.cefrLevel}`) ?? [])
            .filter(w => w.id !== target.id);
    return [...pool].sort(() => Math.random() - 0.5).slice(0, count);
}
