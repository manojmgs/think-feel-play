// @languagebee-mode
/**
 * LanguageBee — A1 Food Basics (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 3-5, 5-7
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from './helpers';
export const A1_FOOD_BASICS_WORDS: LangWord[] = [
    ...concept4('a1-food-apple', 'food-basics', ['3-5', '6-7'], '🍎', 'A1', {
        en: { word: 'apple' },
        es: { word: 'manzana', gender: 'F', article: 'la' },
        fr: { word: 'pomme', gender: 'F', article: 'la' },
        hi: { word: 'सेब', audioSuffix: 'seb' }
    }, {
        en: 'a round sweet fruit that can be red or green',
        hi: 'गोल मीठा फल जो लाल या हरा हो सकता है',
        es: 'una fruta redonda y dulce que puede ser roja o verde',
        fr: 'un fruit rond et sucré qui peut être rouge ou vert',
        ar: 'a round sweet fruit that can be red or green',
        de: 'a round sweet fruit that can be red or green'
    }),
    ...concept4('a1-food-banana', 'food-basics', ['3-5', '6-7'], '🍌', 'A1', {
        en: { word: 'banana' },
        es: { word: 'plátano', gender: 'M', article: 'el', audioSuffix: 'platano' },
        fr: { word: 'banane', gender: 'F', article: 'la' },
        hi: { word: 'केला', audioSuffix: 'kela' }
    }, {
        en: 'a long yellow curved fruit that you peel before eating',
        hi: 'पीला लंबा मुड़ा हुआ फल जो बंदरों को पसंद है',
        es: 'una fruta amarilla, larga y curva que se pela antes de comer',
        fr: 'un fruit jaune, long et courbé que les singes adorent',
        ar: 'a long yellow curved fruit that monkeys love',
        de: 'a long yellow curved fruit that monkeys love'
    }),
    ...concept4('a1-food-milk', 'food-basics', ['3-5', '6-7'], '🥛', 'A1', {
        en: { word: 'milk' },
        es: { word: 'leche', gender: 'F', article: 'la' },
        fr: { word: 'lait', gender: 'M', article: 'le' },
        hi: { word: 'दूध', audioSuffix: 'doodh' }
    }, {
        en: 'a white drink that comes from cows and is good for bones',
        hi: 'गायों से मिलने वाला सफेद पेय जो हड्डियों के लिए अच्छा है',
        es: 'una bebida blanca que viene de las vacas y es buena para los huesos',
        fr: 'une boisson blanche qui vient des vaches et est bonne pour les os',
        ar: 'a white drink that comes from cows and is good for bones',
        de: 'a white drink that comes from cows and is good for bones'
    }),
    ...concept4('a1-food-water', 'food-basics', ['3-5', '6-7'], '💧', 'A1', {
        en: { word: 'water' },
        es: { word: 'agua', gender: 'F', article: 'el' },
        fr: { word: 'eau', gender: 'F', article: "l'", audioSuffix: 'eau' },
        hi: { word: 'पानी', audioSuffix: 'paani' }
    }, {
        en: 'a clear liquid that we drink to stay alive and healthy',
        hi: 'साफ तरल पदार्थ जो हम जीवित और स्वस्थ रहने के लिए पीते हैं',
        es: 'un líquido transparente que bebemos para estar vivos y sanos',
        fr: 'un liquide transparent que nous buvons pour rester en vie et en bonne santé',
        ar: 'a clear liquid that we drink to stay alive and healthy',
        de: 'a clear liquid that we drink to stay alive and healthy'
    }),
    ...concept4('a1-food-bread', 'food-basics', ['3-5', '6-7'], '🍞', 'A1', {
        en: { word: 'bread' },
        es: { word: 'pan', gender: 'M', article: 'el' },
        fr: { word: 'pain', gender: 'M', article: 'le' },
        hi: { word: 'रोटी', audioSuffix: 'roti' }
    }, {
        en: 'a food made from flour that is baked in an oven',
        hi: 'आटे से बना खाना जो ओवन में पकाया जाता है',
        es: 'un alimento hecho con harina que se cuece en el horno',
        fr: 'un aliment fait de farine cuit dans un four',
        ar: 'a food made from flour that is baked in an oven',
        de: 'a food made from flour that is baked in an oven'
    }),
    ...concept4('a1-food-rice', 'food-basics', ['3-5', '6-7'], '🍚', 'A1', {
        en: { word: 'rice' },
        es: { word: 'arroz', gender: 'M', article: 'el' },
        fr: { word: 'riz', gender: 'M', article: 'le' },
        hi: { word: 'चावल', audioSuffix: 'chaaval' }
    }, {
        en: 'tiny white grains cooked in water and eaten all over the world',
        hi: 'छोटे सफेद दाने जो पानी में पकाकर दुनिया भर में खाए जाते हैं',
        es: 'pequeños granos blancos cocidos en agua que se comen en todo el mundo',
        fr: "de petits grains blancs cuits dans l'eau et mangés dans le monde entier",
        ar: 'tiny white grains cooked in water and eaten all over the world',
        de: 'tiny white grains cooked in water and eaten all over the world'
    }),
    ...concept4('a1-food-egg', 'food-basics', ['3-5', '6-7'], '🥚', 'A1', {
        en: { word: 'egg' },
        es: { word: 'huevo', gender: 'M', article: 'el' },
        fr: { word: 'œuf', gender: 'M', article: "l'", audioSuffix: 'oeuf' },
        hi: { word: 'अंडा', audioSuffix: 'anda' }
    }, {
        en: 'an oval food that comes from a hen',
        hi: 'मुर्गी से मिलने वाला अंडाकार खाना',
        es: 'un alimento ovalado que proviene de una gallina',
        fr: "un aliment ovale qui vient d'une poule",
        ar: 'an oval food that comes from a hen',
        de: 'an oval food that comes from a hen'
    }),
    ...concept4('a1-food-orange', 'food-basics', ['3-5', '6-7'], '🍊', 'A1', {
        en: { word: 'orange' },
        es: { word: 'naranja', gender: 'F', article: 'la' },
        fr: { word: 'orange', gender: 'F', article: "l'" },
        hi: { word: 'संतरा', audioSuffix: 'santra' }
    }, {
        en: 'a round citrus fruit that is sweet and juicy',
        hi: 'नारंगी रंग का गोल, रसीला फल',
        es: 'una fruta cítrica, redonda, dulce y con mucho zumo',
        fr: 'un fruit rond de couleur orange plein de jus',
        ar: 'a round orange fruit full of juice',
        de: 'a round orange fruit full of juice'
    }),
];
