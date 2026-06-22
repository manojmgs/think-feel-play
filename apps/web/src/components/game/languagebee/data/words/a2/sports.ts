// @languagebee-mode
/**
 * LanguageBee — A2 Sports (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 5-7, 8-10
 * Set: a2-set1
 *
 * COMPLIANCE: All definitions have en + hi + es + fr (MODULE_BIBLE §13.2)
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const A2_SPORTS_WORDS: LangWord[] = [
    ...concept4('a2-sports-football', 'sports', ['5-7', '8-10'], '⚽', 'A2', {
        en: { word: 'football' },
        es: { word: 'fútbol', gender: 'M', article: 'el', audioSuffix: 'futbol' },
        fr: { word: 'football', gender: 'M', article: 'le' },
        hi: { word: 'फुटबॉल', audioSuffix: 'football' }
    }, {
        en: 'a team sport where you kick a round ball into a goal',
        hi: 'एक टीम खेल जिसमें गोल में एक गोल गेंद किक की जाती है',
        es: 'un deporte de equipo en el que se patea un balón redondo hacia una portería',
        fr: 'un sport d\'équipe où l\'on frappe un ballon rond dans un but avec les pieds',
        ar: 'a team sport where you kick a round ball into a goal',
        de: 'a team sport where you kick a round ball into a goal'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-sports-swimming', 'sports', ['5-7', '8-10'], '🏊', 'A2', {
        en: { word: 'swimming' },
        es: { word: 'natación', gender: 'F', article: 'la', audioSuffix: 'natacion' },
        fr: { word: 'natation', gender: 'F', article: 'la' },
        hi: { word: 'तैराकी', audioSuffix: 'tairaki' }
    }, {
        en: 'moving through water using your arms and legs',
        hi: 'हाथों और पैरों का उपयोग करके पानी में आगे बढ़ना',
        es: 'moverse por el agua usando los brazos y las piernas',
        fr: 'se déplacer dans l\'eau en utilisant les bras et les jambes',
        ar: 'moving through water using your arms and legs',
        de: 'moving through water using your arms and legs'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-sports-running', 'sports', ['5-7', '8-10'], '🏃', 'A2', {
        en: { word: 'running' },
        es: { word: 'carrera', gender: 'F', article: 'la' },
        fr: { word: 'course', gender: 'F', article: 'la' },
        hi: { word: 'दौड़', audioSuffix: 'daur' }
    }, {
        en: 'moving your legs fast to travel from one place to another quickly',
        hi: 'एक जगह से दूसरी जगह तेज़ी से जाने के लिए पैरों को तेज़ी से हिलाना',
        es: 'mover las piernas rápido para ir de un lugar a otro rápidamente',
        fr: 'bouger les jambes vite pour aller d\'un endroit à un autre rapidement',
        ar: 'moving your legs fast to travel from one place to another quickly',
        de: 'moving your legs fast to travel from one place to another quickly'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-sports-cricket', 'sports', ['5-7', '8-10'], '🏏', 'A2', {
        en: { word: 'cricket' },
        es: { word: 'críquet', gender: 'M', article: 'el', audioSuffix: 'criquet' },
        fr: { word: 'cricket', gender: 'M', article: 'le' },
        hi: { word: 'क्रिकेट', audioSuffix: 'cricket' }
    }, {
        en: 'a bat-and-ball team sport played on a large oval field',
        hi: 'एक बड़े अंडाकार मैदान पर खेला जाने वाला बैट-और-गेंद का टीम खेल',
        es: 'un deporte de equipo de bate y pelota jugado en un campo ovalado grande',
        fr: 'un sport d\'équipe de batte et balle joué sur un grand terrain ovale',
        ar: 'a bat-and-ball team sport played on a large oval field',
        de: 'a bat-and-ball team sport played on a large oval field'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-sports-bicycle', 'sports', ['5-7', '8-10'], '🚴', 'A2', {
        en: { word: 'bicycle' },
        es: { word: 'bicicleta', gender: 'F', article: 'la' },
        fr: { word: 'vélo', gender: 'M', article: 'le', audioSuffix: 'velo' },
        hi: { word: 'साइकिल', audioSuffix: 'cycle' }
    }, {
        en: 'a two-wheeled vehicle that you pedal with your feet',
        hi: 'दो पहियों वाला वाहन जिसे पैरों से पेडल करते हैं',
        es: 'un vehículo de dos ruedas que se pedalea con los pies',
        fr: 'un véhicule à deux roues que l\'on pédale avec les pieds',
        ar: 'a two-wheeled vehicle that you pedal with your feet',
        de: 'a two-wheeled vehicle that you pedal with your feet'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-sports-team', 'sports', ['5-7', '8-10'], '👥', 'A2', {
        en: { word: 'team' },
        es: { word: 'equipo', gender: 'M', article: 'el' },
        fr: { word: 'équipe', gender: 'F', article: "l'", audioSuffix: 'equipe' },
        hi: { word: 'टीम', audioSuffix: 'team' }
    }, {
        en: 'a group of people who play together on the same side in a sport',
        hi: 'लोगों का एक समूह जो किसी खेल में एक ही तरफ से मिलकर खेलते हैं',
        es: 'un grupo de personas que juegan juntas en el mismo lado en un deporte',
        fr: 'un groupe de personnes qui jouent ensemble du même côté dans un sport',
        ar: 'a group of people who play together on the same side in a sport',
        de: 'a group of people who play together on the same side in a sport'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-sports-ball', 'sports', ['5-7', '8-10'], '🏀', 'A2', {
        en: { word: 'ball' },
        es: { word: 'pelota', gender: 'F', article: 'la' },
        fr: { word: 'ballon', gender: 'M', article: 'le' },
        hi: { word: 'गेंद', audioSuffix: 'gend' }
    }, {
        en: 'a round object used in many sports and games',
        hi: 'कई खेलों में उपयोग की जाने वाली गोल वस्तु',
        es: 'un objeto redondo usado en muchos deportes y juegos',
        fr: 'un objet rond utilisé dans de nombreux sports et jeux',
        ar: 'a round object used in many sports and games',
        de: 'a round object used in many sports and games'
    }, { setId: 'a2-set1' }),
    ...concept4('a2-sports-game', 'sports', ['5-7', '8-10'], '🎮', 'A2', {
        en: { word: 'game' },
        es: { word: 'juego', gender: 'M', article: 'el' },
        fr: { word: 'jeu', gender: 'M', article: 'le' },
        hi: { word: 'खेल', audioSuffix: 'khel' }
    }, {
        en: 'an activity done for fun or competition that has rules',
        hi: 'मनोरंजन या प्रतियोगिता के लिए नियमों के साथ की जाने वाली गतिविधि',
        es: 'una actividad hecha por diversión o competición que tiene reglas',
        fr: 'une activité pratiquée pour le plaisir ou la compétition qui a des règles',
        ar: 'an activity done for fun or competition that has rules',
        de: 'an activity done for fun or competition that has rules'
    }, { setId: 'a2-set1' }),
];
