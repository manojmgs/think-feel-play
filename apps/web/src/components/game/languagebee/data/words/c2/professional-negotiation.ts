// @languagebee-mode
/**
 * LanguageBee — C2 Professional Negotiation (4 × 4 = 16 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — professional register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_PROFESSIONAL_NEGOTIATION_WORDS: LangWord[] = [
    ...concept4('c2-neg-negotiation', 'professional-negotiation', ['14-18'], '🤝', 'C2', {
        en: { word: 'negotiation' },
        es: { word: 'negociación', gender: 'F', article: 'la' },
        fr: { word: 'négociation', gender: 'F', article: 'la', audioSuffix: 'negociation' },
        hi: { word: 'वार्ता', audioSuffix: 'vaarta' }
    }, {
        en: 'discussion aimed at reaching an agreement between parties',
        hi: 'पक्षों के बीच समझौते तक पहुँचने के लिए की गई चर्चा',
        es: 'la discusión orientada a alcanzar un acuerdo entre las partes',
        fr: 'la discussion visant à parvenir à un accord entre les parties',
        ar: 'discussion aimed at reaching an agreement between parties',
        de: 'discussion aimed at reaching an agreement between parties'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-neg-compromise', 'professional-negotiation', ['14-18'], '⚖️', 'C2', {
        en: { word: 'compromise' },
        es: { word: 'compromiso', gender: 'M', article: 'el' },
        fr: { word: 'compromis', gender: 'M', article: 'le' },
        hi: { word: 'समझौता', audioSuffix: 'samjhauta' }
    }, {
        en: 'an agreement reached when each side gives up part of its demands',
        hi: 'वह समझौता जिसमें हर पक्ष अपनी कुछ माँगें छोड़ देता है',
        es: 'un acuerdo en el que cada parte cede una parte de sus exigencias',
        fr: 'un accord où chaque partie renonce à une partie de ses exigences',
        ar: 'an agreement reached when each side gives up part of its demands',
        de: 'an agreement reached when each side gives up part of its demands'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-neg-stakeholder', 'professional-negotiation', ['14-18'], '👥', 'C2', {
        en: { word: 'stakeholder' },
        es: { word: 'parte interesada', gender: 'F', article: 'la', audioSuffix: 'parte_interesada' },
        fr: { word: 'partie prenante', gender: 'F', article: 'la', audioSuffix: 'partie_prenante' },
        hi: { word: 'हितधारक', audioSuffix: 'hitdhaarak' }
    }, {
        en: 'a person or group with an interest in the outcome of a decision',
        hi: 'वह व्यक्ति या समूह जिसका किसी निर्णय के परिणाम में हित हो',
        es: 'una persona o grupo con interés en el resultado de una decisión',
        fr: 'une personne ou un groupe ayant un intérêt dans le résultat d\'une décision',
        ar: 'a person or group with an interest in the outcome of a decision',
        de: 'a person or group with an interest in the outcome of a decision'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-neg-consensus', 'professional-negotiation', ['14-18'], '🧩', 'C2', {
        en: { word: 'consensus' },
        es: { word: 'consenso', gender: 'M', article: 'el' },
        fr: { word: 'consensus', gender: 'M', article: 'le' },
        hi: { word: 'आम सहमति', audioSuffix: 'aam-sahmati' }
    }, {
        en: 'general agreement reached by a group as a whole',
        hi: 'किसी समूह द्वारा समग्र रूप से प्राप्त की गई सामान्य सहमति',
        es: 'el acuerdo general alcanzado por un grupo en su conjunto',
        fr: 'l\'accord général atteint par un groupe dans son ensemble',
        ar: 'general agreement reached by a group as a whole',
        de: 'general agreement reached by a group as a whole'
    }, { setId: 'c2-set-01' }),
];
