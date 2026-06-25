// @languagebee-mode
/**
 * LanguageBee — A2 School (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 5-7, 8-10
 * Set: a2-set1
 *
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const A2_SCHOOL_WORDS: LangWord[] = [
    ...concept4('a2-school-pencil', 'school', ['6-7', '8-10'], '✏️', 'A2', {
        en: { word: 'pencil' },
        es: { word: 'lápiz', gender: 'M', article: 'el', audioSuffix: 'lapiz' },
        fr: { word: 'crayon', gender: 'M', article: 'le' },
        hi: { word: 'पेंसिल', audioSuffix: 'pencil' }
    }, {
        en: 'a thin stick used for writing or drawing, with a grey tip',
        hi: 'लिखने या बनाने के लिए उपयोग की जाने वाली पतली छड़ी जिसकी नोक धूसर होती है',
        es: 'un lápiz delgado usado para escribir o dibujar, con una punta gris',
        fr: 'un bâtonnet fin utilisé pour écrire ou dessiner, avec une pointe grise',
        ar: 'a thin stick used for writing or drawing, with a grey tip',
        de: 'a thin stick used for writing or drawing, with a grey tip'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-school-book', 'school', ['6-7', '8-10'], '📚', 'A2', {
        en: { word: 'book' },
        es: { word: 'libro', gender: 'M', article: 'el' },
        fr: { word: 'livre', gender: 'M', article: 'le' },
        hi: { word: 'किताब', audioSuffix: 'kitaab' }
    }, {
        en: 'a set of pages with writing or pictures, bound together',
        hi: 'लेखन या चित्रों वाले पृष्ठों का एक समूह जो एक साथ बंधा हो',
        es: 'un conjunto de páginas con escritura o imágenes, encuadernadas juntas',
        fr: 'un ensemble de pages avec du texte ou des images, reliées ensemble',
        ar: 'a set of pages with writing or pictures, bound together',
        de: 'a set of pages with writing or pictures, bound together'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-school-bag', 'school', ['6-7', '8-10'], '🎒', 'A2', {
        en: { word: 'bag' },
        es: { word: 'mochila', gender: 'F', article: 'la' },
        fr: { word: 'sac', gender: 'M', article: 'le' },
        hi: { word: 'बस्ता', audioSuffix: 'basta' }
    }, {
        en: 'a container you carry your school things in',
        hi: 'एक थैला जिसमें आप अपना स्कूल का सामान रखते हैं',
        es: 'un recipiente en el que llevas tus cosas de la escuela',
        fr: 'un sac dans lequel tu portes tes affaires scolaires',
        ar: 'a container you carry your school things in',
        de: 'a container you carry your school things in'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-school-teacher', 'school', ['6-7', '8-10'], '👩‍🏫', 'A2', {
        en: { word: 'teacher' },
        es: { word: 'maestro', gender: 'M', article: 'el' },
        fr: { word: 'professeur', gender: 'M', article: 'le' },
        hi: { word: 'अध्यापक', audioSuffix: 'adhyapak' }
    }, {
        en: 'a person whose job is to help children learn at school',
        hi: 'वह व्यक्ति जिसका काम स्कूल में बच्चों को पढ़ाना है',
        es: 'una persona cuyo trabajo es ayudar a los niños a aprender en la escuela',
        fr: 'une personne dont le métier est d\'aider les enfants à apprendre à l\'école',
        ar: 'a person whose job is to help children learn at school',
        de: 'a person whose job is to help children learn at school'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-school-desk', 'school', ['6-7', '8-10'], '🪑', 'A2', {
        en: { word: 'desk' },
        es: { word: 'escritorio', gender: 'M', article: 'el' },
        fr: { word: 'bureau', gender: 'M', article: 'le' },
        hi: { word: 'डेस्क', audioSuffix: 'desk' }
    }, {
        en: 'a flat table where you sit and do your schoolwork',
        hi: 'एक समतल मेज़ जहाँ आप बैठकर अपना स्कूल का काम करते हैं',
        es: 'una mesa plana donde te sientas y haces tu trabajo escolar',
        fr: 'une table plate où tu t\'assieds et fais tes devoirs scolaires',
        ar: 'a flat table where you sit and do your schoolwork',
        de: 'a flat table where you sit and do your schoolwork'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-school-ruler', 'school', ['6-7', '8-10'], '📏', 'A2', {
        en: { word: 'ruler' },
        es: { word: 'regla', gender: 'F', article: 'la' },
        fr: { word: 'règle', gender: 'F', article: 'la', audioSuffix: 'regle' },
        hi: { word: 'पट्टी', audioSuffix: 'patti' }
    }, {
        en: 'a straight flat tool used to measure length or draw lines',
        hi: 'लंबाई नापने या सीधी रेखाएं खींचने के लिए उपयोग किया जाने वाला सपाट औज़ार',
        es: 'una herramienta plana y recta usada para medir longitudes o trazar líneas',
        fr: 'un outil plat et droit utilisé pour mesurer des longueurs ou tracer des lignes',
        ar: 'a straight flat tool used to measure length or draw lines',
        de: 'a straight flat tool used to measure length or draw lines'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-school-eraser', 'school', ['6-7', '8-10'], '🧹', 'A2', {
        en: { word: 'eraser' },
        es: { word: 'goma', gender: 'F', article: 'la' },
        fr: { word: 'gomme', gender: 'F', article: 'la' },
        hi: { word: 'रबर', audioSuffix: 'rubber' }
    }, {
        en: 'a small rubber block used to remove pencil marks from paper',
        hi: 'कागज़ से पेंसिल के निशान मिटाने के लिए उपयोग किया जाने वाला छोटा रबर का टुकड़ा',
        es: 'un pequeño bloque de goma usado para borrar marcas de lápiz del papel',
        fr: 'un petit bloc de caoutchouc utilisé pour effacer les traces de crayon sur le papier',
        ar: 'a small rubber block used to remove pencil marks from paper',
        de: 'a small rubber block used to remove pencil marks from paper'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-school-notebook', 'school', ['6-7', '8-10'], '📓', 'A2', {
        en: { word: 'notebook' },
        es: { word: 'cuaderno', gender: 'M', article: 'el' },
        fr: { word: 'cahier', gender: 'M', article: 'le' },
        hi: { word: 'कॉपी', audioSuffix: 'copy' }
    }, {
        en: 'a book with blank or lined pages for writing notes',
        hi: 'नोट्स लिखने के लिए खाली या पंक्तिबद्ध पृष्ठों वाली एक पुस्तक',
        es: 'un libro con páginas en blanco o rayadas para escribir notas',
        fr: 'un livre avec des pages vierges ou lignées pour prendre des notes',
        ar: 'a book with blank or lined pages for writing notes',
        de: 'a book with blank or lined pages for writing notes'
    }, { setId: 'a2-set1' }),
];
