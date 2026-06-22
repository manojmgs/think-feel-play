// @languagebee-mode
/**
 * LanguageBee — A1 Numbers (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 3-5, 5-7
 *
 * NOTE: Spanish/French cardinal numbers do NOT take definite articles
 * when used as standalone vocabulary items (removed in compliance fix April 2026).
 * French 'un' retains gender: M, because French has un/une distinction.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from './helpers';
export const A1_NUMBERS_WORDS: LangWord[] = [
    ...concept4('a1-num-one', 'numbers', ['3-5', '5-7'], '1️⃣', 'A1', {
        en: { word: 'one' },
        es: { word: 'uno' },
        fr: { word: 'un', gender: 'M' },
        hi: { word: 'एक', audioSuffix: 'ek' }
    }, {
        en: 'the very first number, 1',
        hi: 'पहली संख्या, 1',
        es: 'el primer número, 1',
        fr: 'le tout premier nombre, 1',
        ar: 'the very first number, 1',
        de: 'the very first number, 1'
    }),
    ...concept4('a1-num-two', 'numbers', ['3-5', '5-7'], '2️⃣', 'A1', {
        en: { word: 'two' },
        es: { word: 'dos' },
        fr: { word: 'deux' },
        hi: { word: 'दो', audioSuffix: 'do' }
    }, {
        en: 'one more than one, 2',
        hi: 'एक से एक अधिक, 2',
        es: 'uno más que uno, 2',
        fr: 'un de plus que un, 2',
        ar: 'one more than one, 2',
        de: 'one more than one, 2'
    }),
    ...concept4('a1-num-three', 'numbers', ['3-5', '5-7'], '3️⃣', 'A1', {
        en: { word: 'three' },
        es: { word: 'tres' },
        fr: { word: 'trois' },
        hi: { word: 'तीन', audioSuffix: 'teen' }
    }, {
        en: 'the count of wheels on a tricycle, 3',
        hi: 'तिपहिया साइकिल के पहियों की संख्या, 3',
        es: 'el número de ruedas de un triciclo, 3',
        fr: "le nombre de roues d'un tricycle, 3",
        ar: 'the count of wheels on a tricycle, 3',
        de: 'the count of wheels on a tricycle, 3'
    }),
    ...concept4('a1-num-four', 'numbers', ['3-5', '5-7'], '4️⃣', 'A1', {
        en: { word: 'four' },
        es: { word: 'cuatro' },
        fr: { word: 'quatre' },
        hi: { word: 'चार', audioSuffix: 'chaar' }
    }, {
        en: 'the count of legs on a dog, 4',
        hi: 'कुत्ते के पैरों की संख्या, 4',
        es: 'el número de patas de un perro, 4',
        fr: "le nombre de pattes d'un chien, 4",
        ar: 'the count of legs on a dog, 4',
        de: 'the count of legs on a dog, 4'
    }),
    ...concept4('a1-num-five', 'numbers', ['3-5', '5-7'], '5️⃣', 'A1', {
        en: { word: 'five' },
        es: { word: 'cinco' },
        fr: { word: 'cinq' },
        hi: { word: 'पाँच', audioSuffix: 'paanch' }
    }, {
        en: 'the count of fingers on one hand, 5',
        hi: 'एक हाथ की उंगलियों की संख्या, 5',
        es: 'el número de dedos en una mano, 5',
        fr: 'le nombre de doigts sur une main, 5',
        ar: 'the count of fingers on one hand, 5',
        de: 'the count of fingers on one hand, 5'
    }),
    ...concept4('a1-num-six', 'numbers', ['3-5', '5-7'], '6️⃣', 'A1', {
        en: { word: 'six' },
        es: { word: 'seis' },
        fr: { word: 'six' },
        hi: { word: 'छह', audioSuffix: 'chhah' }
    }, {
        en: 'one more than five, 6',
        hi: 'पाँच से एक अधिक, 6',
        es: 'uno más que cinco, 6',
        fr: 'un de plus que cinq, 6',
        ar: 'one more than five, 6',
        de: 'one more than five, 6'
    }),
    ...concept4('a1-num-seven', 'numbers', ['3-5', '5-7'], '7️⃣', 'A1', {
        en: { word: 'seven' },
        es: { word: 'siete' },
        fr: { word: 'sept' },
        hi: { word: 'सात', audioSuffix: 'saat' }
    }, {
        en: 'the count of colours in a rainbow, 7',
        hi: 'इंद्रधनुष के रंगों की संख्या, 7',
        es: 'el número de colores del arcoíris, 7',
        fr: "le nombre de couleurs dans un arc-en-ciel, 7",
        ar: 'the count of colours in a rainbow, 7',
        de: 'the count of colours in a rainbow, 7'
    }),
    ...concept4('a1-num-eight', 'numbers', ['3-5', '5-7'], '8️⃣', 'A1', {
        en: { word: 'eight' },
        es: { word: 'ocho' },
        fr: { word: 'huit' },
        hi: { word: 'आठ', audioSuffix: 'aath' }
    }, {
        en: 'the count of legs on a spider, 8',
        hi: 'मकड़ी के पैरों की संख्या, 8',
        es: 'el número de patas de una araña, 8',
        fr: "le nombre de pattes d'une araignée, 8",
        ar: 'the count of legs on a spider, 8',
        de: 'the count of legs on a spider, 8'
    }),
];
