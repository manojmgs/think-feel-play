// @languagebee-mode
/**
 * LanguageBee — B1 Environment (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 8-10, 11-13
 * CEFR: B1 — Intermediate
 * Set: b1-set-01
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const B1_ENVIRONMENT_WORDS: LangWord[] = [
    ...concept4('b1-env-climate', 'environment', ['8-10', '11-13'], '🌡️', 'B1', {
        en: { word: 'climate' },
        es: { word: 'clima', gender: 'M', article: 'el' },
        fr: { word: 'climat', gender: 'M', article: 'le' },
        hi: { word: 'जलवायु', audioSuffix: 'jalvayu' }
    }, {
        en: 'the typical weather conditions in an area over a long period',
        hi: 'किसी क्षेत्र में लंबे समय में सामान्य मौसम की स्थिति',
        es: 'las condiciones climáticas típicas en un área durante un largo período',
        fr: 'les conditions météorologiques typiques d\'une région sur une longue période',
        ar: 'the typical weather conditions in an area over a long period',
        de: 'the typical weather conditions in an area over a long period'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-env-pollution', 'environment', ['8-10', '11-13'], '🏭', 'B1', {
        en: { word: 'pollution' },
        es: { word: 'contaminación', gender: 'F', article: 'la', audioSuffix: 'contaminacion' },
        fr: { word: 'pollution', gender: 'F', article: 'la' },
        hi: { word: 'प्रदूषण', audioSuffix: 'pradushan' }
    }, {
        en: 'harmful substances that damage air, water, or land',
        hi: 'हानिकारक पदार्थ जो हवा, पानी या जमीन को नुकसान पहुँचाते हैं',
        es: 'sustancias dañinas que dañan el aire, el agua o la tierra',
        fr: 'substances nocives qui endommagent l\'air, l\'eau ou la terre',
        ar: 'harmful substances that damage air, water, or land',
        de: 'harmful substances that damage air, water, or land'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-env-recycle', 'environment', ['8-10', '11-13'], '♻️', 'B1', {
        en: { word: 'recycle' },
        es: { word: 'reciclar' },
        fr: { word: 'recycler' },
        hi: { word: 'पुनर्चक्रण करना', audioSuffix: 'punarchakran_karna' }
    }, {
        en: 'to process used materials so they can be used again',
        hi: 'उपयोग की गई सामग्री को फिर से उपयोग के लिए प्रसंस्कृत करना',
        es: 'procesar materiales usados para que puedan usarse nuevamente',
        fr: 'traiter les matériaux usagés pour qu\'ils puissent être réutilisés',
        ar: 'to process used materials so they can be used again',
        de: 'to process used materials so they can be used again'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-env-forest', 'environment', ['8-10', '11-13'], '🌳', 'B1', {
        en: { word: 'forest' },
        es: { word: 'bosque', gender: 'M', article: 'el' },
        fr: { word: 'forêt', gender: 'F', article: 'la', audioSuffix: 'foret' },
        hi: { word: 'जंगल', audioSuffix: 'jangal' }
    }, {
        en: 'a large area of land covered with trees',
        hi: 'पेड़ों से ढकी भूमि का एक बड़ा क्षेत्र',
        es: 'una gran área de tierra cubierta de árboles',
        fr: 'une grande zone de terre couverte d\'arbres',
        ar: 'a large area of land covered with trees',
        de: 'a large area of land covered with trees'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-env-ocean', 'environment', ['8-10', '11-13'], '🌊', 'B1', {
        en: { word: 'ocean' },
        es: { word: 'océano', gender: 'M', article: 'el', audioSuffix: 'oceano' },
        fr: { word: 'océan', gender: 'M', article: 'l\'', audioSuffix: 'ocean' },
        hi: { word: 'महासागर', audioSuffix: 'mahasagar' }
    }, {
        en: 'one of the large areas of sea that cover most of the Earth',
        hi: 'पृथ्वी के अधिकांश भाग को ढकने वाले विशाल समुद्री क्षेत्रों में से एक',
        es: 'una de las grandes extensiones de mar que cubren la mayor parte de la Tierra',
        fr: 'une des grandes étendues de mer qui couvrent la plus grande partie de la Terre',
        ar: 'one of the large areas of sea that cover most of the Earth',
        de: 'one of the large areas of sea that cover most of the Earth'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-env-wildlife', 'environment', ['8-10', '11-13'], '🦁', 'B1', {
        en: { word: 'wildlife' },
        es: { word: 'fauna silvestre', gender: 'F', article: 'la', audioSuffix: 'fauna_silvestre' },
        fr: { word: 'faune sauvage', gender: 'F', article: 'la', audioSuffix: 'faune_sauvage' },
        hi: { word: 'वन्य जीवन', audioSuffix: 'vanya_jeevan' }
    }, {
        en: 'wild animals and plants living in their natural environment',
        hi: 'अपने प्राकृतिक वातावरण में रहने वाले जंगली जानवर और पौधे',
        es: 'animales y plantas salvajes que viven en su entorno natural',
        fr: 'animaux et plantes sauvages vivant dans leur environnement naturel',
        ar: 'wild animals and plants living in their natural environment',
        de: 'wild animals and plants living in their natural environment'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-env-energy', 'environment', ['8-10', '11-13'], '⚡', 'B1', {
        en: { word: 'energy' },
        es: { word: 'energía', gender: 'F', article: 'la', audioSuffix: 'energia' },
        fr: { word: 'énergie', gender: 'F', article: 'l\'', audioSuffix: 'energie' },
        hi: { word: 'ऊर्जा', audioSuffix: 'urja' }
    }, {
        en: 'the power to do work, found in sunlight, wind, or fuel',
        hi: 'काम करने की शक्ति, सूर्यप्रकाश, हवा या ईंधन में पाई जाती है',
        es: 'el poder para hacer trabajo, que se encuentra en la luz solar, el viento o el combustible',
        fr: 'le pouvoir d\'accomplir un travail, trouvé dans la lumière solaire, le vent ou le carburant',
        ar: 'the power to do work, found in sunlight, wind, or fuel',
        de: 'the power to do work, found in sunlight, wind, or fuel'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-env-protect', 'environment', ['8-10', '11-13'], '🛡️', 'B1', {
        en: { word: 'protect' },
        es: { word: 'proteger' },
        fr: { word: 'protéger', audioSuffix: 'proteger' },
        hi: { word: 'रक्षा करना', audioSuffix: 'raksha_karna' }
    }, {
        en: 'to keep something safe from harm or damage',
        hi: 'किसी चीज़ को नुकसान या क्षति से सुरक्षित रखना',
        es: 'mantener algo seguro del daño o el perjuicio',
        fr: 'protéger quelque chose des dommages ou de la destruction',
        ar: 'to keep something safe from harm or damage',
        de: 'to keep something safe from harm or damage'
    }, { setId: 'b1-set-01' }),
];
