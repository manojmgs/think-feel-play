// @languagebee-mode
/**
 * LanguageBee — B2 Society (8 × 4 = 32 entries)
 * Age bands: 11-13, 14-17 | CEFR: B2 | Set: b2-set-01
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const B2_SOCIETY_WORDS: LangWord[] = [
    ...concept4('b2-soc-democracy', 'society', ['11-13', '14-18'], '🗳️', 'B2', {
        en: { word: 'democracy' },
        es: { word: 'democracia', gender: 'F', article: 'la' },
        fr: { word: 'démocratie', gender: 'F', article: 'la', audioSuffix: 'democratie' },
        hi: { word: 'लोकतंत्र', audioSuffix: 'loktantra' }
    }, {
        en: 'a system of government where citizens vote to elect leaders',
        hi: 'सरकार की एक प्रणाली जहाँ नागरिक नेताओं को चुनने के लिए मतदान करते हैं',
        es: 'un sistema de gobierno en el que los ciudadanos votan para elegir líderes',
        fr: 'un système de gouvernement où les citoyens votent pour élire des dirigeants',
        ar: 'a system of government where citizens vote to elect leaders',
        de: 'a system of government where citizens vote to elect leaders'
    }, { setId: 'b2-set-01' }),
    ...concept4('b2-soc-economy', 'society', ['11-13', '14-18'], '💹', 'B2', {
        en: { word: 'economy' },
        es: { word: 'economía', gender: 'F', article: 'la', audioSuffix: 'economia' },
        fr: { word: 'économie', gender: 'F', article: 'l\'', audioSuffix: 'economie' },
        hi: { word: 'अर्थव्यवस्था', audioSuffix: 'arthvyavastha' }
    }, {
        en: 'the system of producing, distributing, and using goods and money in a country',
        hi: 'किसी देश में वस्तुओं और धन के उत्पादन, वितरण और उपयोग की प्रणाली',
        es: 'el sistema de producción, distribución y uso de bienes y dinero en un país',
        fr: 'le système de production, distribution et utilisation des biens et de l\'argent dans un pays',
        ar: 'the system of producing, distributing, and using goods and money in a country',
        de: 'the system of producing, distributing, and using goods and money in a country'
    }, { setId: 'b2-set-01' }),
    ...concept4('b2-soc-poverty', 'society', ['11-13', '14-18'], '🏚️', 'B2', {
        en: { word: 'poverty' },
        es: { word: 'pobreza', gender: 'F', article: 'la' },
        fr: { word: 'pauvreté', gender: 'F', article: 'la', audioSuffix: 'pauvrete' },
        hi: { word: 'गरीबी', audioSuffix: 'garibi' }
    }, {
        en: 'the state of not having enough money for basic needs',
        hi: 'बुनियादी जरूरतों के लिए पर्याप्त पैसे न होने की अवस्था',
        es: 'el estado de no tener suficiente dinero para las necesidades básicas',
        fr: 'l\'état de ne pas avoir assez d\'argent pour les besoins de base',
        ar: 'the state of not having enough money for basic needs',
        de: 'the state of not having enough money for basic needs'
    }, { setId: 'b2-set-01' }),
    ...concept4('b2-soc-inequality', 'society', ['11-13', '14-18'], '📊', 'B2', {
        en: { word: 'inequality' },
        es: { word: 'desigualdad', gender: 'F', article: 'la' },
        fr: { word: 'inégalité', gender: 'F', article: 'l\'', audioSuffix: 'inegalite' },
        hi: { word: 'असमानता', audioSuffix: 'asamaanta' }
    }, {
        en: 'unfair differences in wealth, rights, or opportunities between groups',
        hi: 'समूहों के बीच धन, अधिकारों या अवसरों में अनुचित अंतर',
        es: 'diferencias injustas en riqueza, derechos u oportunidades entre grupos',
        fr: 'différences injustes dans la richesse, les droits ou les opportunités entre les groupes',
        ar: 'unfair differences in wealth, rights, or opportunities between groups',
        de: 'unfair differences in wealth, rights, or opportunities between groups'
    }, { setId: 'b2-set-01' }),
    ...concept4('b2-soc-reform', 'society', ['11-13', '14-18'], '🔧', 'B2', {
        en: { word: 'reform' },
        es: { word: 'reforma', gender: 'F', article: 'la' },
        fr: { word: 'réforme', gender: 'F', article: 'la', audioSuffix: 'reforme' },
        hi: { word: 'सुधार', audioSuffix: 'sudhar' }
    }, {
        en: 'a change made to improve a system or law',
        hi: 'किसी प्रणाली या कानून को बेहतर बनाने के लिए किया गया परिवर्तन',
        es: 'un cambio hecho para mejorar un sistema o una ley',
        fr: 'un changement apporté pour améliorer un système ou une loi',
        ar: 'a change made to improve a system or law',
        de: 'a change made to improve a system or law'
    }, { setId: 'b2-set-01' }),
    ...concept4('b2-soc-citizenship', 'society', ['11-13', '14-18'], '🪪', 'B2', {
        en: { word: 'citizenship' },
        es: { word: 'ciudadanía', gender: 'F', article: 'la', audioSuffix: 'ciudadania' },
        fr: { word: 'citoyenneté', gender: 'F', article: 'la', audioSuffix: 'citoyennete' },
        hi: { word: 'नागरिकता', audioSuffix: 'nagarikata' }
    }, {
        en: 'the status of being an official member of a country with rights and duties',
        hi: 'किसी देश का आधिकारिक सदस्य होने की स्थिति जिसमें अधिकार और कर्तव्य होते हैं',
        es: 'el estatus de ser miembro oficial de un país con derechos y deberes',
        fr: 'le statut de membre officiel d\'un pays avec des droits et des devoirs',
        ar: 'the status of being an official member of a country with rights and duties',
        de: 'the status of being an official member of a country with rights and duties'
    }, { setId: 'b2-set-01' }),
    ...concept4('b2-soc-migration', 'society', ['11-13', '14-18'], '🚶', 'B2', {
        en: { word: 'migration' },
        es: { word: 'migración', gender: 'F', article: 'la', audioSuffix: 'migracion' },
        fr: { word: 'migration', gender: 'F', article: 'la' },
        hi: { word: 'प्रवास', audioSuffix: 'pravas' }
    }, {
        en: 'the movement of people from one place to settle in another',
        hi: 'लोगों का एक जगह से दूसरी जगह जाकर बसने का आवागमन',
        es: 'el movimiento de personas de un lugar para establecerse en otro',
        fr: 'le mouvement de personnes d\'un endroit pour s\'installer dans un autre',
        ar: 'the movement of people from one place to settle in another',
        de: 'the movement of people from one place to settle in another'
    }, { setId: 'b2-set-01' }),
    ...concept4('b2-soc-human-rights', 'society', ['11-13', '14-18'], '✊', 'B2', {
        en: { word: 'human rights', audioSuffix: 'human_rights' },
        es: { word: 'derechos humanos', gender: 'M', article: 'los', audioSuffix: 'derechos_humanos' },
        fr: { word: 'droits de l\'homme', gender: 'M', article: 'les', audioSuffix: 'droits_homme' },
        hi: { word: 'मानवाधिकार', audioSuffix: 'manavaadhikar' }
    }, {
        en: 'basic rights that every person is entitled to, regardless of background',
        hi: 'मूल अधिकार जो पृष्ठभूमि की परवाह किए बिना हर व्यक्ति को मिले होते हैं',
        es: 'derechos básicos que toda persona tiene, independientemente de su origen',
        fr: 'droits fondamentaux auxquels toute personne a droit, quelle que soit son origine',
        ar: 'basic rights that every person is entitled to, regardless of background',
        de: 'basic rights that every person is entitled to, regardless of background'
    }, { setId: 'b2-set-01' }),
];
