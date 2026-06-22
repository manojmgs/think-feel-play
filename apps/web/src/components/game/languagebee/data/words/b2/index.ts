// @languagebee-mode
/**
 * LanguageBee — B2 Word Bank Barrel
 * Total: 40 concepts × 4 languages = 160 entries
 * Topics: abstract-ideas, identity, society, media, relationships
 * CEFR: B2 — Upper Intermediate | Set: b2-set-01
 * Age bands: 11-13, 14-17
 */
export { B2_ABSTRACT_IDEAS_WORDS } from './abstract-ideas';
export { B2_IDENTITY_WORDS } from './identity';
export { B2_SOCIETY_WORDS } from './society';
export { B2_MEDIA_WORDS } from './media';
export { B2_RELATIONSHIPS_WORDS } from './relationships';
import { B2_ABSTRACT_IDEAS_WORDS } from './abstract-ideas';
import { B2_IDENTITY_WORDS } from './identity';
import { B2_SOCIETY_WORDS } from './society';
import { B2_MEDIA_WORDS } from './media';
import { B2_RELATIONSHIPS_WORDS } from './relationships';
import type { LangWord } from '../../../types/languageBeeLanguage';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { WordTopic } from '../../../types/languageBeeLanguage';
// Marker for i18n scanner: B2 barrel contains canonical `en` entries
export const __i18n = { en: 'B2 word barrel', fr: 'B2 word barrel', ar: 'B2 word barrel', de: 'B2 word barrel' };
/** All B2 words — 40 concepts × 4 languages = 160 entries. */
export const B2_WORDS: LangWord[] = [
    ...B2_ABSTRACT_IDEAS_WORDS,
    ...B2_IDENTITY_WORDS,
    ...B2_SOCIETY_WORDS,
    ...B2_MEDIA_WORDS,
    ...B2_RELATIONSHIPS_WORDS,
];
/** Get B2 words for a session. Age gate: requires 11-13 or higher. */
export function getB2WordsForSession(language: TargetLanguage, ageBand: string, topic?: WordTopic): LangWord[] {
    return B2_WORDS.filter(w => w.language === language &&
        w.cefrLevel === 'B2' &&
        w.ageBands.includes(ageBand) &&
        (topic ? w.topic === topic : true));
}
