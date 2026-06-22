// @languagebee-mode
/**
 * LanguageBee — A2 Routines (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 5-7, 8-10
 * Set: a2-set1
 *
 * Note: Routine words are presented as nouns (the activity/meal name),
 * not as full verb phrases, to keep the word card manageable.
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const A2_ROUTINES_WORDS: LangWord[] = [
    ...concept4('a2-routine-breakfast', 'routines', ['5-7', '8-10'], '🌅', 'A2', {
        en: { word: 'breakfast' },
        es: { word: 'desayuno', gender: 'M', article: 'el' },
        fr: { word: 'petit-déjeuner', gender: 'M', article: 'le', audioSuffix: 'petit_dejeuner' },
        hi: { word: 'नाश्ता', audioSuffix: 'nashta' }
    }, {
        en: 'the first meal of the day, eaten in the morning',
        hi: 'दिन का पहला भोजन, जो सुबह खाया जाता है',
        es: 'la primera comida del día, que se come por la mañana',
        fr: 'le premier repas de la journée, pris le matin',
        ar: 'the first meal of the day, eaten in the morning',
        de: 'the first meal of the day, eaten in the morning'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-routine-lunch', 'routines', ['5-7', '8-10'], '🌞', 'A2', {
        en: { word: 'lunch' },
        es: { word: 'almuerzo', gender: 'M', article: 'el' },
        fr: { word: 'déjeuner', gender: 'M', article: 'le', audioSuffix: 'dejeuner' },
        hi: { word: 'दोपहर का खाना', audioSuffix: 'dopahar_ka_khana' }
    }, {
        en: 'the meal eaten in the middle of the day',
        hi: 'दिन के बीच में खाया जाने वाला भोजन',
        es: 'la comida que se hace en el medio del día',
        fr: 'le repas mangé au milieu de la journée',
        ar: 'the meal eaten in the middle of the day',
        de: 'the meal eaten in the middle of the day'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-routine-dinner', 'routines', ['5-7', '8-10'], '🌙', 'A2', {
        en: { word: 'dinner' },
        es: { word: 'cena', gender: 'F', article: 'la' },
        fr: { word: 'dîner', gender: 'M', article: 'le', audioSuffix: 'diner' },
        hi: { word: 'रात का खाना', audioSuffix: 'raat_ka_khana' }
    }, {
        en: 'the main meal of the day, usually eaten in the evening',
        hi: 'दिन का मुख्य भोजन, आमतौर पर शाम को खाया जाता है',
        es: 'la comida principal del día, que suele comerse por la noche',
        fr: 'le repas principal de la journée, généralement mangé le soir',
        ar: 'the main meal of the day, usually eaten in the evening',
        de: 'the main meal of the day, usually eaten in the evening'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-routine-bath', 'routines', ['5-7', '8-10'], '🛁', 'A2', {
        en: { word: 'bath' },
        es: { word: 'baño', gender: 'M', article: 'el', audioSuffix: 'banio' },
        fr: { word: 'bain', gender: 'M', article: 'le' },
        hi: { word: 'स्नान', audioSuffix: 'snaan' }
    }, {
        en: 'washing your whole body in water to keep clean',
        hi: 'साफ रहने के लिए पूरे शरीर को पानी से धोना',
        es: 'lavar todo tu cuerpo en agua para mantenerte limpio',
        fr: 'laver tout ton corps dans de l\'eau pour rester propre',
        ar: 'washing your whole body in water to keep clean',
        de: 'washing your whole body in water to keep clean'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-routine-nap', 'routines', ['5-7', '8-10'], '😴', 'A2', {
        en: { word: 'nap' },
        es: { word: 'siesta', gender: 'F', article: 'la' },
        fr: { word: 'sieste', gender: 'F', article: 'la' },
        hi: { word: 'झपकी', audioSuffix: 'jhapki' }
    }, {
        en: 'a short sleep during the day to give you more energy',
        hi: 'दिन के दौरान ऊर्जा पाने के लिए एक छोटी नींद',
        es: 'un sueño corto durante el día para darte más energía',
        fr: 'un court sommeil pendant la journée pour te donner plus d\'énergie',
        ar: 'a short sleep during the day to give you more energy',
        de: 'a short sleep during the day to give you more energy'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-routine-homework', 'routines', ['5-7', '8-10'], '📝', 'A2', {
        en: { word: 'homework' },
        es: { word: 'tarea', gender: 'F', article: 'la' },
        fr: { word: 'devoir', gender: 'M', article: 'le' },
        hi: { word: 'गृहकार्य', audioSuffix: 'grih_kaarya' }
    }, {
        en: 'schoolwork that you do at home after school',
        hi: 'स्कूल के बाद घर पर किया जाने वाला स्कूल का काम',
        es: 'el trabajo escolar que haces en casa después del colegio',
        fr: 'le travail scolaire que tu fais à la maison après l\'école',
        ar: 'schoolwork that you do at home after school',
        de: 'schoolwork that you do at home after school'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-routine-walk', 'routines', ['5-7', '8-10'], '🚶', 'A2', {
        en: { word: 'walk' },
        es: { word: 'paseo', gender: 'M', article: 'el' },
        fr: { word: 'promenade', gender: 'F', article: 'la' },
        hi: { word: 'सैर', audioSuffix: 'sair' }
    }, {
        en: 'moving on your feet at an easy pace, often to enjoy fresh air',
        hi: 'आरामदेह गति से पैरों पर चलना, अक्सर ताज़ी हवा का आनंद लेने के लिए',
        es: 'moverse a pie a un ritmo tranquilo, a menudo para disfrutar del aire fresco',
        fr: 'se déplacer à pied à une allure tranquille, souvent pour profiter de l\'air frais',
        ar: 'moving on your feet at an easy pace, often to enjoy fresh air',
        de: 'moving on your feet at an easy pace, often to enjoy fresh air'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-routine-evening', 'routines', ['5-7', '8-10'], '🌆', 'A2', {
        en: { word: 'evening' },
        es: { word: 'tarde', gender: 'F', article: 'la' },
        fr: { word: 'soirée', gender: 'F', article: 'la', audioSuffix: 'soiree' },
        hi: { word: 'शाम', audioSuffix: 'shaam' }
    }, {
        en: 'the part of the day between afternoon and night',
        hi: 'दोपहर और रात के बीच का समय',
        es: 'la parte del día entre la tarde y la noche',
        fr: 'la partie de la journée entre l\'après-midi et la nuit',
        ar: 'the part of the day between afternoon and night',
        de: 'the part of the day between afternoon and night'
    }, { setId: 'a2-set1' }),
];
