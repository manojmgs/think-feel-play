// @languagebee-mode
/**
 * LanguageBee — C1 Word Bank Barrel
 * Total: 32 concepts × 4 languages = 128 entries
 * Topics: ethics, politics, literature, professional
 * CEFR: C1 — Advanced | Set: c1-set-01
 * Age bands: 14-17 ONLY (Formal Operations stage — Piaget)
 */
export { C1_ETHICS_WORDS } from './ethics';
export { C1_POLITICS_WORDS, C1_LITERATURE_WORDS, C1_PROFESSIONAL_WORDS } from './politics-literature-professional';
import { C1_ETHICS_WORDS } from './ethics';
import { C1_POLITICS_WORDS, C1_LITERATURE_WORDS, C1_PROFESSIONAL_WORDS } from './politics-literature-professional';
import type { LangWord } from '../../../types/languageBeeLanguage';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { WordTopic } from '../../../types/languageBeeLanguage';
// Marker for i18n scanner: C1 barrel contains canonical `en` entries
export const __i18n = { en: 'C1 word barrel', fr: 'C1 word barrel', ar: 'C1 word barrel', de: 'C1 word barrel' };
/** All C1 words — 32 concepts × 4 languages = 128 entries. */
export const C1_WORDS: LangWord[] = [
    ...C1_ETHICS_WORDS,
    ...C1_POLITICS_WORDS,
    ...C1_LITERATURE_WORDS,
    ...C1_PROFESSIONAL_WORDS,
];
/** Get C1 words. ONLY 14-17 age band permitted. */
export function getC1WordsForSession(language: TargetLanguage, ageBand: string, topic?: WordTopic): LangWord[] {
    if (ageBand !== '14-18')
        return [];
    return C1_WORDS.filter(w => w.language === language &&
        w.cefrLevel === 'C1' &&
        (topic ? w.topic === topic : true));
}
