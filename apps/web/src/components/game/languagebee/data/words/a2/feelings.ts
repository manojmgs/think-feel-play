// @languagebee-mode
/**
 * LanguageBee — A2 Feelings (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 5-7, 8-10
 * Set: a2-set1
 *
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const A2_FEELINGS_WORDS: LangWord[] = [
    ...concept4('a2-feel-happy', 'feelings', ['5-7', '8-10'], '😊', 'A2', {
        en: { word: 'happy' },
        es: { word: 'feliz' },
        fr: { word: 'heureux', gender: 'M' },
        hi: { word: 'खुश', audioSuffix: 'khush' }
    }, {
        en: 'feeling very pleased and full of joy',
        hi: 'बहुत प्रसन्न और खुशी से भरा महसूस करना',
        es: 'sentirse muy complacido y lleno de alegría',
        fr: 'se sentir très content et plein de joie',
        ar: 'feeling very pleased and full of joy',
        de: 'feeling very pleased and full of joy'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-feel-sad', 'feelings', ['5-7', '8-10'], '😢', 'A2', {
        en: { word: 'sad' },
        es: { word: 'triste' },
        fr: { word: 'triste' },
        hi: { word: 'दुखी', audioSuffix: 'dukhi' }
    }, {
        en: 'feeling unhappy because something went wrong',
        hi: 'कुछ गलत होने पर दुखी महसूस करना',
        es: 'sentirse infeliz porque algo salió mal',
        fr: "se sentir malheureux parce que quelque chose s'est mal passé",
        ar: 'feeling unhappy because something went wrong',
        de: 'feeling unhappy because something went wrong'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-feel-angry', 'feelings', ['5-7', '8-10'], '😠', 'A2', {
        en: { word: 'angry' },
        es: { word: 'enojado', gender: 'M' },
        fr: { word: 'en colère', audioSuffix: 'en_colere' },
        hi: { word: 'गुस्सा', audioSuffix: 'gussa' }
    }, {
        en: 'feeling very upset and cross about something',
        hi: 'किसी बात से बहुत नाराज़ और परेशान महसूस करना',
        es: 'sentirse muy molesto y enojado por algo',
        fr: 'se sentir très contrarié et irrité par quelque chose',
        ar: 'feeling very upset and cross about something',
        de: 'feeling very upset and cross about something'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-feel-scared', 'feelings', ['5-7', '8-10'], '😨', 'A2', {
        en: { word: 'scared' },
        es: { word: 'asustado', gender: 'M' },
        fr: { word: 'effrayé', gender: 'M', audioSuffix: 'effraye' },
        hi: { word: 'डरा हुआ', audioSuffix: 'dara_hua' }
    }, {
        en: 'feeling afraid because something seems dangerous or frightening',
        hi: 'कुछ खतरनाक या डरावना लगने से डर महसूस करना',
        es: 'sentirse con miedo porque algo parece peligroso o aterrador',
        fr: 'se sentir effrayé parce que quelque chose semble dangereux',
        ar: 'feeling afraid because something seems dangerous or frightening',
        de: 'feeling afraid because something seems dangerous or frightening'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-feel-tired', 'feelings', ['5-7', '8-10'], '😴', 'A2', {
        en: { word: 'tired' },
        es: { word: 'cansado', gender: 'M' },
        fr: { word: 'fatigué', gender: 'M', audioSuffix: 'fatigue' },
        hi: { word: 'थका हुआ', audioSuffix: 'thaka_hua' }
    }, {
        en: 'feeling like you need to rest or sleep',
        hi: 'आराम या नींद की जरूरत महसूस करना',
        es: 'sentir que necesitas descansar o dormir',
        fr: 'avoir besoin de se reposer ou de dormir',
        ar: 'feeling like you need to rest or sleep',
        de: 'feeling like you need to rest or sleep'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-feel-excited', 'feelings', ['5-7', '8-10'], '🤩', 'A2', {
        en: { word: 'excited' },
        es: { word: 'emocionado', gender: 'M' },
        fr: { word: 'excité', gender: 'M', audioSuffix: 'excite' },
        hi: { word: 'उत्साहित', audioSuffix: 'utsahit' }
    }, {
        en: 'feeling very enthusiastic and eager about something',
        hi: 'किसी बात के लिए बहुत उत्साहित और बेचैन महसूस करना',
        es: 'sentirse muy entusiasmado y ansioso por algo',
        fr: "se sentir très enthousiaste et impatient à propos de quelque chose",
        ar: 'feeling very enthusiastic and eager about something',
        de: 'feeling very enthusiastic and eager about something'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-feel-hungry', 'feelings', ['5-7', '8-10'], '🤤', 'A2', {
        en: { word: 'hungry' },
        es: { word: 'hambriento', gender: 'M' },
        fr: { word: 'affamé', gender: 'M', audioSuffix: 'affame' },
        hi: { word: 'भूखा', audioSuffix: 'bhukha' }
    }, {
        en: 'needing food because your stomach is empty',
        hi: 'पेट खाली होने पर खाने की जरूरत महसूस करना',
        es: 'necesitar comida porque tu estómago está vacío',
        fr: 'avoir besoin de manger parce que ton estomac est vide',
        ar: 'needing food because your stomach is empty',
        de: 'needing food because your stomach is empty'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-feel-surprised', 'feelings', ['5-7', '8-10'], '😲', 'A2', {
        en: { word: 'surprised' },
        es: { word: 'sorprendido', gender: 'M' },
        fr: { word: 'surpris', gender: 'M' },
        hi: { word: 'चौंका', audioSuffix: 'chaunka' }
    }, {
        en: 'feeling shocked because something unexpected happened',
        hi: 'अप्रत्याशित घटना होने पर चौंका हुआ महसूस करना',
        es: 'sentirse sorprendido porque algo inesperado ocurrió',
        fr: "se sentir surpris parce que quelque chose d'inattendu s'est passé",
        ar: 'feeling shocked because something unexpected happened',
        de: 'feeling shocked because something unexpected happened'
    }, { setId: 'a2-set1' }),
];
