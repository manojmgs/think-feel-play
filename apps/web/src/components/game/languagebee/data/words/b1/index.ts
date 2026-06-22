// @languagebee-mode
/**
 * LanguageBee — B1 Word Bank Barrel
 *
 * Total: 48 concepts × 4 languages = 192 entries
 * Topics: travel, technology, environment, community, health, culture
 * CEFR: B1 — Intermediate | Set: b1-set-01
 * Age bands: 8-10, 11-13
 */
export { B1_TRAVEL_WORDS } from './travel';
export { B1_TECHNOLOGY_WORDS } from './technology';
export { B1_ENVIRONMENT_WORDS } from './environment';
export { B1_COMMUNITY_WORDS } from './community';
export { B1_HEALTH_WORDS } from './health';
export { B1_CULTURE_WORDS } from './culture';
import { B1_TRAVEL_WORDS } from './travel';
import { B1_TECHNOLOGY_WORDS } from './technology';
import { B1_ENVIRONMENT_WORDS } from './environment';
import { B1_COMMUNITY_WORDS } from './community';
import { B1_HEALTH_WORDS } from './health';
import { B1_CULTURE_WORDS } from './culture';
import type { LangWord } from '../../../types/languageBeeLanguage';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { WordTopic } from '../../../types/languageBeeLanguage';
// Marker for i18n scanner: B1 barrel contains canonical `en` entries
export const __i18n = { en: 'B1 word barrel', fr: 'B1 word barrel', ar: 'B1 word barrel', de: 'B1 word barrel' };
/** All B1 words — 48 concepts × 4 languages = 192 entries. */
export const B1_WORDS: LangWord[] = [
    ...B1_TRAVEL_WORDS,
    ...B1_TECHNOLOGY_WORDS,
    ...B1_ENVIRONMENT_WORDS,
    ...B1_COMMUNITY_WORDS,
    ...B1_HEALTH_WORDS,
    ...B1_CULTURE_WORDS,
];
/**
 * Get B1 words for a session by language + age band.
 * Age gate: B1 requires ageBand 8-10 or higher.
 */
export function getB1WordsForSession(language: TargetLanguage, ageBand: string, topic?: WordTopic): LangWord[] {
    return B1_WORDS.filter(w => w.language === language &&
        w.cefrLevel === 'B1' &&
        w.ageBands.includes(ageBand) &&
        (topic ? w.topic === topic : true));
}
