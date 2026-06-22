// @languagebee-mode
/**
 * LanguageBee — A2 Home (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 5-7, 8-10
 * Set: a2-set1
 *
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const A2_HOME_WORDS: LangWord[] = [
    ...concept4('a2-home-door', 'home', ['5-7', '8-10'], '🚪', 'A2', {
        en: { word: 'door' },
        es: { word: 'puerta', gender: 'F', article: 'la' },
        fr: { word: 'porte', gender: 'F', article: 'la' },
        hi: { word: 'दरवाज़ा', audioSuffix: 'darwaza' }
    }, {
        en: 'a flat panel that opens and closes to let you enter or leave a room',
        hi: 'एक सपाट पट्टिका जो खुलती और बंद होती है, कमरे में प्रवेश करने या निकलने के लिए',
        es: 'un panel plano que se abre y cierra para entrar o salir de una habitación',
        fr: 'un panneau plat qui s\'ouvre et se ferme pour entrer ou sortir d\'une pièce',
        ar: 'a flat panel that opens and closes to let you enter or leave a room',
        de: 'a flat panel that opens and closes to let you enter or leave a room'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-home-window', 'home', ['5-7', '8-10'], '🪟', 'A2', {
        en: { word: 'window' },
        es: { word: 'ventana', gender: 'F', article: 'la' },
        fr: { word: 'fenêtre', gender: 'F', article: 'la', audioSuffix: 'fenetre' },
        hi: { word: 'खिड़की', audioSuffix: 'khidki' }
    }, {
        en: 'a clear opening in a wall that lets in light and air',
        hi: 'दीवार में एक साफ़ खुलावट जो रोशनी और हवा अंदर आने देती है',
        es: 'una abertura transparente en una pared que deja entrar luz y aire',
        fr: 'une ouverture transparente dans un mur qui laisse entrer la lumière et l\'air',
        ar: 'a clear opening in a wall that lets in light and air',
        de: 'a clear opening in a wall that lets in light and air'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-home-table', 'home', ['5-7', '8-10'], '🪑', 'A2', {
        en: { word: 'table' },
        es: { word: 'mesa', gender: 'F', article: 'la' },
        fr: { word: 'table', gender: 'F', article: 'la' },
        hi: { word: 'मेज़', audioSuffix: 'mez' }
    }, {
        en: 'a flat surface on legs used for eating, working, or placing things',
        hi: 'पैरों पर एक सपाट सतह जिसका उपयोग खाना खाने, काम करने या चीज़ें रखने के लिए होता है',
        es: 'una superficie plana sobre patas usada para comer, trabajar o poner cosas',
        fr: 'une surface plate sur des pieds utilisée pour manger, travailler ou poser des choses',
        ar: 'a flat surface on legs used for eating, working, or placing things',
        de: 'a flat surface on legs used for eating, working, or placing things'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-home-chair', 'home', ['5-7', '8-10'], '🪑', 'A2', {
        en: { word: 'chair' },
        es: { word: 'silla', gender: 'F', article: 'la' },
        fr: { word: 'chaise', gender: 'F', article: 'la' },
        hi: { word: 'कुर्सी', audioSuffix: 'kursi' }
    }, {
        en: 'a seat with a back that one person sits on',
        hi: 'पीठ के सहारे वाली एक सीट जिस पर एक व्यक्ति बैठता है',
        es: 'un asiento con respaldo en el que se sienta una persona',
        fr: 'un siège avec un dossier sur lequel une personne s\'assoit',
        ar: 'a seat with a back that one person sits on',
        de: 'a seat with a back that one person sits on'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-home-bed', 'home', ['5-7', '8-10'], '🛏️', 'A2', {
        en: { word: 'bed' },
        es: { word: 'cama', gender: 'F', article: 'la' },
        fr: { word: 'lit', gender: 'M', article: 'le' },
        hi: { word: 'बिस्तर', audioSuffix: 'bistar' }
    }, {
        en: 'a piece of furniture you sleep on at night',
        hi: 'फर्नीचर का एक टुकड़ा जिस पर आप रात को सोते हैं',
        es: 'un mueble en el que duermes por la noche',
        fr: 'un meuble sur lequel tu dors la nuit',
        ar: 'a piece of furniture you sleep on at night',
        de: 'a piece of furniture you sleep on at night'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-home-kitchen', 'home', ['5-7', '8-10'], '🍳', 'A2', {
        en: { word: 'kitchen' },
        es: { word: 'cocina', gender: 'F', article: 'la' },
        fr: { word: 'cuisine', gender: 'F', article: 'la' },
        hi: { word: 'रसोई', audioSuffix: 'rasoi' }
    }, {
        en: 'the room in a house where food is cooked',
        hi: 'घर का वह कमरा जहाँ खाना पकाया जाता है',
        es: 'la habitación de una casa donde se cocina la comida',
        fr: 'la pièce d\'une maison où la nourriture est cuisinée',
        ar: 'the room in a house where food is cooked',
        de: 'the room in a house where food is cooked'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-home-bathroom', 'home', ['5-7', '8-10'], '🚿', 'A2', {
        en: { word: 'bathroom' },
        es: { word: 'baño', gender: 'M', article: 'el', audioSuffix: 'banio' },
        fr: { word: 'salle de bain', gender: 'F', article: 'la', audioSuffix: 'salle_de_bain' },
        hi: { word: 'बाथरूम', audioSuffix: 'bathroom' }
    }, {
        en: 'the room in a house with a shower or bath, and a sink',
        hi: 'घर का वह कमरा जिसमें शॉवर या बाथटब और वॉशबेसिन होता है',
        es: 'la habitación de una casa con una ducha o bañera, y un lavabo',
        fr: 'la pièce d\'une maison avec une douche ou une baignoire, et un lavabo',
        ar: 'the room in a house with a shower or bath, and a sink',
        de: 'the room in a house with a shower or bath, and a sink'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-home-garden', 'home', ['5-7', '8-10'], '🌻', 'A2', {
        en: { word: 'garden' },
        es: { word: 'jardín', gender: 'M', article: 'el', audioSuffix: 'jardin' },
        fr: { word: 'jardin', gender: 'M', article: 'le' },
        hi: { word: 'बगीचा', audioSuffix: 'bageeecha' }
    }, {
        en: 'an outdoor area next to a house where plants and flowers grow',
        hi: 'घर के पास बाहरी क्षेत्र जहाँ पौधे और फूल उगते हैं',
        es: 'un área al aire libre junto a una casa donde crecen plantas y flores',
        fr: 'une zone extérieure à côté d\'une maison où poussent des plantes et des fleurs',
        ar: 'an outdoor area next to a house where plants and flowers grow',
        de: 'an outdoor area next to a house where plants and flowers grow'
    }, { setId: 'a2-set1' }),
];
