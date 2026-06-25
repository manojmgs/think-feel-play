// @languagebee-mode
/**
 * LanguageBee — A2 Food Extended (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 5-7, 8-10
 * Set: a2-set1
 *
 * Extends A1 food-basics with everyday meal foods.
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const A2_FOOD_EXTENDED_WORDS: LangWord[] = [
    ...concept4('a2-food-bread', 'food-extended', ['6-7', '8-10'], '🍞', 'A2', {
        en: { word: 'bread' },
        es: { word: 'pan', gender: 'M', article: 'el' },
        fr: { word: 'pain', gender: 'M', article: 'le' },
        hi: { word: 'रोटी', audioSuffix: 'roti' }
    }, {
        en: 'a food made from baked dough that you eat with meals',
        hi: 'आटे को पकाकर बनाया जाने वाला खाना जो भोजन के साथ खाया जाता है',
        es: 'un alimento hecho de masa horneada que se come con las comidas',
        fr: 'un aliment fait de pâte cuite que l\'on mange avec les repas',
        ar: 'a food made from baked dough that you eat with meals',
        de: 'a food made from baked dough that you eat with meals'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-food-milk', 'food-extended', ['6-7', '8-10'], '🥛', 'A2', {
        en: { word: 'milk' },
        es: { word: 'leche', gender: 'F', article: 'la' },
        fr: { word: 'lait', gender: 'M', article: 'le' },
        hi: { word: 'दूध', audioSuffix: 'doodh' }
    }, {
        en: 'a white drink that comes from cows and is good for your bones',
        hi: 'सफेद पेय जो गाय से आता है और हड्डियों के लिए अच्छा है',
        es: 'una bebida blanca que viene de las vacas y es buena para los huesos',
        fr: 'une boisson blanche qui vient des vaches et est bonne pour les os',
        ar: 'a white drink that comes from cows and is good for your bones',
        de: 'a white drink that comes from cows and is good for your bones'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-food-juice', 'food-extended', ['6-7', '8-10'], '🥤', 'A2', {
        en: { word: 'juice' },
        es: { word: 'jugo', gender: 'M', article: 'el' },
        fr: { word: 'jus', gender: 'M', article: 'le' },
        hi: { word: 'जूस', audioSuffix: 'juice' }
    }, {
        en: 'a drink made by squeezing fruit',
        hi: 'फल निचोड़कर बनाया जाने वाला पेय',
        es: 'una bebida hecha exprimiendo frutas',
        fr: 'une boisson faite en pressant des fruits',
        ar: 'a drink made by squeezing fruit',
        de: 'a drink made by squeezing fruit'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-food-rice', 'food-extended', ['6-7', '8-10'], '🍚', 'A2', {
        en: { word: 'rice' },
        es: { word: 'arroz', gender: 'M', article: 'el' },
        fr: { word: 'riz', gender: 'M', article: 'le' },
        hi: { word: 'चावल', audioSuffix: 'chaawal' }
    }, {
        en: 'small white or brown grains that are cooked and eaten as a main meal',
        hi: 'छोटे सफेद या भूरे दाने जो पकाकर मुख्य भोजन के रूप में खाए जाते हैं',
        es: 'granos pequeños blancos o marrones que se cocinan y se comen como comida principal',
        fr: 'de petits grains blancs ou bruns qui sont cuits et mangés comme repas principal',
        ar: 'small white or brown grains that are cooked and eaten as a main meal',
        de: 'small white or brown grains that are cooked and eaten as a main meal'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-food-soup', 'food-extended', ['6-7', '8-10'], '🍲', 'A2', {
        en: { word: 'soup' },
        es: { word: 'sopa', gender: 'F', article: 'la' },
        fr: { word: 'soupe', gender: 'F', article: 'la' },
        hi: { word: 'सूप', audioSuffix: 'soup' }
    }, {
        en: 'a warm liquid food made by cooking vegetables or meat in water',
        hi: 'पानी में सब्जियाँ या मांस पकाकर बनाया जाने वाला गर्म तरल खाना',
        es: 'un alimento líquido caliente hecho cocinando verduras o carne en agua',
        fr: 'un aliment liquide chaud préparé en faisant cuire des légumes ou de la viande dans de l\'eau',
        ar: 'a warm liquid food made by cooking vegetables or meat in water',
        de: 'a warm liquid food made by cooking vegetables or meat in water'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-food-pasta', 'food-extended', ['6-7', '8-10'], '🍝', 'A2', {
        en: { word: 'pasta' },
        es: { word: 'pasta', gender: 'F', article: 'la' },
        fr: { word: 'pâtes', gender: 'F', article: 'les', audioSuffix: 'pates' },
        hi: { word: 'पास्ता', audioSuffix: 'pasta' }
    }, {
        en: 'an Italian food made from flour and water, like spaghetti or noodles',
        hi: 'आटे और पानी से बना इतालवी खाना, जैसे स्पेगेटी या नूडल्स',
        es: 'un alimento italiano hecho con harina y agua, como espaguetis o fideos',
        fr: 'un aliment italien fait de farine et d\'eau, comme les spaghettis ou les nouilles',
        ar: 'an Italian food made from flour and water, like spaghetti or noodles',
        de: 'an Italian food made from flour and water, like spaghetti or noodles'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-food-egg', 'food-extended', ['6-7', '8-10'], '🥚', 'A2', {
        en: { word: 'egg' },
        es: { word: 'huevo', gender: 'M', article: 'el' },
        fr: { word: 'œuf', gender: 'M', article: "l'", audioSuffix: 'oeuf' },
        hi: { word: 'अंडा', audioSuffix: 'anda' }
    }, {
        en: 'an oval food from a hen that can be boiled, fried, or scrambled',
        hi: 'मुर्गी से मिलने वाला अंडाकार खाना जिसे उबाला, तला या फेंटा जा सकता है',
        es: 'un alimento ovalado de una gallina que puede hervirse, freírse o revolvarse',
        fr: 'un aliment ovale d\'une poule qui peut être bouilli, frit ou brouillé',
        ar: 'an oval food from a hen that can be boiled, fried, or scrambled',
        de: 'an oval food from a hen that can be boiled, fried, or scrambled'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-food-cake', 'food-extended', ['6-7', '8-10'], '🎂', 'A2', {
        en: { word: 'cake' },
        es: { word: 'pastel', gender: 'M', article: 'el' },
        fr: { word: 'gâteau', gender: 'M', article: 'le', audioSuffix: 'gateau' },
        hi: { word: 'केक', audioSuffix: 'cake' }
    }, {
        en: 'a sweet baked food often eaten at celebrations',
        hi: 'उत्सवों पर अक्सर खाया जाने वाला मीठा पका हुआ खाना',
        es: 'un dulce horneado que se come a menudo en celebraciones',
        fr: 'un aliment sucré cuit souvent mangé lors des célébrations',
        ar: 'a sweet baked food often eaten at celebrations',
        de: 'a sweet baked food often eaten at celebrations'
    }, { setId: 'a2-set1' }),
];
