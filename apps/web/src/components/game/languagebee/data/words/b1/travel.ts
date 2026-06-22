// @languagebee-mode
/**
 * LanguageBee — B1 Travel (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 8-10, 11-13
 * CEFR: B1 — Intermediate
 * Set: b1-set-01
 *
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const B1_TRAVEL_WORDS: LangWord[] = [
    ...concept4('b1-travel-journey', 'travel', ['8-10', '11-13'], '🧳', 'B1', {
        en: { word: 'journey' },
        es: { word: 'viaje', gender: 'M', article: 'el' },
        fr: { word: 'voyage', gender: 'M', article: 'le' },
        hi: { word: 'यात्रा', audioSuffix: 'yatra' }
    }, {
        en: 'a trip from one place to another, especially a long one',
        hi: 'एक जगह से दूसरी जगह की यात्रा, विशेष रूप से लंबी यात्रा',
        es: 'un viaje de un lugar a otro, especialmente uno largo',
        fr: 'un trajet d\'un endroit à un autre, surtout un long',
        ar: 'a trip from one place to another, especially a long one',
        de: 'a trip from one place to another, especially a long one'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-travel-airport', 'travel', ['8-10', '11-13'], '✈️', 'B1', {
        en: { word: 'airport' },
        es: { word: 'aeropuerto', gender: 'M', article: 'el' },
        fr: { word: 'aéroport', gender: 'M', article: 'l\'', audioSuffix: 'aeroport' },
        hi: { word: 'हवाई अड्डा', audioSuffix: 'hawai_adda' }
    }, {
        en: 'a place where aeroplanes take off and land',
        hi: 'एक जगह जहाँ हवाई जहाज उड़ान भरते और उतरते हैं',
        es: 'un lugar donde los aviones despegan y aterrizan',
        fr: 'un endroit où les avions décollent et atterrissent',
        ar: 'a place where aeroplanes take off and land',
        de: 'a place where aeroplanes take off and land'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-travel-passport', 'travel', ['8-10', '11-13'], '🛂', 'B1', {
        en: { word: 'passport' },
        es: { word: 'pasaporte', gender: 'M', article: 'el' },
        fr: { word: 'passeport', gender: 'M', article: 'le' },
        hi: { word: 'पासपोर्ट', audioSuffix: 'passport' }
    }, {
        en: 'an official document that proves who you are when travelling abroad',
        hi: 'एक आधिकारिक दस्तावेज़ जो विदेश यात्रा के दौरान आपकी पहचान साबित करता है',
        es: 'un documento oficial que prueba quién eres al viajar al extranjero',
        fr: 'un document officiel qui prouve votre identité lors de voyages à l\'étranger',
        ar: 'an official document that proves who you are when travelling abroad',
        de: 'an official document that proves who you are when travelling abroad'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-travel-adventure', 'travel', ['8-10', '11-13'], '🌍', 'B1', {
        en: { word: 'adventure' },
        es: { word: 'aventura', gender: 'F', article: 'la' },
        fr: { word: 'aventure', gender: 'F', article: 'l\'', audioSuffix: 'aventure' },
        hi: { word: 'रोमांच', audioSuffix: 'romanch' }
    }, {
        en: 'an exciting and unusual experience involving risk or danger',
        hi: 'एक रोमांचक और असामान्य अनुभव जिसमें जोखिम या खतरा हो',
        es: 'una experiencia emocionante e inusual que implica riesgo o peligro',
        fr: 'une expérience passionnante et inhabituell impliquant un risque ou un danger',
        ar: 'an exciting and unusual experience involving risk or danger',
        de: 'an exciting and unusual experience involving risk or danger'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-travel-luggage', 'travel', ['8-10', '11-13'], '🧳', 'B1', {
        en: { word: 'luggage' },
        es: { word: 'equipaje', gender: 'M', article: 'el' },
        fr: { word: 'bagages', gender: 'M', article: 'les' },
        hi: { word: 'सामान', audioSuffix: 'samaan' }
    }, {
        en: 'bags and suitcases that you take when travelling',
        hi: 'बैग और सूटकेस जो आप यात्रा में ले जाते हैं',
        es: 'bolsas y maletas que llevas cuando viajas',
        fr: 'sacs et valises que vous emportez en voyage',
        ar: 'bags and suitcases that you take when travelling',
        de: 'bags and suitcases that you take when travelling'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-travel-destination', 'travel', ['8-10', '11-13'], '📍', 'B1', {
        en: { word: 'destination' },
        es: { word: 'destino', gender: 'M', article: 'el' },
        fr: { word: 'destination', gender: 'F', article: 'la' },
        hi: { word: 'गंतव्य', audioSuffix: 'gantavya' }
    }, {
        en: 'the place you are travelling to',
        hi: 'वह जगह जहाँ आप यात्रा कर रहे हैं',
        es: 'el lugar al que viajas',
        fr: 'l\'endroit vers lequel vous voyagez',
        ar: 'the place you are travelling to',
        de: 'the place you are travelling to'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-travel-tourist', 'travel', ['8-10', '11-13'], '📸', 'B1', {
        en: { word: 'tourist' },
        es: { word: 'turista', article: 'el/la' },
        fr: { word: 'touriste', article: 'le/la' },
        hi: { word: 'पर्यटक', audioSuffix: 'paryatak' }
    }, {
        en: 'someone who visits a place for pleasure, not work',
        hi: 'कोई व्यक्ति जो काम के लिए नहीं बल्कि मनोरंजन के लिए किसी जगह जाता है',
        es: 'alguien que visita un lugar por placer, no por trabajo',
        fr: 'quelqu\'un qui visite un endroit pour le plaisir, pas pour le travail',
        ar: 'someone who visits a place for pleasure, not work',
        de: 'someone who visits a place for pleasure, not work'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-travel-accommodation', 'travel', ['8-10', '11-13'], '🏨', 'B1', {
        en: { word: 'accommodation' },
        es: { word: 'alojamiento', gender: 'M', article: 'el' },
        fr: { word: 'hébergement', gender: 'M', article: 'l\'', audioSuffix: 'hebergement' },
        hi: { word: 'आवास', audioSuffix: 'awaas' }
    }, {
        en: 'a place where you stay when you are away from home',
        hi: 'एक जगह जहाँ आप घर से दूर रहते हैं',
        es: 'un lugar donde te quedas cuando estás fuera de casa',
        fr: 'un endroit où vous séjournez lorsque vous êtes loin de chez vous',
        ar: 'a place where you stay when you are away from home',
        de: 'a place where you stay when you are away from home'
    }, { setId: 'b1-set-01' }),
];
