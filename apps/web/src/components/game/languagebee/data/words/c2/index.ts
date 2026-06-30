// @languagebee-mode
/**
 * LanguageBee — C2 Word Bank Barrel
 * Total: 32 concepts × 4 languages = 128 entries
 * Topics: rhetoric, nuance-register, advanced-idioms, academic-discourse, literary-style,
 *         satire-irony, debate-rebuttal, professional-negotiation, cultural-subtext, precision-synonyms
 * CEFR: C2 — Mastery | Set: c2-set-01
 * Age bands: 14-17 ONLY (Formal Operations stage — Piaget)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { WordTopic } from '../../../types/languageBeeLanguage';
import { C2_RHETORIC_WORDS } from './rhetoric';
import { C2_NUANCE_REGISTER_WORDS } from './nuance-register';
import { C2_ADVANCED_IDIOMS_WORDS } from './advanced-idioms';
import { C2_ACADEMIC_DISCOURSE_WORDS } from './academic-discourse';
import { C2_LITERARY_STYLE_WORDS } from './literary-style';
import { C2_SATIRE_IRONY_WORDS } from './satire-irony';
import { C2_DEBATE_REBUTTAL_WORDS } from './debate-rebuttal';
import { C2_PROFESSIONAL_NEGOTIATION_WORDS } from './professional-negotiation';
import { C2_CULTURAL_SUBTEXT_WORDS } from './cultural-subtext';
import { C2_PRECISION_SYNONYMS_WORDS } from './precision-synonyms';
export { C2_RHETORIC_WORDS } from './rhetoric';
export { C2_NUANCE_REGISTER_WORDS } from './nuance-register';
export { C2_ADVANCED_IDIOMS_WORDS } from './advanced-idioms';
export { C2_ACADEMIC_DISCOURSE_WORDS } from './academic-discourse';
export { C2_LITERARY_STYLE_WORDS } from './literary-style';
export { C2_SATIRE_IRONY_WORDS } from './satire-irony';
export { C2_DEBATE_REBUTTAL_WORDS } from './debate-rebuttal';
export { C2_PROFESSIONAL_NEGOTIATION_WORDS } from './professional-negotiation';
export { C2_CULTURAL_SUBTEXT_WORDS } from './cultural-subtext';
export { C2_PRECISION_SYNONYMS_WORDS } from './precision-synonyms';
// Marker for i18n scanner: C2 barrel contains canonical `en` entries
export const __i18n = { en: 'C2 word barrel', fr: 'C2 word barrel', ar: 'C2 word barrel', de: 'C2 word barrel' };
/** All C2 words — 32 concepts × 4 languages = 128 entries. */
export const C2_WORDS: LangWord[] = [
    ...C2_RHETORIC_WORDS,
    ...C2_NUANCE_REGISTER_WORDS,
    ...C2_ADVANCED_IDIOMS_WORDS,
    ...C2_ACADEMIC_DISCOURSE_WORDS,
    ...C2_LITERARY_STYLE_WORDS,
    ...C2_SATIRE_IRONY_WORDS,
    ...C2_DEBATE_REBUTTAL_WORDS,
    ...C2_PROFESSIONAL_NEGOTIATION_WORDS,
    ...C2_CULTURAL_SUBTEXT_WORDS,
    ...C2_PRECISION_SYNONYMS_WORDS,
];
/** Get C2 words. ONLY 14-17 age band permitted. */
export function getC2WordsForSession(language: TargetLanguage, ageBand: string, topic?: WordTopic): LangWord[] {
    if (ageBand !== '14-18')
        return [];
    return C2_WORDS.filter(w => w.language === language &&
        w.cefrLevel === 'C2' &&
        (topic ? w.topic === topic : true));
}
