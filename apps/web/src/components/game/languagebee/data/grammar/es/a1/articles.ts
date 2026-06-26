// @languagebee-mode
import type { GrammarConcept } from '../../../../types/languageBeeGrammar';

export const esA1Articles: GrammarConcept[] = [
  {
    schemaVersion: 1,
    conceptId: 'grammar-es-a1-articles',
    topic: 'articles',
    cefr: 'A1',
    targetLanguage: 'es',
    ageBands: [ '8-10', '11-13', '14-18' ],
    title: { en: 'Spanish articles', es: 'Artículos en español', fr: 'Articles espagnols', de: 'Spanische Artikel', hi: 'स्पैनिश आर्टिकल' },
    explanation: { en: 'Articles sit before thing words. Spanish uses el, la, los, las, un, una, unos, unas to match a single item or a group.', es: 'Los artículos van antes de las palabras de cosas. En español usamos el, la, los, las, un, una, unos, unas para una cosa o un grupo.', fr: 'Les articles se placent avant les mots des choses. En espagnol, el, la, los, las, un, una, unos, unas aident à parler d\'une chose ou d\'un groupe.', de: 'Artikel stehen vor Dingwörtern. Spanisch nutzt el, la, los, las, un, una, unos, unas für ein Ding oder eine Gruppe.', hi: 'आर्टिकल चीज़ों वाले शब्दों से पहले आते हैं। स्पैनिश में el, la, los, las, un, una, unos, unas एक चीज़ या समूह के साथ मिलते हैं।' },
    examples: [
      { id: 'ex-1', target: 'El libro está en la mesa.' },
      { id: 'ex-2', target: 'La casa es grande.' },
      { id: 'ex-3', target: 'Los gatos duermen.' },
      { id: 'ex-4', target: 'Unas flores son rojas.' },
    ],
    practice: [
      { id: 'articles-1',  prompt: { en: 'Choose the article for: ____ libro está aquí.', es: 'Elige el artículo para: ____ libro está aquí.', fr: 'Choisis l\'article pour : ____ libro está aquí.', de: 'Wähle den Artikel für: ____ libro está aquí.', hi: 'इसके लिए आर्टिकल चुनें: ____ libro está aquí.' }, answer: 'El', distractors: ['La', 'Los'], mistakeType: 'gender-article' },
      { id: 'articles-2',  prompt: { en: 'Choose the article for: Tengo ____ perro pequeño.', es: 'Elige el artículo para: Tengo ____ perro pequeño.', fr: 'Choisis l\'article pour : Tengo ____ perro pequeño.', de: 'Wähle den Artikel für: Tengo ____ perro pequeño.', hi: 'इसके लिए आर्टिकल चुनें: Tengo ____ perro pequeño.' }, answer: 'un', distractors: ['una', 'unos'], mistakeType: 'recall' },
      { id: 'articles-3',  prompt: { en: 'Choose the article for: ____ sillas son azules.', es: 'Elige el artículo para: ____ sillas son azules.', fr: 'Choisis l\'article pour : ____ sillas son azules.', de: 'Wähle den Artikel für: ____ sillas son azules.', hi: 'इसके लिए आर्टिकल चुनें: ____ sillas son azules.' }, answer: 'Las', distractors: ['El', 'La', 'Los'], mistakeType: 'gender-article' },
      { id: 'articles-4',  prompt: { en: 'Choose the article that fits before the thing word: Quiero ____ lápiz.', es: 'Elige el artículo que va antes de la palabra: Quiero ____ lápiz.', fr: 'Choisis l\'article placé avant le mot : Quiero ____ lápiz.', de: 'Wähle den Artikel vor dem Dingwort: Quiero ____ lápiz.', hi: 'चीज़ वाले शब्द से पहले आने वाला आर्टिकल चुनें: Quiero ____ lápiz.' }, answer: 'un', distractors: ['lápiz un', 'el lápiz'], mistakeType: 'word-order' },
      { id: 'articles-5',  prompt: { en: 'Choose the article for: Veo ____ mochila roja.', es: 'Elige el artículo para: Veo ____ mochila roja.', fr: 'Choisis l\'article pour : Veo ____ mochila roja.', de: 'Wähle den Artikel für: Veo ____ mochila roja.', hi: 'इसके लिए आर्टिकल चुनें: Veo ____ mochila roja.' }, answer: 'una', distractors: ['un', 'unos'], mistakeType: 'gender-article' },
      { id: 'articles-6',  prompt: { en: 'Choose the article for: ____ ventanas están abiertas.', es: 'Elige el artículo para: ____ ventanas están abiertas.', fr: 'Choisis l\'article pour : ____ ventanas están abiertas.', de: 'Wähle den Artikel für: ____ ventanas están abiertas.', hi: 'इसके लिए आर्टिकल चुनें: ____ ventanas están abiertas.' }, answer: 'Las', distractors: ['La', 'Los'], mistakeType: 'gender-article' },
      { id: 'articles-7',  prompt: { en: 'Choose the article for: ____ mapa está en clase.', es: 'Elige el artículo para: ____ mapa está en clase.', fr: 'Choisis l\'article pour : ____ mapa está en clase.', de: 'Wähle den Artikel für: ____ mapa está en clase.', hi: 'इसके लिए आर्टिकल चुनें: ____ mapa está en clase.' }, answer: 'El', distractors: ['La', 'Unos', 'Las'], mistakeType: 'gender-article' },
      { id: 'articles-8',  prompt: { en: 'Choose the article for: Hay ____ zapatos en la puerta.', es: 'Elige el artículo para: Hay ____ zapatos en la puerta.', fr: 'Choisis l\'article pour : Hay ____ zapatos en la puerta.', de: 'Wähle den Artikel für: Hay ____ zapatos en la puerta.', hi: 'इसके लिए आर्टिकल चुनें: Hay ____ zapatos en la puerta.' }, answer: 'unos', distractors: ['un', 'una'], mistakeType: 'recall' },
      { id: 'articles-9',  prompt: { en: 'Choose the article for: Comemos ____ manzanas verdes.', es: 'Elige el artículo para: Comemos ____ manzanas verdes.', fr: 'Choisis l\'article pour : Comemos ____ manzanas verdes.', de: 'Wähle den Artikel für: Comemos ____ manzanas verdes.', hi: 'इसके लिए आर्टिकल चुनें: Comemos ____ manzanas verdes.' }, answer: 'unas', distractors: ['una', 'unos'], mistakeType: 'gender-article' },
      { id: 'articles-10', prompt: { en: 'Choose the article that fits before the thing word: Me gusta ____ música.', es: 'Elige el artículo que va antes de la palabra: Me gusta ____ música.', fr: 'Choisis l\'article placé avant le mot : Me gusta ____ música.', de: 'Wähle den Artikel vor dem Dingwort: Me gusta ____ música.', hi: 'चीज़ वाले शब्द से पहले आने वाला आर्टिकल चुनें: Me gusta ____ música.' }, answer: 'la', distractors: ['música la', 'el'], mistakeType: 'word-order' },
    ],
  },
];