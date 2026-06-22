// @languagebee-mode
/**
 * LanguageBee — A1 Colours (8 concepts × 4 languages = 32 entries)
 *
 * Languages: English (en) | Spanish (es) | French (fr) | Hindi (hi)
 * Age bands: 3-5, 5-7 (A1 is also accessible to all older bands for review)
 *
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from './helpers';
export const A1_COLOURS_WORDS: LangWord[] = [
    ...concept4('a1-colour-red', 'colours', ['3-5', '5-7'], '🔴', 'A1', {
        en: { word: 'red' },
        es: { word: 'rojo', gender: 'M', article: 'el' },
        fr: { word: 'rouge' },
        hi: { word: 'लाल', audioSuffix: 'laal' }
    }, {
        en: 'the colour of fire and apples',
        hi: 'आग और सेब का रंग',
        es: 'el color del fuego y las manzanas',
        fr: 'la couleur du feu et des pommes',
        ar: 'the colour of fire and apples',
        de: 'the colour of fire and apples'
    }),
    ...concept4('a1-colour-blue', 'colours', ['3-5', '5-7'], '🔵', 'A1', {
        en: { word: 'blue' },
        es: { word: 'azul' },
        fr: { word: 'bleu', gender: 'M' },
        hi: { word: 'नीला', audioSuffix: 'neela' }
    }, {
        en: 'the colour of the sky and the sea',
        hi: 'आकाश और समुद्र का रंग',
        es: 'el color del cielo y del mar',
        fr: 'la couleur du ciel et de la mer',
        ar: 'the colour of the sky and the sea',
        de: 'the colour of the sky and the sea'
    }),
    ...concept4('a1-colour-yellow', 'colours', ['3-5', '5-7'], '🟡', 'A1', {
        en: { word: 'yellow' },
        es: { word: 'amarillo', gender: 'M' },
        fr: { word: 'jaune' },
        hi: { word: 'पीला', audioSuffix: 'peela' }
    }, {
        en: 'the colour of the sun and bananas',
        hi: 'सूरज और केलों का रंग',
        es: 'el color del sol y los plátanos',
        fr: 'la couleur du soleil et des bananes',
        ar: 'the colour of the sun and bananas',
        de: 'the colour of the sun and bananas'
    }),
    ...concept4('a1-colour-green', 'colours', ['3-5', '5-7'], '🟢', 'A1', {
        en: { word: 'green' },
        es: { word: 'verde' },
        fr: { word: 'vert', gender: 'M' },
        hi: { word: 'हरा', audioSuffix: 'hara' }
    }, {
        en: 'the colour of grass and leaves',
        hi: 'घास और पत्तियों का रंग',
        es: 'el color de la hierba y las hojas',
        fr: "la couleur de l'herbe et des feuilles",
        ar: 'the colour of grass and leaves',
        de: 'the colour of grass and leaves'
    }),
    ...concept4('a1-colour-white', 'colours', ['3-5', '5-7'], '⚪', 'A1', {
        en: { word: 'white' },
        es: { word: 'blanco', gender: 'M' },
        fr: { word: 'blanc', gender: 'M' },
        hi: { word: 'सफ़ेद', audioSuffix: 'safed' }
    }, {
        en: 'the colour of snow and clouds',
        hi: 'बर्फ और बादलों का रंग',
        es: 'el color de la nieve y las nubes',
        fr: 'la couleur de la neige et des nuages',
        ar: 'the colour of snow and clouds',
        de: 'the colour of snow and clouds'
    }),
    ...concept4('a1-colour-black', 'colours', ['3-5', '5-7'], '⚫', 'A1', {
        en: { word: 'black' },
        es: { word: 'negro', gender: 'M' },
        fr: { word: 'noir', gender: 'M' },
        hi: { word: 'काला', audioSuffix: 'kaala' }
    }, {
        en: 'the colour of night and coal',
        hi: 'रात और कोयले का रंग',
        es: 'el color de la noche y el carbón',
        fr: 'la couleur de la nuit et du charbon',
        ar: 'the colour of night and coal',
        de: 'the colour of night and coal'
    }),
    ...concept4('a1-colour-orange', 'colours', ['3-5', '5-7'], '🟠', 'A1', {
        en: { word: 'orange' },
        es: { word: 'naranja' },
        fr: { word: 'orange' },
        hi: { word: 'नारंगी', audioSuffix: 'narangi' }
    }, {
        en: 'the colour of oranges and carrots',
        hi: 'संतरे और गाजर का रंग',
        es: 'el color de las naranjas y las zanahorias',
        fr: 'la couleur des oranges et des carottes',
        ar: 'the colour of oranges and carrots',
        de: 'the colour of oranges and carrots'
    }),
    ...concept4('a1-colour-pink', 'colours', ['3-5', '5-7'], '🩷', 'A1', {
        en: { word: 'pink' },
        es: { word: 'rosa' },
        fr: { word: 'rose' },
        hi: { word: 'गुलाबी', audioSuffix: 'gulaabi' }
    }, {
        en: 'a soft, light red colour like roses',
        hi: 'गुलाब जैसा हल्का लाल रंग',
        es: 'un color rojo suave como las rosas',
        fr: 'une couleur rouge douce comme les roses',
        ar: 'a soft, light red colour like roses',
        de: 'a soft, light red colour like roses'
    }),
];
