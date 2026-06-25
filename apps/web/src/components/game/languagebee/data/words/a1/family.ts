// @languagebee-mode
/**
 * LanguageBee — A1 Family (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 3-5, 5-7
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from './helpers';
export const A1_FAMILY_WORDS: LangWord[] = [
    ...concept4('a1-family-mother', 'family', ['3-5', '6-7'], '👩', 'A1', {
        en: { word: 'mother' },
        es: { word: 'madre', gender: 'F', article: 'la' },
        fr: { word: 'mère', gender: 'F', article: 'la', audioSuffix: 'mere' },
        hi: { word: 'माँ', audioSuffix: 'maa' }
    }, {
        en: 'the woman who gave birth to you and takes care of you',
        hi: 'वह महिला जिसने आपको जन्म दिया और देखभाल करती है',
        es: 'la mujer que te dio a luz y cuida de ti',
        fr: 'la femme qui t\'a mis au monde et qui prend soin de toi',
        ar: 'the woman who gave birth to you and takes care of you',
        de: 'the woman who gave birth to you and takes care of you'
    }),
    ...concept4('a1-family-father', 'family', ['3-5', '6-7'], '👨', 'A1', {
        en: { word: 'father' },
        es: { word: 'padre', gender: 'M', article: 'el' },
        fr: { word: 'père', gender: 'M', article: 'le', audioSuffix: 'pere' },
        hi: { word: 'पिता', audioSuffix: 'pita' }
    }, {
        en: 'the man who is your parent and takes care of you',
        hi: 'वह पुरुष जो आपका माता-पिता है और आपकी देखभाल करता है',
        es: 'el hombre que es tu padre y cuida de ti',
        fr: "l'homme qui est ton parent et qui prend soin de toi",
        ar: 'the man who is your parent and takes care of you',
        de: 'the man who is your parent and takes care of you'
    }),
    ...concept4('a1-family-sister', 'family', ['3-5', '6-7'], '👧', 'A1', {
        en: { word: 'sister' },
        es: { word: 'hermana', gender: 'F', article: 'la' },
        fr: { word: 'sœur', gender: 'F', article: 'la', audioSuffix: 'soeur' },
        hi: { word: 'बहन', audioSuffix: 'behen' }
    }, {
        en: 'a girl who has the same parents as you',
        hi: 'वह लड़की जिसके माता-पिता आपके समान हों',
        es: 'una niña que tiene los mismos padres que tú',
        fr: 'une fille qui a les mêmes parents que toi',
        ar: 'a girl who has the same parents as you',
        de: 'a girl who has the same parents as you'
    }),
    ...concept4('a1-family-brother', 'family', ['3-5', '6-7'], '👦', 'A1', {
        en: { word: 'brother' },
        es: { word: 'hermano', gender: 'M', article: 'el' },
        fr: { word: 'frère', gender: 'M', article: 'le', audioSuffix: 'frere' },
        hi: { word: 'भाई', audioSuffix: 'bhai' }
    }, {
        en: 'a boy who has the same parents as you',
        hi: 'वह लड़का जिसके माता-पिता आपके समान हों',
        es: 'un niño que tiene los mismos padres que tú',
        fr: 'un garçon qui a les mêmes parents que toi',
        ar: 'a boy who has the same parents as you',
        de: 'a boy who has the same parents as you'
    }),
    ...concept4('a1-family-grandmother', 'family', ['3-5', '6-7'], '👵', 'A1', {
        en: { word: 'grandmother' },
        es: { word: 'abuela', gender: 'F', article: 'la' },
        fr: { word: 'grand-mère', gender: 'F', article: 'la', audioSuffix: 'grand_mere' },
        hi: { word: 'दादी', audioSuffix: 'daadi' }
    }, {
        en: 'the mother of your mother or father',
        hi: 'आपकी माँ या पिता की माँ',
        es: 'la madre de tu madre o de tu padre',
        fr: 'la mère de ta mère ou de ton père',
        ar: 'the mother of your mother or father',
        de: 'the mother of your mother or father'
    }),
    ...concept4('a1-family-grandfather', 'family', ['3-5', '6-7'], '👴', 'A1', {
        en: { word: 'grandfather' },
        es: { word: 'abuelo', gender: 'M', article: 'el' },
        fr: { word: 'grand-père', gender: 'M', article: 'le', audioSuffix: 'grand_pere' },
        hi: { word: 'दादा', audioSuffix: 'daada' }
    }, {
        en: 'the father of your mother or father',
        hi: 'आपकी माँ या पिता के पिता',
        es: 'el padre de tu madre o de tu padre',
        fr: 'le père de ta mère ou de ton père',
        ar: 'the father of your mother or father',
        de: 'the father of your mother or father'
    }),
    ...concept4('a1-family-baby', 'family', ['3-5', '6-7'], '👶', 'A1', {
        en: { word: 'baby' },
        es: { word: 'bebé', gender: 'M', article: 'el', audioSuffix: 'bebe' },
        fr: { word: 'bébé', gender: 'M', article: 'le', audioSuffix: 'bebe' },
        hi: { word: 'बच्चा', audioSuffix: 'bachcha' }
    }, {
        en: 'a very young child who cannot yet walk or talk',
        hi: 'वह बहुत छोटा बच्चा जो अभी चल या बोल नहीं सकता',
        es: 'un niño muy pequeño que aún no puede caminar ni hablar',
        fr: 'un très jeune enfant qui ne peut pas encore marcher ni parler',
        ar: 'a very young child who cannot yet walk or talk',
        de: 'a very young child who cannot yet walk or talk'
    }),
    ...concept4('a1-family-family', 'family', ['3-5', '6-7'], '👨‍👩‍👧‍👦', 'A1', {
        en: { word: 'family' },
        es: { word: 'familia', gender: 'F', article: 'la' },
        fr: { word: 'famille', gender: 'F', article: 'la' },
        hi: { word: 'परिवार', audioSuffix: 'parivaar' }
    }, {
        en: 'a group of people who love each other and live together',
        hi: 'प्यार करने वाले और एक साथ रहने वाले लोगों का समूह',
        es: 'un grupo de personas que se quieren y viven juntas',
        fr: "un groupe de personnes qui s'aiment et vivent ensemble",
        ar: 'a group of people who love each other and live together',
        de: 'a group of people who love each other and live together'
    }),
];
