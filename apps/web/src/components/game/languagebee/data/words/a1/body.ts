// @languagebee-mode
/**
 * LanguageBee — A1 Body Parts (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 3-5, 5-7
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from './helpers';
export const A1_BODY_WORDS: LangWord[] = [
    ...concept4('a1-body-head', 'body', ['3-5', '6-7'], '🧠', 'A1', {
        en: { word: 'head' },
        es: { word: 'cabeza', gender: 'F', article: 'la' },
        fr: { word: 'tête', gender: 'F', article: 'la', audioSuffix: 'tete' },
        hi: { word: 'सिर', audioSuffix: 'sir' }
    }, {
        en: 'the top part of your body where your brain and face are',
        hi: 'आपके शरीर का सबसे ऊपरी भाग जहाँ दिमाग और चेहरा है',
        es: 'la parte superior de tu cuerpo donde están tu cerebro y tu cara',
        fr: 'la partie supérieure de ton corps où se trouvent ton cerveau et ton visage',
        ar: 'the top part of your body where your brain and face are',
        de: 'the top part of your body where your brain and face are'
    }),
    ...concept4('a1-body-hand', 'body', ['3-5', '6-7'], '🤚', 'A1', {
        en: { word: 'hand' },
        es: { word: 'mano', gender: 'F', article: 'la' },
        fr: { word: 'main', gender: 'F', article: 'la' },
        hi: { word: 'हाथ', audioSuffix: 'haath' }
    }, {
        en: 'the part of your body at the end of your arm with fingers',
        hi: 'बाँह के अंत में उंगलियों वाला शरीर का अंग',
        es: 'la parte de tu cuerpo al final del brazo con dedos',
        fr: 'la partie de ton corps au bout de ton bras avec des doigts',
        ar: 'the part of your body at the end of your arm with fingers',
        de: 'the part of your body at the end of your arm with fingers'
    }),
    ...concept4('a1-body-eye', 'body', ['3-5', '6-7'], '👁️', 'A1', {
        en: { word: 'eye' },
        es: { word: 'ojo', gender: 'M', article: 'el' },
        fr: { word: 'œil', gender: 'M', article: "l'", audioSuffix: 'oeil' },
        hi: { word: 'आँख', audioSuffix: 'aankh' }
    }, {
        en: 'the part of your face that you see with',
        hi: 'चेहरे का वह अंग जिससे आप देखते हैं',
        es: 'la parte de tu cara con la que ves',
        fr: 'la partie de ton visage avec laquelle tu vois',
        ar: 'the part of your face that you see with',
        de: 'the part of your face that you see with'
    }),
    ...concept4('a1-body-ear', 'body', ['3-5', '6-7'], '👂', 'A1', {
        en: { word: 'ear' },
        es: { word: 'oreja', gender: 'F', article: 'la' },
        fr: { word: 'oreille', gender: 'F', article: "l'" },
        hi: { word: 'कान', audioSuffix: 'kaan' }
    }, {
        en: 'the part of your body that you hear with',
        hi: 'शरीर का वह अंग जिससे आप सुनते हैं',
        es: 'la parte de tu cuerpo con la que escuchas',
        fr: 'la partie de ton corps avec laquelle tu entends',
        ar: 'the part of your body that you hear with',
        de: 'the part of your body that you hear with'
    }),
    ...concept4('a1-body-mouth', 'body', ['3-5', '6-7'], '👄', 'A1', {
        en: { word: 'mouth' },
        es: { word: 'boca', gender: 'F', article: 'la' },
        fr: { word: 'bouche', gender: 'F', article: 'la' },
        hi: { word: 'मुँह', audioSuffix: 'munh' }
    }, {
        en: 'the part of your face you use to eat and talk',
        hi: 'चेहरे का वह अंग जिससे आप खाते और बोलते हैं',
        es: 'la parte de tu cara que usas para comer y hablar',
        fr: 'la partie de ton visage que tu utilises pour manger et parler',
        ar: 'the part of your face you use to eat and talk',
        de: 'the part of your face you use to eat and talk'
    }),
    ...concept4('a1-body-nose', 'body', ['3-5', '6-7'], '👃', 'A1', {
        en: { word: 'nose' },
        es: { word: 'nariz', gender: 'F', article: 'la' },
        fr: { word: 'nez', gender: 'M', article: 'le' },
        hi: { word: 'नाक', audioSuffix: 'naak' }
    }, {
        en: 'the part of your face that you smell with',
        hi: 'चेहरे का वह अंग जिससे आप सूंघते हैं',
        es: 'la parte de tu cara con la que hueles',
        fr: 'la partie de ton visage avec laquelle tu sens',
        ar: 'the part of your face that you smell with',
        de: 'the part of your face that you smell with'
    }),
    ...concept4('a1-body-foot', 'body', ['3-5', '6-7'], '🦶', 'A1', {
        en: { word: 'foot' },
        es: { word: 'pie', gender: 'M', article: 'el' },
        fr: { word: 'pied', gender: 'M', article: 'le' },
        hi: { word: 'पैर', audioSuffix: 'pair' }
    }, {
        en: 'the bottom part of your leg that you stand and walk on',
        hi: 'पैर का निचला भाग जिससे आप खड़े होते और चलते हैं',
        es: 'la parte inferior de tu pierna con la que te paras y caminas',
        fr: 'la partie inférieure de ta jambe sur laquelle tu te tiens et marches',
        ar: 'the bottom part of your leg that you stand and walk on',
        de: 'the bottom part of your leg that you stand and walk on'
    }),
    ...concept4('a1-body-leg', 'body', ['3-5', '6-7'], '🦵', 'A1', {
        en: { word: 'leg' },
        es: { word: 'pierna', gender: 'F', article: 'la' },
        fr: { word: 'jambe', gender: 'F', article: 'la' },
        hi: { word: 'टाँग', audioSuffix: 'taang' }
    }, {
        en: 'the part of your body you use to walk, run and kick',
        hi: 'शरीर का वह अंग जिससे आप चलते, दौड़ते और लात मारते हैं',
        es: 'la parte de tu cuerpo que usas para caminar, correr y patear',
        fr: 'la partie de ton corps que tu utilises pour marcher, courir et donner des coups de pied',
        ar: 'the part of your body you use to walk, run and kick',
        de: 'the part of your body you use to walk, run and kick'
    }),
];
