// @languagebee-mode
/**
 * LanguageBee — A2 Weather (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 5-7, 8-10
 * Set: a2-set1
 *
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const A2_WEATHER_WORDS: LangWord[] = [
    ...concept4('a2-weather-sunny', 'weather', ['5-7', '8-10'], '☀️', 'A2', {
        en: { word: 'sunny' },
        es: { word: 'soleado', gender: 'M' },
        fr: { word: 'ensoleillé', gender: 'M', audioSuffix: 'ensoleille' },
        hi: { word: 'धूप वाला', audioSuffix: 'dhoop_wala' }
    }, {
        en: 'bright and warm with plenty of sunshine',
        hi: 'खूब धूप के साथ चमकदार और गर्म',
        es: 'brillante y cálido con mucho sol',
        fr: 'lumineux et chaud avec beaucoup de soleil',
        ar: 'bright and warm with plenty of sunshine',
        de: 'bright and warm with plenty of sunshine'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-weather-rainy', 'weather', ['5-7', '8-10'], '🌧️', 'A2', {
        en: { word: 'rainy' },
        es: { word: 'lluvioso', gender: 'M' },
        fr: { word: 'pluvieux', gender: 'M' },
        hi: { word: 'बारिश वाला', audioSuffix: 'barish_wala' }
    }, {
        en: 'when water falls from clouds in drops',
        hi: 'जब बादलों से पानी की बूंदें गिरती हैं',
        es: 'cuando el agua cae de las nubes en gotas',
        fr: "quand l'eau tombe des nuages en gouttes",
        ar: 'when water falls from clouds in drops',
        de: 'when water falls from clouds in drops'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-weather-cold', 'weather', ['5-7', '8-10'], '🥶', 'A2', {
        en: { word: 'cold' },
        es: { word: 'frío', gender: 'M', audioSuffix: 'frio' },
        fr: { word: 'froid', gender: 'M' },
        hi: { word: 'ठंडा', audioSuffix: 'thanda' }
    }, {
        en: 'having a low temperature; the opposite of hot',
        hi: 'कम तापमान वाला; गर्म का विपरीत',
        es: 'con temperatura baja; lo contrario de caliente',
        fr: 'ayant une basse température; le contraire du chaud',
        ar: 'having a low temperature; the opposite of hot',
        de: 'having a low temperature; the opposite of hot'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-weather-hot', 'weather', ['5-7', '8-10'], '🌡️', 'A2', {
        en: { word: 'hot' },
        es: { word: 'caliente' },
        fr: { word: 'chaud', gender: 'M' },
        hi: { word: 'गर्म', audioSuffix: 'garm' }
    }, {
        en: 'having a high temperature; the opposite of cold',
        hi: 'अधिक तापमान वाला; ठंडे का विपरीत',
        es: 'con temperatura alta; lo contrario de frío',
        fr: 'ayant une haute température; le contraire du froid',
        ar: 'having a high temperature; the opposite of cold',
        de: 'having a high temperature; the opposite of cold'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-weather-cloudy', 'weather', ['5-7', '8-10'], '☁️', 'A2', {
        en: { word: 'cloudy' },
        es: { word: 'nublado', gender: 'M' },
        fr: { word: 'nuageux', gender: 'M' },
        hi: { word: 'बादल वाला', audioSuffix: 'baadal_wala' }
    }, {
        en: 'when the sky is covered with clouds and not much sun',
        hi: 'जब आकाश बादलों से ढका हो और ज़्यादा धूप न हो',
        es: 'cuando el cielo está cubierto de nubes y no hay mucho sol',
        fr: "quand le ciel est couvert de nuages et qu'il n'y a pas beaucoup de soleil",
        ar: 'when the sky is covered with clouds and not much sun',
        de: 'when the sky is covered with clouds and not much sun'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-weather-windy', 'weather', ['5-7', '8-10'], '💨', 'A2', {
        en: { word: 'windy' },
        es: { word: 'ventoso', gender: 'M' },
        fr: { word: 'venteux', gender: 'M' },
        hi: { word: 'हवादार', audioSuffix: 'hawaadar' }
    }, {
        en: 'when there is a strong wind blowing',
        hi: 'जब तेज़ हवा चल रही हो',
        es: 'cuando hay un viento fuerte que sopla',
        fr: 'quand il y a un vent fort qui souffle',
        ar: 'when there is a strong wind blowing',
        de: 'when there is a strong wind blowing'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-weather-stormy', 'weather', ['5-7', '8-10'], '⛈️', 'A2', {
        en: { word: 'stormy' },
        es: { word: 'tormentoso', gender: 'M' },
        fr: { word: 'orageux', gender: 'M' },
        hi: { word: 'तूफानी', audioSuffix: 'toofani' }
    }, {
        en: 'with strong winds, heavy rain, thunder, and lightning',
        hi: 'तेज़ हवा, भारी बारिश, गरज और बिजली के साथ',
        es: 'con vientos fuertes, lluvia intensa, truenos y rayos',
        fr: 'avec des vents forts, de fortes pluies, du tonnerre et des éclairs',
        ar: 'with strong winds, heavy rain, thunder, and lightning',
        de: 'with strong winds, heavy rain, thunder, and lightning'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-weather-snowy', 'weather', ['5-7', '8-10'], '❄️', 'A2', {
        en: { word: 'snowy' },
        es: { word: 'nevado', gender: 'M' },
        fr: { word: 'neigeux', gender: 'M' },
        hi: { word: 'बर्फीला', audioSuffix: 'barfeela' }
    }, {
        en: 'when snow is falling or covering the ground',
        hi: 'जब बर्फ गिर रही हो या ज़मीन पर जमी हो',
        es: 'cuando cae nieve o cubre el suelo',
        fr: 'quand la neige tombe ou couvre le sol',
        ar: 'when snow is falling or covering the ground',
        de: 'when snow is falling or covering the ground'
    }, { setId: 'a2-set1' }),
];
