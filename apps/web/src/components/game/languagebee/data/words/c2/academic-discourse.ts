// @languagebee-mode
/**
 * LanguageBee — C2 Academic Discourse (3 × 4 = 12 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — academic register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_ACADEMIC_DISCOURSE_WORDS: LangWord[] = [
    ...concept4('c2-aca-hypothesis', 'academic-discourse', ['14-18'], '🧪', 'C2', {
        en: { word: 'hypothesis' },
        es: { word: 'hipótesis', gender: 'F', article: 'la' },
        fr: { word: 'hypothèse', gender: 'F', article: 'l\'', audioSuffix: 'hypothese' },
        hi: { word: 'परिकल्पना', audioSuffix: 'parikalpana' }
    }, {
        en: 'a proposed explanation tested through research or evidence',
        hi: 'एक प्रस्तावित व्याख्या जिसे शोध या प्रमाण से परखा जाता है',
        es: 'una explicación propuesta que se comprueba mediante investigación o evidencia',
        fr: 'une explication proposée et vérifiée par la recherche ou les preuves',
        ar: 'a proposed explanation tested through research or evidence',
        de: 'a proposed explanation tested through research or evidence'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-aca-discourse', 'academic-discourse', ['14-18'], '🗨️', 'C2', {
        en: { word: 'discourse' },
        es: { word: 'discurso', gender: 'M', article: 'el' },
        fr: { word: 'discours', gender: 'M', article: 'le' },
        hi: { word: 'विमर्श', audioSuffix: 'vimarsh' }
    }, {
        en: 'formal discussion or written treatment of a subject',
        hi: 'किसी विषय पर औपचारिक चर्चा या लिखित विवेचन',
        es: 'la discusión formal o el tratamiento escrito de un tema',
        fr: 'la discussion formelle ou le traitement écrit d\'un sujet',
        ar: 'formal discussion or written treatment of a subject',
        de: 'formal discussion or written treatment of a subject'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-aca-paradigm', 'academic-discourse', ['14-18'], '🔭', 'C2', {
        en: { word: 'paradigm' },
        es: { word: 'paradigma', gender: 'M', article: 'el' },
        fr: { word: 'paradigme', gender: 'M', article: 'le' },
        hi: { word: 'प्रतिमान', audioSuffix: 'pratimaan' }
    }, {
        en: 'a typical model or framework of thought within a field',
        hi: 'किसी क्षेत्र में सोच का एक प्रतिनिधि मॉडल या ढाँचा',
        es: 'un modelo o marco de pensamiento típico dentro de un campo',
        fr: 'un modèle ou cadre de pensée typique dans un domaine',
        ar: 'a typical model or framework of thought within a field',
        de: 'a typical model or framework of thought within a field'
    }, { setId: 'c2-set-01' }),
];
