// @languagebee-mode
/**
 * LanguageBee — B1 Culture (8 concepts × 4 languages = 32 entries)
 * Age bands: 8-10, 11-13 | CEFR: B1 | Set: b1-set-01
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';

export const B1_CULTURE_WORDS: LangWord[] = [

  ...concept4('b1-cult-music', 'culture', ['8-10', '11-13'], '🎵', 'B1', {
    en: { word: 'music' },
    es: { word: 'música', gender: 'F', article: 'la', audioSuffix: 'musica' },
    fr: { word: 'musique', gender: 'F', article: 'la' },
    hi: { word: 'संगीत', audioSuffix: 'sangeet' },
  }, {
    en: 'organised sound that creates rhythm and melody',
    hi: 'संगठित ध्वनि जो लय और माधुर्य बनाती है',
    es: 'sonido organizado que crea ritmo y melodía',
    fr: 'son organisé qui crée rythme et mélodie',
  }, { setId: 'b1-set-01' }),

  ...concept4('b1-cult-art', 'culture', ['8-10', '11-13'], '🎨', 'B1', {
    en: { word: 'art' },
    es: { word: 'arte', gender: 'M', article: 'el' },
    fr: { word: 'art', gender: 'M', article: 'l\'', audioSuffix: 'art' },
    hi: { word: 'कला', audioSuffix: 'kala' },
  }, {
    en: 'creative work such as painting, sculpture, or drawing',
    hi: 'रचनात्मक कार्य जैसे चित्रकला, मूर्तिकला या ड्राइंग',
    es: 'trabajo creativo como pintura, escultura o dibujo',
    fr: 'travail créatif comme la peinture, la sculpture ou le dessin',
  }, { setId: 'b1-set-01' }),

  ...concept4('b1-cult-language', 'culture', ['8-10', '11-13'], '🗣️', 'B1', {
    en: { word: 'language' },
    es: { word: 'idioma', gender: 'M', article: 'el' },
    fr: { word: 'langue', gender: 'F', article: 'la' },
    hi: { word: 'भाषा', audioSuffix: 'bhasha' },
  }, {
    en: 'a system of words and rules used by people to communicate',
    hi: 'शब्दों और नियमों की एक प्रणाली जिसका उपयोग लोग संचार के लिए करते हैं',
    es: 'un sistema de palabras y reglas utilizado por las personas para comunicarse',
    fr: 'un système de mots et de règles utilisé par les gens pour communiquer',
  }, { setId: 'b1-set-01' }),

  ...concept4('b1-cult-story', 'culture', ['8-10', '11-13'], '📖', 'B1', {
    en: { word: 'story' },
    es: { word: 'historia', gender: 'F', article: 'la' },
    fr: { word: 'histoire', gender: 'F', article: 'l\'', audioSuffix: 'histoire' },
    hi: { word: 'कहानी', audioSuffix: 'kahani' },
  }, {
    en: 'a spoken or written account of events, real or imagined',
    hi: 'वास्तविक या काल्पनिक घटनाओं का मौखिक या लिखित विवरण',
    es: 'un relato oral o escrito de eventos, reales o imaginarios',
    fr: 'un récit oral ou écrit d\'événements, réels ou imaginaires',
  }, { setId: 'b1-set-01' }),

  ...concept4('b1-cult-dance', 'culture', ['8-10', '11-13'], '💃', 'B1', {
    en: { word: 'dance' },
    es: { word: 'danza', gender: 'F', article: 'la' },
    fr: { word: 'danse', gender: 'F', article: 'la' },
    hi: { word: 'नृत्य', audioSuffix: 'nritya' },
  }, {
    en: 'moving your body rhythmically to music or as an art form',
    hi: 'संगीत के साथ या कला के रूप में लयबद्ध तरीके से अपने शरीर को हिलाना',
    es: 'mover tu cuerpo rítmicamente al son de la música o como forma de arte',
    fr: 'bouger son corps de façon rythmée au son de la musique ou comme forme d\'art',
  }, { setId: 'b1-set-01' }),

  ...concept4('b1-cult-costume', 'culture', ['8-10', '11-13'], '👘', 'B1', {
    en: { word: 'costume' },
    es: { word: 'traje típico', gender: 'M', article: 'el', audioSuffix: 'traje_tipico' },
    fr: { word: 'costume traditionnel', gender: 'M', article: 'le', audioSuffix: 'costume_traditionnel' },
    hi: { word: 'पोशाक', audioSuffix: 'poshak' },
  }, {
    en: 'traditional clothing worn during festivals or cultural events',
    hi: 'त्योहारों या सांस्कृतिक कार्यक्रमों में पहने जाने वाले पारंपरिक कपड़े',
    es: 'ropa tradicional usada durante festivales o eventos culturales',
    fr: 'vêtements traditionnels portés lors de festivals ou d\'événements culturels',
  }, { setId: 'b1-set-01' }),

  ...concept4('b1-cult-museum', 'culture', ['8-10', '11-13'], '🏛️', 'B1', {
    en: { word: 'museum' },
    es: { word: 'museo', gender: 'M', article: 'el' },
    fr: { word: 'musée', gender: 'M', article: 'le', audioSuffix: 'musee' },
    hi: { word: 'संग्रहालय', audioSuffix: 'sangrahalaay' },
  }, {
    en: 'a building where historical or cultural objects are displayed',
    hi: 'एक इमारत जहाँ ऐतिहासिक या सांस्कृतिक वस्तुएं प्रदर्शित की जाती हैं',
    es: 'un edificio donde se exhiben objetos históricos o culturales',
    fr: 'un bâtiment où des objets historiques ou culturels sont exposés',
  }, { setId: 'b1-set-01' }),

  ...concept4('b1-cult-celebrate', 'culture', ['8-10', '11-13'], '🎊', 'B1', {
    en: { word: 'celebrate' },
    es: { word: 'celebrar' },
    fr: { word: 'célébrer', audioSuffix: 'celebrer' },
    hi: { word: 'मनाना', audioSuffix: 'manana' },
  }, {
    en: 'to do something enjoyable on a special occasion',
    hi: 'किसी विशेष अवसर पर कुछ आनंददायक करना',
    es: 'hacer algo agradable en una ocasión especial',
    fr: 'faire quelque chose de plaisant lors d\'une occasion spéciale',
  }, { setId: 'b1-set-01' }),

];

