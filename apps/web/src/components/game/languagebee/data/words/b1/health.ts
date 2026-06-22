// @languagebee-mode
/**
 * LanguageBee — B1 Health (8 concepts × 4 languages = 32 entries)
 * Age bands: 8-10, 11-13 | CEFR: B1 | Set: b1-set-01
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const B1_HEALTH_WORDS: LangWord[] = [
    ...concept4('b1-health-exercise', 'health', ['8-10', '11-13'], '🏋️', 'B1', {
        en: { word: 'exercise' },
        es: { word: 'ejercicio', gender: 'M', article: 'el' },
        fr: { word: 'exercice', gender: 'M', article: 'l\'', audioSuffix: 'exercice' },
        hi: { word: 'व्यायाम', audioSuffix: 'vyayam' }
    }, {
        en: 'physical activity done to keep the body fit and healthy',
        hi: 'शरीर को स्वस्थ और फिट रखने के लिए की जाने वाली शारीरिक गतिविधि',
        es: 'actividad física realizada para mantener el cuerpo en forma y sano',
        fr: 'activité physique effectuée pour maintenir le corps en forme et en bonne santé',
        ar: 'physical activity done to keep the body fit and healthy',
        de: 'physical activity done to keep the body fit and healthy'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-health-medicine', 'health', ['8-10', '11-13'], '💊', 'B1', {
        en: { word: 'medicine' },
        es: { word: 'medicina', gender: 'F', article: 'la' },
        fr: { word: 'médicament', gender: 'M', article: 'le', audioSuffix: 'medicament' },
        hi: { word: 'दवा', audioSuffix: 'dawa' }
    }, {
        en: 'a substance used to treat illness or injury',
        hi: 'बीमारी या चोट के इलाज के लिए उपयोग किया जाने वाला पदार्थ',
        es: 'una sustancia usada para tratar enfermedades o lesiones',
        fr: 'une substance utilisée pour traiter une maladie ou une blessure',
        ar: 'a substance used to treat illness or injury',
        de: 'a substance used to treat illness or injury'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-health-hospital', 'health', ['8-10', '11-13'], '🏥', 'B1', {
        en: { word: 'hospital' },
        es: { word: 'hospital', gender: 'M', article: 'el' },
        fr: { word: 'hôpital', gender: 'M', article: 'l\'', audioSuffix: 'hopital' },
        hi: { word: 'अस्पताल', audioSuffix: 'aspatal' }
    }, {
        en: 'a building where sick or injured people are given medical care',
        hi: 'एक इमारत जहाँ बीमार या घायल लोगों को चिकित्सा देखभाल दी जाती है',
        es: 'un edificio donde se brinda atención médica a personas enfermas o heridas',
        fr: 'un bâtiment où les personnes malades ou blessées reçoivent des soins médicaux',
        ar: 'a building where sick or injured people are given medical care',
        de: 'a building where sick or injured people are given medical care'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-health-nutrition', 'health', ['8-10', '11-13'], '🥗', 'B1', {
        en: { word: 'nutrition' },
        es: { word: 'nutrición', gender: 'F', article: 'la', audioSuffix: 'nutricion' },
        fr: { word: 'nutrition', gender: 'F', article: 'la' },
        hi: { word: 'पोषण', audioSuffix: 'poshan' }
    }, {
        en: 'the process of getting the right food for good health',
        hi: 'अच्छे स्वास्थ्य के लिए सही भोजन प्राप्त करने की प्रक्रिया',
        es: 'el proceso de obtener el alimento correcto para una buena salud',
        fr: 'le processus d\'obtenir la bonne nourriture pour une bonne santé',
        ar: 'the process of getting the right food for good health',
        de: 'the process of getting the right food for good health'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-health-symptom', 'health', ['8-10', '11-13'], '🤒', 'B1', {
        en: { word: 'symptom' },
        es: { word: 'síntoma', gender: 'M', article: 'el', audioSuffix: 'sintoma' },
        fr: { word: 'symptôme', gender: 'M', article: 'le', audioSuffix: 'symptome' },
        hi: { word: 'लक्षण', audioSuffix: 'lakshan' }
    }, {
        en: 'a sign that shows you may be ill, like a fever or headache',
        hi: 'एक संकेत जो दिखाता है कि आप बीमार हो सकते हैं, जैसे बुखार या सिरदर्द',
        es: 'una señal que indica que puedes estar enfermo, como fiebre o dolor de cabeza',
        fr: 'un signe indiquant que vous pourriez être malade, comme de la fièvre ou des maux de tête',
        ar: 'a sign that shows you may be ill, like a fever or headache',
        de: 'a sign that shows you may be ill, like a fever or headache'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-health-mental', 'health', ['8-10', '11-13'], '🧠', 'B1', {
        en: { word: 'mental health', audioSuffix: 'mental_health' },
        es: { word: 'salud mental', gender: 'F', article: 'la', audioSuffix: 'salud_mental' },
        fr: { word: 'santé mentale', gender: 'F', article: 'la', audioSuffix: 'sante_mentale' },
        hi: { word: 'मानसिक स्वास्थ्य', audioSuffix: 'mansik_swasthya' }
    }, {
        en: 'the wellbeing of your thoughts, feelings, and emotions',
        hi: 'आपके विचारों, भावनाओं और संवेदनाओं का स्वास्थ्य',
        es: 'el bienestar de tus pensamientos, sentimientos y emociones',
        fr: 'le bien-être de vos pensées, sentiments et émotions',
        ar: 'the wellbeing of your thoughts, feelings, and emotions',
        de: 'the wellbeing of your thoughts, feelings, and emotions'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-health-sleep', 'health', ['8-10', '11-13'], '😴', 'B1', {
        en: { word: 'sleep' },
        es: { word: 'sueño', gender: 'M', article: 'el', audioSuffix: 'sueno' },
        fr: { word: 'sommeil', gender: 'M', article: 'le' },
        hi: { word: 'नींद', audioSuffix: 'neend' }
    }, {
        en: 'the natural rest state when the body and mind recover',
        hi: 'प्राकृतिक आराम की अवस्था जब शरीर और मन ठीक होते हैं',
        es: 'el estado natural de descanso cuando el cuerpo y la mente se recuperan',
        fr: 'l\'état de repos naturel où le corps et l\'esprit récupèrent',
        ar: 'the natural rest state when the body and mind recover',
        de: 'the natural rest state when the body and mind recover'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-health-hygiene', 'health', ['8-10', '11-13'], '🧼', 'B1', {
        en: { word: 'hygiene' },
        es: { word: 'higiene', gender: 'F', article: 'la' },
        fr: { word: 'hygiène', gender: 'F', article: 'l\'', audioSuffix: 'hygiene' },
        hi: { word: 'स्वच्छता', audioSuffix: 'swachhata' }
    }, {
        en: 'keeping yourself and your surroundings clean to prevent illness',
        hi: 'बीमारी से बचने के लिए खुद को और अपने आस-पास साफ रखना',
        es: 'mantenerte a ti mismo y tu entorno limpios para prevenir enfermedades',
        fr: 'se garder propre ainsi que son entourage pour prévenir les maladies',
        ar: 'keeping yourself and your surroundings clean to prevent illness',
        de: 'keeping yourself and your surroundings clean to prevent illness'
    }, { setId: 'b1-set-01' }),
];
