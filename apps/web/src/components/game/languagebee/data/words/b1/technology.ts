// @languagebee-mode
/**
 * LanguageBee — B1 Technology (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 8-10, 11-13
 * CEFR: B1 — Intermediate
 * Set: b1-set-01
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const B1_TECHNOLOGY_WORDS: LangWord[] = [
    ...concept4('b1-tech-device', 'technology', ['8-10', '11-13'], '📱', 'B1', {
        en: { word: 'device' },
        es: { word: 'dispositivo', gender: 'M', article: 'el' },
        fr: { word: 'appareil', gender: 'M', article: 'l\'', audioSuffix: 'appareil' },
        hi: { word: 'उपकरण', audioSuffix: 'upkaran' }
    }, {
        en: 'a machine or tool made for a specific purpose',
        hi: 'किसी विशेष उद्देश्य के लिए बनाई गई मशीन या उपकरण',
        es: 'una máquina o herramienta hecha para un propósito específico',
        fr: 'une machine ou un outil conçu pour un usage spécifique',
        ar: 'a machine or tool made for a specific purpose',
        de: 'a machine or tool made for a specific purpose'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-tech-software', 'technology', ['8-10', '11-13'], '💻', 'B1', {
        en: { word: 'software' },
        es: { word: 'software', gender: 'M', article: 'el' },
        fr: { word: 'logiciel', gender: 'M', article: 'le' },
        hi: { word: 'सॉफ़्टवेयर', audioSuffix: 'software' }
    }, {
        en: 'programs and instructions that make a computer work',
        hi: 'प्रोग्राम और निर्देश जो कंप्यूटर को काम करने देते हैं',
        es: 'programas e instrucciones que hacen funcionar una computadora',
        fr: 'programmes et instructions qui font fonctionner un ordinateur',
        ar: 'programs and instructions that make a computer work',
        de: 'programs and instructions that make a computer work'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-tech-network', 'technology', ['8-10', '11-13'], '🌐', 'B1', {
        en: { word: 'network' },
        es: { word: 'red', gender: 'F', article: 'la' },
        fr: { word: 'réseau', gender: 'M', article: 'le', audioSuffix: 'reseau' },
        hi: { word: 'नेटवर्क', audioSuffix: 'network' }
    }, {
        en: 'a system of connected computers or devices that share information',
        hi: 'जुड़े हुए कंप्यूटरों या उपकरणों की एक प्रणाली जो जानकारी साझा करती है',
        es: 'un sistema de computadoras o dispositivos conectados que comparten información',
        fr: 'un système d\'ordinateurs ou d\'appareils connectés qui partagent des informations',
        ar: 'a system of connected computers or devices that share information',
        de: 'a system of connected computers or devices that share information'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-tech-digital', 'technology', ['8-10', '11-13'], '🖥️', 'B1', {
        en: { word: 'digital' },
        es: { word: 'digital' },
        fr: { word: 'numérique', audioSuffix: 'numerique' },
        hi: { word: 'डिजिटल', audioSuffix: 'digital' }
    }, {
        en: 'using technology that stores information as numbers (0s and 1s)',
        hi: 'ऐसी तकनीक जो जानकारी को संख्याओं (0 और 1) के रूप में संग्रहीत करती है',
        es: 'usando tecnología que almacena información como números (0s y 1s)',
        fr: 'utilisant une technologie qui stocke les informations sous forme de chiffres (0 et 1)',
        ar: 'using technology that stores information as numbers (0s and 1s)',
        de: 'using technology that stores information as numbers (0s and 1s)'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-tech-download', 'technology', ['8-10', '11-13'], '⬇️', 'B1', {
        en: { word: 'download' },
        es: { word: 'descarga', gender: 'F', article: 'la' },
        fr: { word: 'téléchargement', gender: 'M', article: 'le', audioSuffix: 'telechargement' },
        hi: { word: 'डाउनलोड', audioSuffix: 'download' }
    }, {
        en: 'to copy data from the internet to your device',
        hi: 'इंटरनेट से अपने उपकरण पर डेटा कॉपी करना',
        es: 'copiar datos de internet a tu dispositivo',
        fr: 'copier des données d\'internet vers votre appareil',
        ar: 'to copy data from the internet to your device',
        de: 'to copy data from the internet to your device'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-tech-search', 'technology', ['8-10', '11-13'], '🔍', 'B1', {
        en: { word: 'search' },
        es: { word: 'búsqueda', gender: 'F', article: 'la', audioSuffix: 'busqueda' },
        fr: { word: 'recherche', gender: 'F', article: 'la' },
        hi: { word: 'खोज', audioSuffix: 'khoj' }
    }, {
        en: 'the act of looking for information, especially online',
        hi: 'जानकारी ढूंढने का कार्य, विशेष रूप से ऑनलाइन',
        es: 'el acto de buscar información, especialmente en línea',
        fr: 'l\'acte de chercher des informations, surtout en ligne',
        ar: 'the act of looking for information, especially online',
        de: 'the act of looking for information, especially online'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-tech-social-media', 'technology', ['8-10', '11-13'], '📲', 'B1', {
        en: { word: 'social media', audioSuffix: 'social_media' },
        es: { word: 'redes sociales', gender: 'F', article: 'las', audioSuffix: 'redes_sociales' },
        fr: { word: 'réseaux sociaux', gender: 'M', article: 'les', audioSuffix: 'reseaux_sociaux' },
        hi: { word: 'सोशल मीडिया', audioSuffix: 'social_media' }
    }, {
        en: 'websites and apps where people share content and connect with others',
        hi: 'वेबसाइट और ऐप जहाँ लोग सामग्री साझा करते हैं और दूसरों से जुड़ते हैं',
        es: 'sitios web y aplicaciones donde las personas comparten contenido y se conectan con otros',
        fr: 'sites web et applications où les gens partagent du contenu et se connectent avec d\'autres',
        ar: 'websites and apps where people share content and connect with others',
        de: 'websites and apps where people share content and connect with others'
    }, { setId: 'b1-set-01' }),
    ...concept4('b1-tech-screen', 'technology', ['8-10', '11-13'], '🖥️', 'B1', {
        en: { word: 'screen' },
        es: { word: 'pantalla', gender: 'F', article: 'la' },
        fr: { word: 'écran', gender: 'M', article: 'l\'', audioSuffix: 'ecran' },
        hi: { word: 'स्क्रीन', audioSuffix: 'screen' }
    }, {
        en: 'the flat surface on a device where images and text are displayed',
        hi: 'किसी उपकरण पर सपाट सतह जहाँ छवियाँ और पाठ प्रदर्शित होते हैं',
        es: 'la superficie plana de un dispositivo donde se muestran imágenes y texto',
        fr: 'la surface plate d\'un appareil où les images et le texte sont affichés',
        ar: 'the flat surface on a device where images and text are displayed',
        de: 'the flat surface on a device where images and text are displayed'
    }, { setId: 'b1-set-01' }),
];
