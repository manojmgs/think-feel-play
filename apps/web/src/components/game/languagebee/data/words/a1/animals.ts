// @languagebee-mode
/**
 * LanguageBee — A1 Animals (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 3-5, 5-7
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from './helpers';
export const A1_ANIMALS_WORDS: LangWord[] = [
    ...concept4('a1-animal-cat', 'animals', ['3-5', '5-7'], '🐱', 'A1', {
        en: { word: 'cat' },
        es: { word: 'gato', gender: 'M', article: 'el' },
        fr: { word: 'chat', gender: 'M', article: 'le' },
        hi: { word: 'बिल्ली', audioSuffix: 'billi' }
    }, {
        en: 'a soft furry animal that says meow',
        hi: 'म्याऊ बोलने वाला मुलायम जानवर',
        es: 'un animal suave y peludo que dice miau',
        fr: 'un animal doux et poilu qui dit miaou',
        ar: 'a soft furry animal that says meow',
        de: 'a soft furry animal that says meow'
    }),
    ...concept4('a1-animal-dog', 'animals', ['3-5', '5-7'], '🐶', 'A1', {
        en: { word: 'dog' },
        es: { word: 'perro', gender: 'M', article: 'el' },
        fr: { word: 'chien', gender: 'M', article: 'le' },
        hi: { word: 'कुत्ता', audioSuffix: 'kutta' }
    }, {
        en: 'a friendly animal that barks and wags its tail',
        hi: 'भौंकने और पूंछ हिलाने वाला प्यारा जानवर',
        es: 'un animal amistoso que ladra y mueve la cola',
        fr: 'un animal amical qui aboie et remue la queue',
        ar: 'a friendly animal that barks and wags its tail',
        de: 'a friendly animal that barks and wags its tail'
    }),
    ...concept4('a1-animal-bird', 'animals', ['3-5', '5-7'], '🐦', 'A1', {
        en: { word: 'bird' },
        es: { word: 'pájaro', gender: 'M', article: 'el', audioSuffix: 'pajaro' },
        fr: { word: 'oiseau', gender: 'M', article: "l'" },
        hi: { word: 'चिड़िया', audioSuffix: 'chidiya' }
    }, {
        en: 'an animal with wings that can fly',
        hi: 'पंखों से उड़ने वाला जानवर',
        es: 'un animal con alas que puede volar',
        fr: 'un animal avec des ailes qui peut voler',
        ar: 'an animal with wings that can fly',
        de: 'an animal with wings that can fly'
    }),
    ...concept4('a1-animal-fish', 'animals', ['3-5', '5-7'], '🐟', 'A1', {
        en: { word: 'fish' },
        es: { word: 'pez', gender: 'M', article: 'el' },
        fr: { word: 'poisson', gender: 'M', article: 'le' },
        hi: { word: 'मछली', audioSuffix: 'machhli' }
    }, {
        en: 'an animal that lives in water and breathes through gills',
        hi: 'पानी में रहने और गलफड़ों से सांस लेने वाला जानवर',
        es: 'un animal que vive en el agua y respira con branquias',
        fr: "un animal qui vit dans l'eau et respire par des branchies",
        ar: 'an animal that lives in water and breathes through gills',
        de: 'an animal that lives in water and breathes through gills'
    }),
    ...concept4('a1-animal-rabbit', 'animals', ['3-5', '5-7'], '🐰', 'A1', {
        en: { word: 'rabbit' },
        es: { word: 'conejo', gender: 'M', article: 'el' },
        fr: { word: 'lapin', gender: 'M', article: 'le' },
        hi: { word: 'खरगोश', audioSuffix: 'khargosh' }
    }, {
        en: 'a small animal with long ears that hops',
        hi: 'लंबे कानों वाला छोटा उछलने वाला जानवर',
        es: 'un animal pequeño con orejas largas que salta',
        fr: 'un petit animal avec de longues oreilles qui saute',
        ar: 'a small animal with long ears that hops',
        de: 'a small animal with long ears that hops'
    }),
    ...concept4('a1-animal-elephant', 'animals', ['3-5', '5-7'], '🐘', 'A1', {
        en: { word: 'elephant' },
        es: { word: 'elefante', gender: 'M', article: 'el' },
        fr: { word: 'éléphant', gender: 'M', article: "l'", audioSuffix: 'elephant' },
        hi: { word: 'हाथी', audioSuffix: 'haathi' }
    }, {
        en: 'a very large animal with a long trunk and big ears',
        hi: 'लंबी सूंड और बड़े कानों वाला विशाल जानवर',
        es: 'un animal muy grande con una trompa larga y orejas grandes',
        fr: 'un très grand animal avec une longue trompe et de grandes oreilles',
        ar: 'a very large animal with a long trunk and big ears',
        de: 'a very large animal with a long trunk and big ears'
    }),
    ...concept4('a1-animal-lion', 'animals', ['3-5', '5-7'], '🦁', 'A1', {
        en: { word: 'lion' },
        es: { word: 'león', gender: 'M', article: 'el', audioSuffix: 'leon' },
        fr: { word: 'lion', gender: 'M', article: 'le' },
        hi: { word: 'शेर', audioSuffix: 'sher' }
    }, {
        en: 'a large wild cat called the king of the jungle',
        hi: 'जंगल का राजा कहलाने वाला बड़ा जंगली बिल्ली',
        es: 'un gran felino salvaje llamado el rey de la jungla',
        fr: 'un grand félin sauvage appelé le roi de la jungle',
        ar: 'a large wild cat called the king of the jungle',
        de: 'a large wild cat called the king of the jungle'
    }),
    ...concept4('a1-animal-butterfly', 'animals', ['3-5', '5-7'], '🦋', 'A1', {
        en: { word: 'butterfly' },
        es: { word: 'mariposa', gender: 'F', article: 'la' },
        fr: { word: 'papillon', gender: 'M', article: 'le' },
        hi: { word: 'तितली', audioSuffix: 'titli' }
    }, {
        en: 'a beautiful insect with colourful wings',
        hi: 'रंगीन पंखों वाला सुंदर कीड़ा',
        es: 'un hermoso insecto con alas de colores',
        fr: 'un bel insecte avec des ailes colorées',
        ar: 'a beautiful insect with colourful wings',
        de: 'a beautiful insect with colourful wings'
    }),
];
