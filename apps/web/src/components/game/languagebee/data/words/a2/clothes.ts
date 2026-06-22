// @languagebee-mode
/**
 * LanguageBee — A2 Clothes (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 5-7, 8-10
 * Set: a2-set1
 *
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const A2_CLOTHES_WORDS: LangWord[] = [
    ...concept4('a2-clothes-shirt', 'clothes', ['5-7', '8-10'], '👕', 'A2', {
        en: { word: 'shirt' },
        es: { word: 'camisa', gender: 'F', article: 'la' },
        fr: { word: 'chemise', gender: 'F', article: 'la' },
        hi: { word: 'कमीज़', audioSuffix: 'kameez' }
    }, {
        en: 'a piece of clothing you wear on your upper body',
        hi: 'ऊपरी शरीर पर पहना जाने वाला कपड़ा',
        es: 'una prenda de ropa que usas en la parte superior del cuerpo',
        fr: 'un vêtement que tu portes sur la partie supérieure du corps',
        ar: 'a piece of clothing you wear on your upper body',
        de: 'a piece of clothing you wear on your upper body'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-clothes-shoes', 'clothes', ['5-7', '8-10'], '👟', 'A2', {
        en: { word: 'shoes' },
        es: { word: 'zapatos', gender: 'M', article: 'los' },
        fr: { word: 'chaussures', gender: 'F', article: 'les' },
        hi: { word: 'जूते', audioSuffix: 'joote' }
    }, {
        en: 'coverings for your feet that you wear outside',
        hi: 'बाहर पहनने के लिए पैरों पर लगाया जाने वाला आवरण',
        es: 'cubiertas para los pies que usas al salir',
        fr: 'des couvertures pour tes pieds que tu portes à l\'extérieur',
        ar: 'coverings for your feet that you wear outside',
        de: 'coverings for your feet that you wear outside'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-clothes-hat', 'clothes', ['5-7', '8-10'], '🧢', 'A2', {
        en: { word: 'hat' },
        es: { word: 'sombrero', gender: 'M', article: 'el' },
        fr: { word: 'chapeau', gender: 'M', article: 'le' },
        hi: { word: 'टोपी', audioSuffix: 'topi' }
    }, {
        en: 'something you wear on your head to protect from sun or cold',
        hi: 'सिर पर धूप या ठंड से बचाने के लिए पहना जाने वाला',
        es: 'algo que usas en la cabeza para protegerte del sol o el frío',
        fr: 'quelque chose que tu mets sur la tête pour te protéger du soleil ou du froid',
        ar: 'something you wear on your head to protect from sun or cold',
        de: 'something you wear on your head to protect from sun or cold'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-clothes-jacket', 'clothes', ['5-7', '8-10'], '🧥', 'A2', {
        en: { word: 'jacket' },
        es: { word: 'chaqueta', gender: 'F', article: 'la' },
        fr: { word: 'veste', gender: 'F', article: 'la' },
        hi: { word: 'जैकेट', audioSuffix: 'jacket' }
    }, {
        en: 'a short coat worn for warmth or style',
        hi: 'गर्मी या फैशन के लिए पहना जाने वाला छोटा कोट',
        es: 'un abrigo corto que se usa para abrigarse o como moda',
        fr: 'un manteau court porté pour se tenir chaud ou faire beau',
        ar: 'a short coat worn for warmth or style',
        de: 'a short coat worn for warmth or style'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-clothes-trousers', 'clothes', ['5-7', '8-10'], '👖', 'A2', {
        en: { word: 'trousers' },
        es: { word: 'pantalones', gender: 'M', article: 'los' },
        fr: { word: 'pantalon', gender: 'M', article: 'le' },
        hi: { word: 'पतलून', audioSuffix: 'patlaoon' }
    }, {
        en: 'a piece of clothing that covers both your legs',
        hi: 'दोनों पैरों को ढकने वाला कपड़ा',
        es: 'una prenda de ropa que cubre ambas piernas',
        fr: 'un vêtement qui couvre tes deux jambes',
        ar: 'a piece of clothing that covers both your legs',
        de: 'a piece of clothing that covers both your legs'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-clothes-dress', 'clothes', ['5-7', '8-10'], '👗', 'A2', {
        en: { word: 'dress' },
        es: { word: 'vestido', gender: 'M', article: 'el' },
        fr: { word: 'robe', gender: 'F', article: 'la' },
        hi: { word: 'फ्रॉक', audioSuffix: 'frock' }
    }, {
        en: 'a piece of clothing that covers the body and hangs down',
        hi: 'शरीर को ढकने और नीचे लटकने वाला एक पहनावा',
        es: 'una prenda de ropa que cubre el cuerpo y cuelga hacia abajo',
        fr: 'un vêtement qui couvre le corps et tombe vers le bas',
        ar: 'a piece of clothing that covers the body and hangs down',
        de: 'a piece of clothing that covers the body and hangs down'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-clothes-socks', 'clothes', ['5-7', '8-10'], '🧦', 'A2', {
        en: { word: 'socks' },
        es: { word: 'calcetines', gender: 'M', article: 'los' },
        fr: { word: 'chaussettes', gender: 'F', article: 'les' },
        hi: { word: 'मोज़े', audioSuffix: 'mozay' }
    }, {
        en: 'soft coverings for your feet worn inside shoes',
        hi: 'जूतों के अंदर पहने जाने वाले नरम आवरण',
        es: 'cubiertas suaves para los pies que se usan dentro de los zapatos',
        fr: 'des couvertures douces pour tes pieds portées dans les chaussures',
        ar: 'soft coverings for your feet worn inside shoes',
        de: 'soft coverings for your feet worn inside shoes'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-clothes-scarf', 'clothes', ['5-7', '8-10'], '🧣', 'A2', {
        en: { word: 'scarf' },
        es: { word: 'bufanda', gender: 'F', article: 'la' },
        fr: { word: 'écharpe', gender: 'F', article: "l'", audioSuffix: 'echarpe' },
        hi: { word: 'स्कार्फ़', audioSuffix: 'scarf' }
    }, {
        en: 'a long strip of cloth worn around your neck to keep warm',
        hi: 'गर्दन के चारों ओर गर्मी के लिए लपेटा जाने वाला लंबा कपड़ा',
        es: 'una tira larga de tela que se lleva alrededor del cuello para abrigarse',
        fr: 'une longue bande de tissu portée autour du cou pour se tenir chaud',
        ar: 'a long strip of cloth worn around your neck to keep warm',
        de: 'a long strip of cloth worn around your neck to keep warm'
    }, { setId: 'a2-set1' }),
];
