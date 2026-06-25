/**
 * Think-Feel — Question Data Index
 *
 * ALL consequence question content for the Think-Feel module lives here.
 * This is the SINGLE source of truth for think-feel question data.
 *
 * Architecture rule (MODULE_BIBLE §3.2 — NON-NEGOTIABLE):
 *   Module data MUST be co-located inside <module>/data/
 *   NEVER import think-feel data from apps/web/src/data/
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * GOLDEN RULE: 5 questions per EQ sub-skill per eligible age band (April 2026)
 * @see copilot-instructions.md §CONTENT_COVERAGE_GOLDEN_RULE
 *
 * EQ Sub-skill Taxonomy (from canonical skill taxonomy):
 *   EQ_EMPATHY            — ages 3-17: recognising and sharing others' feelings
 *   EQ_EMOTION_RECOGNITION — ages 3-17: identifying emotions in self and others
 *   EQ_SELF_REGULATION    — ages 3-17: managing strong feelings constructively
 *   EQ_COMMUNICATION      — ages 5-17: expressing needs clearly and assertively
 *   EQ_PROBLEM_SOLVING    — ages 5-17: solving interpersonal/social challenges
 *   EQ_SOCIAL_AWARENESS   — ages 5-17: understanding group dynamics and norms
 *   EQ_PERSPECTIVE_TAKING — ages 7-17: understanding another person's viewpoint
 *   EQ_CONFLICT_RESOLUTION — ages 7-17: resolving disagreements constructively
 *   EQ_RESILIENCE         — ages 8-17: bouncing back from setbacks
 *   EQ_SELF_AWARENESS     — ages 5-17: knowing your own emotions and patterns
 *
 * Coverage target: 5 Qs × eligible bands per sub-skill = ~225 total
 * Migration TODO: migrate 'skill' field to EQ_* taxonomy in all question files
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Reference: time-quest/worlds/worldDefinitions.ts follows the same pattern.
 */

import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

/**
 * EQ Sub-skill coverage requirement (Golden Rule).
 * Each entry lists the age bands that require 5 questions minimum.
 * Used by content.compliance.test.ts assertions.
 */
export const EQ_SUBSKILL_COVERAGE_REQUIREMENT: Record<string, string[]> = {
  EQ_EMOTION_AWARENESS:    ['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_SELF_AWARENESS:       ['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_EMOTION_UNDERSTANDING:['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_SELF_REGULATION:      ['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_EMPATHY:              ['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_SOCIAL_SKILLS:        ['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_CONFLICT_RESOLUTION:  ['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_RELATIONSHIPS:        ['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_ETHICS:               ['3-5', '6-7', '8-10', '11-13', '14-18'],
  EQ_RESILIENCE:           ['3-5', '6-7', '8-10', '11-13', '14-18'],
};

/** Minimum questions per EQ sub-skill per eligible age band (Golden Rule) */
export const EQ_COVERAGE_MIN_PER_BAND = 5;

// ── Question Set Definitions (§27 Question Set Management) ────────────────────
export { QUESTION_SET_DEFINITIONS as EQ_QUESTION_SET_DEFINITIONS, getCompleteSets as getEQCompleteSets, getSetCoverageAudit as getEQSetCoverageAudit, EQ_SUBSKILL_MIN_AGE } from './sets/index';

// ── Dimensioned EQ questions (Phase 0-1 compliant) ───────────────────────────
export { EQ_DIMENSIONED_QUESTIONS, getEQQuestions, EQ_CANONICAL_COVERAGE, COVERAGE_MIN_PER_BAND, SETS_PER_BAND } from './eqDimensionedQuestions';

// ── Age-band question banks ──────────────────────────────────────────────────
export { consequenceQuestionsAge3to5 } from './consequenceQuestionsAge3to5';
export { consequenceQuestionsAges3to7Easy } from './consequenceQuestionsAges3to7Easy';
export { additionalConsequenceQuestions } from './consequenceQuestionsExtended';
export { consequenceQuestionsAge8to10 } from './consequenceQuestionsAge8to10';
export { consequenceQuestionsAge11to13 } from './consequenceQuestionsAge11to13';
export { consequenceQuestionsAge14to17 } from './consequenceQuestionsAge14to17';

// ── Inline base questions (ages 5-7, easy) ──────────────────────────────────
import { consequenceQuestionsAge3to5 } from './consequenceQuestionsAge3to5';
import { consequenceQuestionsAges3to7Easy } from './consequenceQuestionsAges3to7Easy';
import { additionalConsequenceQuestions } from './consequenceQuestionsExtended';
import { consequenceQuestionsAge8to10 } from './consequenceQuestionsAge8to10';
import { consequenceQuestionsAge11to13 } from './consequenceQuestionsAge11to13';
import { consequenceQuestionsAge14to17 } from './consequenceQuestionsAge14to17';

/**
 * Inline base questions (ages 5-7, kept for backward compatibility).
 * New content belongs in age-specific files above.
 */
export const consequenceQuestionsBase: ConsequenceQuestion[] = [
  // ── EMPATHY — Ages 5-7, Easy ───────────────────────────────────────────────
  {
    id: 'empathy-001',
    scenario: {
      setup: {
        en: "Max is playing with his favorite toy car. His friend Leo comes over and grabs it without asking.",
        hi: "मैक्स अपनी पसंदीदा खिलौना कार से खेल रहा है। उसका दोस्त लियो आता है और बिना पूछे उसे उठा लेता है।",
        es: "Max está jugando con su coche de juguete favorito. Su amigo Leo viene y lo coge sin preguntar.",
      },
      character: "Max",
      emotion: "surprised",
      otherCharacters: ["Leo"],
    },
    challenge: {
      en: "Max feels his face getting hot. What does Max do next?",
      hi: "मैक्स को अपना चेहरा गर्म होता महसूस होता है। मैक्स आगे क्या करता है?",
      es: "Max siente que su cara se calienta. ¿Qué hace Max a continuación?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Takes a deep breath and says 'Leo, I was playing with that. Can you ask first?'",
          hi: "गहरी सांस लेता है और कहता है 'लियो, मैं इससे खेल रहा था। क्या तुम पहले पूछ सकते हो?'",
          es: "Respira profundo y dice 'Leo, estaba jugando con eso. ¿Puedes pedir primero?'",
        },
        consequence: {
          immediate: {
            en: "Leo looks surprised, then says 'Oh, sorry! Can I play with it after you?'",
            hi: "लियो हैरान दिखता है, फिर कहता है 'ओह, माफ करो! क्या मैं तुम्हारे बाद इससे खेल सकता हूँ?'",
            es: "Leo parece sorprendido, luego dice '¡Oh, lo siento! ¿Puedo jugar con él después de ti?'",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "Max and Leo figured it out together",
            hi: "मैक्स और लियो ने मिलकर इसे सुलझाया",
            es: "Max y Leo lo resolvieron juntos",
          },
        },
        thinkingPattern: "Self-regulation + Communication",
        helpfulness: 5,
        emoji: "🗣️",
      },
      {
        id: 'b',
        action: {
          en: "Grabs the toy back quickly",
          hi: "खिलौना जल्दी से वापस ले लेता है",
          es: "Coge el juguete de vuelta rápidamente",
        },
        consequence: {
          immediate: {
            en: "Leo says 'Hey!' and looks upset. Now both boys are frowning.",
            hi: "लियो कहता है 'अरे!' और परेशान दिखता है। अब दोनों लड़के भौंचक्के हैं।",
            es: "Leo dice '¡Oye!' y parece molesto. Ahora los dos niños están frunciendo el ceño.",
          },
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: {
            en: "The problem got bigger",
            hi: "समस्या बड़ी हो गई",
            es: "El problema se hizo más grande",
          },
        },
        thinkingPattern: "Reactive response",
        helpfulness: 2,
        emoji: "👋",
      },
      {
        id: 'c',
        action: {
          en: "Walks away and finds a grown-up",
          hi: "चला जाता है और किसी बड़े को ढूंढता है",
          es: "Se aleja y encuentra a un adulto",
        },
        consequence: {
          immediate: {
            en: "The teacher helps them talk it through. It takes longer but everyone feels heard.",
            hi: "अध्यापक उन्हें बात करने में मदद करती हैं। इसमें अधिक समय लगता है लेकिन सबको सुना महसूस होता है।",
            es: "La maestra les ayuda a hablar. Tarda más pero todos se sienten escuchados.",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "Sometimes getting help is smart",
            hi: "कभी-कभी मदद लेना समझदारी है",
            es: "A veces pedir ayuda es inteligente",
          },
        },
        thinkingPattern: "Help-seeking",
        helpfulness: 4,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: {
          en: "Says nothing but feels angry inside",
          hi: "कुछ नहीं कहता लेकिन अंदर से गुस्सा महसूस करता है",
          es: "No dice nada pero se siente enojado por dentro",
        },
        consequence: {
          immediate: {
            en: "Leo keeps playing, not knowing Max is upset. Max's stomach starts to hurt.",
            hi: "लियो खेलता रहता है, यह नहीं जानता कि मैक्स परेशान है। मैक्स का पेट दर्द करने लगता है।",
            es: "Leo sigue jugando, sin saber que Max está molesto. A Max le empieza a doler el estómago.",
          },
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: {
            en: "The problem didn't go away",
            hi: "समस्या दूर नहीं हुई",
            es: "El problema no desapareció",
          },
        },
        thinkingPattern: "Suppression",
        helpfulness: 2,
        emoji: "😶",
      },
    ],
    reflection: {
      prompt: {
        en: "What did you notice about how Max's choice changed what happened next?",
        hi: "आपने क्या देखा कि मैक्स की पसंद ने आगे क्या हुआ उसे कैसे बदला?",
        es: "¿Qué notaste sobre cómo la elección de Max cambió lo que pasó después?",
      },
      insightToReveal: {
        en: "When we share how we feel, others can understand and help",
        hi: "जब हम बताते हैं कि हम कैसा महसूस करते हैं, तो दूसरे समझ सकते हैं और मदद कर सकते हैं",
        es: "Cuando compartimos cómo nos sentimos, los demás pueden entender y ayudar",
      },
    },
    skill: "empathy",
    ageGroup: "6-7",
    difficulty: "easy",
    tags: ["friendship", "conflict", "communication"],
  },

  // ── EMOTION — Ages 5-7, Easy ───────────────────────────────────────────────
  {
    id: 'emotion-001',
    scenario: {
      setup: {
        en: "Sara's mom says they can't go to the park today because it's raining outside.",
        hi: "सारा की माँ कहती हैं कि वे आज पार्क नहीं जा सकते क्योंकि बाहर बारिश हो रही है।",
        es: "La mamá de Sara dice que no pueden ir al parque hoy porque está lloviendo.",
      },
      character: "Sara",
      emotion: "sad",
    },
    challenge: {
      en: "Sara feels disappointed. What does Sara do?",
      hi: "सारा निराश महसूस करती है। सारा क्या करती है?",
      es: "Sara se siente decepcionada. ¿Qué hace Sara?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'I'm sad we can't go, but maybe we can do something fun inside?'",
          hi: "कहती है 'मुझे दुख है कि हम नहीं जा सकते, लेकिन शायद हम अंदर कुछ मज़ेदार कर सकते हैं?'",
          es: "Dice 'Me da pena que no podamos ir, ¿pero quizás podemos hacer algo divertido dentro?'",
        },
        consequence: {
          immediate: {
            en: "Mom smiles and says 'Great idea! Let's build a blanket fort!'",
            hi: "माँ मुस्कुराती हैं और कहती हैं 'बढ़िया विचार! चलो कंबल का किला बनाते हैं!'",
            es: "Mamá sonríe y dice '¡Qué buena idea! ¡Construyamos un fuerte de mantas!'",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Sara found a new kind of fun",
            hi: "सारा ने एक नए तरह का मज़ा खोजा",
            es: "Sara encontró un nuevo tipo de diversión",
          },
        },
        thinkingPattern: "Emotion naming + Problem-solving",
        helpfulness: 5,
        emoji: "💬",
      },
      {
        id: 'b',
        action: {
          en: "Stomps feet and yells 'That's not fair!'",
          hi: "पैर पटकती है और चिल्लाती है 'यह उचित नहीं है!'",
          es: "Patalea y grita '¡Eso no es justo!'",
        },
        consequence: {
          immediate: {
            en: "Mom looks tired and says 'Please calm down.' Sara feels worse.",
            hi: "माँ थकी हुई दिखती हैं और कहती हैं 'कृपया शांत हो जाओ।' सारा और बुरा महसूस करती है।",
            es: "Mamá parece cansada y dice 'Por favor cálmate.' Sara se siente peor.",
          },
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Reactive expression",
        helpfulness: 2,
        emoji: "😤",
      },
      {
        id: 'c',
        action: {
          en: "Goes to her room and draws a picture of the park",
          hi: "अपने कमरे में जाती है और पार्क का चित्र बनाती है",
          es: "Va a su habitación y dibuja un cuadro del parque",
        },
        consequence: {
          immediate: {
            en: "Sara feels a little better while drawing. She imagines playing there tomorrow.",
            hi: "सारा चित्र बनाते समय थोड़ा बेहतर महसूस करती है। वह कल वहाँ खेलने की कल्पना करती है।",
            es: "Sara se siente un poco mejor mientras dibuja. Se imagina jugando allí mañana.",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "Drawing helped Sara feel better",
            hi: "चित्र बनाने से सारा को बेहतर महसूस हुआ",
            es: "Dibujar ayudó a Sara a sentirse mejor",
          },
        },
        thinkingPattern: "Self-soothing",
        helpfulness: 4,
        emoji: "🎨",
      },
      {
        id: 'd',
        action: {
          en: "Says nothing and watches TV all day",
          hi: "कुछ नहीं कहती और पूरे दिन टीवी देखती है",
          es: "No dice nada y mira televisión todo el día",
        },
        consequence: {
          immediate: {
            en: "Sara still feels sad. The day goes by slowly.",
            hi: "सारा अभी भी उदास महसूस करती है। दिन धीरे-धीरे बीतता है।",
            es: "Sara sigue sintiéndose triste. El día pasa lentamente.",
          },
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 2,
        emoji: "📺",
      },
    ],
    reflection: {
      prompt: {
        en: "How did Sara's choice change how she felt?",
        hi: "सारा की पसंद ने उसके महसूस करने के तरीके को कैसे बदला?",
        es: "¿Cómo cambió la elección de Sara cómo se sintió?",
      },
      insightToReveal: {
        en: "We can't always change what happens, but we can choose how to respond",
        hi: "हम हमेशा यह नहीं बदल सकते कि क्या होता है, लेकिन हम यह चुन सकते हैं कि कैसे प्रतिक्रिया करें",
        es: "No siempre podemos cambiar lo que pasa, pero podemos elegir cómo responder",
      },
    },
    skill: "emotion",
    ageGroup: "6-7",
    difficulty: "easy",
    tags: ["disappointment", "coping", "flexibility"],
  },

  // ── PROBLEM-SOLVING — Ages 8-10, Medium ───────────────────────────────────
  {
    id: 'problem-001',
    scenario: {
      setup: {
        en: "Jamie has a big project due tomorrow, but just realized an important piece is missing from the supplies.",
        hi: "जेमी का कल एक बड़ा प्रोजेक्ट जमा करना है, लेकिन अभी पता चला कि सामग्री में एक महत्वपूर्ण चीज़ नहीं है।",
        es: "Jamie tiene un gran proyecto que entregar mañana, pero acaba de darse cuenta de que falta una pieza importante de los materiales.",
      },
      character: "Jamie",
      emotion: "worried",
    },
    challenge: {
      en: "Jamie only has one hour before the store closes. What does Jamie do?",
      hi: "जेमी के पास दुकान बंद होने से पहले सिर्फ एक घंटा है। जेमी क्या करता है?",
      es: "Jamie solo tiene una hora antes de que cierre la tienda. ¿Qué hace Jamie?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Makes a list of what's needed and asks a parent to drive to the store",
          hi: "क्या चाहिए उसकी सूची बनाता है और माता-पिता से दुकान तक ले जाने के लिए कहता है",
          es: "Hace una lista de lo que se necesita y le pide a uno de sus padres que lo lleve a la tienda",
        },
        consequence: {
          immediate: {
            en: "They get the supplies with 10 minutes to spare. Jamie feels relieved.",
            hi: "वे 10 मिनट बचे हुए के साथ सामग्री प्राप्त करते हैं। जेमी को राहत मिलती है।",
            es: "Consiguen los materiales con 10 minutos de sobra. Jamie se siente aliviado.",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "Planning ahead solved the problem",
            hi: "पहले से योजना बनाने से समस्या सुलझी",
            es: "Planificar con anticipación resolvió el problema",
          },
        },
        thinkingPattern: "Planning + Help-seeking",
        helpfulness: 5,
        emoji: "📝",
      },
      {
        id: 'b',
        action: {
          en: "Decides to use different materials that are already at home",
          hi: "घर पर पहले से मौजूद अलग सामग्री का उपयोग करने का फैसला करता है",
          es: "Decide usar diferentes materiales que ya tiene en casa",
        },
        consequence: {
          immediate: {
            en: "Jamie gets creative with what's available. The project looks different but works!",
            hi: "जेमी उपलब्ध चीज़ों के साथ रचनात्मक हो जाता है। प्रोजेक्ट अलग दिखता है लेकिन काम करता है!",
            es: "¡Jamie se vuelve creativo con lo que hay disponible. El proyecto se ve diferente pero funciona!",
          },
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: {
            en: "Sometimes constraints spark creativity",
            hi: "कभी-कभी बाधाएं रचनात्मकता को प्रेरित करती हैं",
            es: "A veces las limitaciones generan creatividad",
          },
        },
        thinkingPattern: "Adaptive thinking",
        helpfulness: 5,
        emoji: "💡",
      },
      {
        id: 'c',
        action: {
          en: "Panics and does nothing, hoping it will work out",
          hi: "घबरा जाता है और कुछ नहीं करता, उम्मीद करता है कि सब ठीक हो जाएगा",
          es: "Se asusta y no hace nada, esperando que todo salga bien",
        },
        consequence: {
          immediate: {
            en: "An hour passes. The store closes. Jamie still doesn't have the supplies.",
            hi: "एक घंटा बीत जाता है। दुकान बंद हो जाती है। जेमी के पास अभी भी सामग्री नहीं है।",
            es: "Pasa una hora. La tienda cierra. Jamie todavía no tiene los materiales.",
          },
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "Avoidance under stress",
        helpfulness: 1,
        emoji: "😰",
      },
      {
        id: 'd',
        action: {
          en: "Calls a friend to ask if they have extra supplies to share",
          hi: "किसी दोस्त को फोन करके पूछता है कि क्या उनके पास साझा करने के लिए अतिरिक्त सामग्री है",
          es: "Llama a un amigo para preguntar si tiene materiales de sobra para compartir",
        },
        consequence: {
          immediate: {
            en: "The friend has extras! They arrange to meet. Problem solved.",
            hi: "दोस्त के पास अतिरिक्त सामग्री है! वे मिलने की व्यवस्था करते हैं। समस्या हल हो गई।",
            es: "¡El amigo tiene de sobra! Se organizan para verse. Problema resuelto.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Friends can help when we ask",
            hi: "जब हम पूछते हैं तो दोस्त मदद कर सकते हैं",
            es: "Los amigos pueden ayudar cuando pedimos",
          },
        },
        thinkingPattern: "Resourcefulness",
        helpfulness: 5,
        emoji: "📞",
      },
    ],
    reflection: {
      prompt: {
        en: "What made some choices work better than others?",
        hi: "कुछ पसंद दूसरों से बेहतर क्यों काम कीं?",
        es: "¿Qué hizo que algunas elecciones funcionaran mejor que otras?",
      },
      insightToReveal: {
        en: "When we face problems, taking action (even small steps) usually helps more than waiting",
        hi: "जब हम समस्याओं का सामना करते हैं, तो कार्य करना (यहाँ तक कि छोटे कदम) प्रतीक्षा करने से अधिक मदद करता है",
        es: "Cuando enfrentamos problemas, actuar (incluso con pequeños pasos) generalmente ayuda más que esperar",
      },
    },
    skill: "problem-solving",
    ageGroup: "8-10",
    difficulty: "medium",
    tags: ["planning", "resourcefulness", "time-pressure"],
  },

  // ── LOGIC — Ages 8-10, Medium ─────────────────────────────────────────────
  {
    id: 'logic-001',
    scenario: {
      setup: {
        en: "Alex needs to water 4 plants, feed the fish, and finish homework before dinner in 45 minutes. Watering takes 5 minutes per plant, fish takes 5 minutes, homework takes 20 minutes.",
        hi: "एलेक्स को 45 मिनट में रात के खाने से पहले 4 पौधों को पानी देना है, मछली को खाना देना है, और होमवर्क खत्म करना है। प्रत्येक पौधे को पानी देने में 5 मिनट, मछली को 5 मिनट, होमवर्क को 20 मिनट लगते हैं।",
        es: "Alex necesita regar 4 plantas, alimentar al pez y terminar la tarea antes de cenar en 45 minutos. Regar tarda 5 minutos por planta, el pez 5 minutos, la tarea 20 minutos.",
      },
      character: "Alex",
      emotion: "calm",
    },
    challenge: {
      en: "How should Alex organize the tasks?",
      hi: "एलेक्स को कार्यों को कैसे व्यवस्थित करना चाहिए?",
      es: "¿Cómo debería Alex organizar las tareas?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Does homework first (20 min), then plants (20 min), then fish (5 min) = 45 min exactly",
          hi: "पहले होमवर्क करता है (20 मिनट), फिर पौधे (20 मिनट), फिर मछली (5 मिनट) = ठीक 45 मिनट",
          es: "Hace la tarea primero (20 min), luego las plantas (20 min), luego el pez (5 min) = exactamente 45 min",
        },
        consequence: {
          immediate: {
            en: "Alex finishes right as dinner is called. Perfect timing!",
            hi: "एलेक्स ठीक तब खत्म करता है जब खाने के लिए बुलाया जाता है। सटीक समय!",
            es: "¡Alex termina justo cuando llaman a cenar. ¡Tiempo perfecto!",
          },
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: {
            en: "Planning the order saved time",
            hi: "क्रम की योजना बनाने से समय बचा",
            es: "Planificar el orden ahorró tiempo",
          },
        },
        thinkingPattern: "Sequential planning",
        helpfulness: 5,
        emoji: "📋",
      },
      {
        id: 'b',
        action: {
          en: "Starts with plants, gets distracted looking at bugs, forgets the time",
          hi: "पौधों से शुरू करता है, कीड़े देखने में विचलित हो जाता है, समय भूल जाता है",
          es: "Empieza con las plantas, se distrae mirando insectos, olvida el tiempo",
        },
        consequence: {
          immediate: {
            en: "Alex only finishes the plants and fish. Homework isn't done.",
            hi: "एलेक्स केवल पौधे और मछली का काम खत्म करता है। होमवर्क नहीं हुआ।",
            es: "Alex solo termina las plantas y el pez. La tarea no está hecha.",
          },
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "Distraction without monitoring",
        helpfulness: 2,
        emoji: "🐛",
      },
      {
        id: 'c',
        action: {
          en: "Does homework (20 min) while waiting for plants to soak (parallel task)",
          hi: "होमवर्क करता है (20 मिनट) जब पौधे पानी सोख रहे हों (समानांतर कार्य)",
          es: "Hace la tarea (20 min) mientras espera que las plantas absorban agua (tarea paralela)",
        },
        consequence: {
          immediate: {
            en: "Alex finishes everything with 10 minutes to spare!",
            hi: "एलेक्स 10 मिनट बचाकर सब कुछ खत्म कर लेता है!",
            es: "¡Alex termina todo con 10 minutos de sobra!",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Some tasks can happen at the same time",
            hi: "कुछ काम एक साथ हो सकते हैं",
            es: "Algunas tareas pueden hacerse al mismo tiempo",
          },
        },
        thinkingPattern: "Parallel processing",
        helpfulness: 5,
        emoji: "⏱️",
      },
      {
        id: 'd',
        action: {
          en: "Decides homework is too hard and plays video games instead",
          hi: "फैसला करता है होमवर्क बहुत कठिन है और इसके बजाय वीडियो गेम खेलता है",
          es: "Decide que la tarea es demasiado difícil y juega videojuegos en cambio",
        },
        consequence: {
          immediate: {
            en: "Nothing gets done. Alex has to do everything after dinner, missing game time.",
            hi: "कुछ नहीं होता। एलेक्स को रात के खाने के बाद सब कुछ करना पड़ता है, खेल का समय छूट जाता है।",
            es: "No se hace nada. Alex tiene que hacer todo después de cenar, perdiendo tiempo de juego.",
          },
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 1,
        emoji: "🎮",
      },
    ],
    reflection: {
      prompt: {
        en: "Which thinking patterns helped Alex use time wisely?",
        hi: "किन सोच के तरीकों ने एलेक्स को समय का सदुपयोग करने में मदद की?",
        es: "¿Qué patrones de pensamiento ayudaron a Alex a usar el tiempo sabiamente?",
      },
      insightToReveal: {
        en: "Planning the order of tasks and doing parallel tasks can save time",
        hi: "कार्यों का क्रम तय करना और समानांतर कार्य करना समय बचा सकता है",
        es: "Planificar el orden de las tareas y hacer tareas paralelas puede ahorrar tiempo",
      },
    },
    skill: "logic",
    ageGroup: "8-10",
    difficulty: "medium",
    tags: ["time-management", "planning", "sequencing"],
  },

  // ── EMPATHY — Ages 11-13, Hard ────────────────────────────────────────────
  {
    id: 'empathy-002',
    scenario: {
      setup: {
        en: "Taylor notices that their friend Jordan has been sitting alone at lunch for the past week. Other classmates are spreading rumors about Jordan.",
        hi: "टेलर देखता है कि उसका दोस्त जॉर्डन पिछले एक हफ्ते से दोपहर के खाने पर अकेला बैठ रहा है। अन्य सहपाठी जॉर्डन के बारे में अफवाहें फैला रहे हैं।",
        es: "Taylor nota que su amigo Jordan ha estado sentado solo en el almuerzo durante la última semana. Otros compañeros están difundiendo rumores sobre Jordan.",
      },
      character: "Taylor",
      emotion: "worried",
      otherCharacters: ["Jordan"],
    },
    challenge: {
      en: "Taylor has to decide what to do about the situation.",
      hi: "टेलर को इस स्थिति के बारे में क्या करना है यह फैसला करना है।",
      es: "Taylor tiene que decidir qué hacer sobre la situación.",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Sits with Jordan and asks 'Hey, I've noticed you've been alone. Want to talk?'",
          hi: "जॉर्डन के साथ बैठता है और पूछता है 'हे, मैंने देखा है कि तुम अकेले रहे हो। बात करना चाहते हो?'",
          es: "Se sienta con Jordan y pregunta '¡Oye, he notado que has estado solo. ¿Quieres hablar?'",
        },
        consequence: {
          immediate: {
            en: "Jordan looks relieved and shares what's been happening. They feel less alone.",
            hi: "जॉर्डन राहत महसूस करता है और बताता है क्या हो रहा है। वे कम अकेले महसूस करते हैं।",
            es: "Jordan parece aliviado y comparte lo que ha pasado. Se siente menos solo.",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "Being present matters more than having answers",
            hi: "उपस्थित रहना उत्तर देने से अधिक महत्वपूर्ण है",
            es: "Estar presente importa más que tener respuestas",
          },
        },
        thinkingPattern: "Active compassion",
        helpfulness: 5,
        emoji: "🤝",
      },
      {
        id: 'b',
        action: {
          en: "Tells a teacher about the rumors without talking to Jordan first",
          hi: "पहले जॉर्डन से बात किए बिना अध्यापक को अफवाहों के बारे में बताता है",
          es: "Le cuenta a la maestra sobre los rumores sin hablar primero con Jordan",
        },
        consequence: {
          immediate: {
            en: "The teacher addresses it, but Jordan feels embarrassed that it became a bigger deal.",
            hi: "अध्यापक इसे संबोधित करती हैं, लेकिन जॉर्डन को शर्म आती है कि यह बड़ा मामला बन गया।",
            es: "La maestra lo aborda, pero Jordan se siente avergonzado de que se haya hecho un gran problema.",
          },
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: {
            en: "Help is good, but checking with the person first shows respect",
            hi: "मदद अच्छी है, लेकिन पहले व्यक्ति से जाँचना सम्मान दिखाता है",
            es: "Ayudar está bien, pero consultar primero con la persona muestra respeto",
          },
        },
        thinkingPattern: "Well-intentioned but missed perspective",
        helpfulness: 3,
        emoji: "👨‍🏫",
      },
      {
        id: 'c',
        action: {
          en: "Defends Jordan loudly in front of everyone: 'Stop spreading those lies!'",
          hi: "सबके सामने जोर से जॉर्डन का बचाव करता है: 'वे झूठ फैलाना बंद करो!'",
          es: "Defiende a Jordan en voz alta frente a todos: '¡Dejen de difundir esas mentiras!'",
        },
        consequence: {
          immediate: {
            en: "Some people stop, but others start rumors about Taylor too. Jordan feels awkward.",
            hi: "कुछ लोग रुकते हैं, लेकिन दूसरे टेलर के बारे में भी अफवाहें शुरू कर देते हैं। जॉर्डन को अजीब लगता है।",
            es: "Algunos se detienen, pero otros empiezan a hacer rumores sobre Taylor también. Jordan se siente incómodo.",
          },
          characterReaction: "confused",
          situationChange: "stays-same",
          longTermHint: {
            en: "Public confrontation can backfire",
            hi: "सार्वजनिक टकराव उल्टा पड़ सकता है",
            es: "La confrontación pública puede salir mal",
          },
        },
        thinkingPattern: "Confrontational defense",
        helpfulness: 3,
        emoji: "📢",
      },
      {
        id: 'd',
        action: {
          en: "Thinks 'It's not my problem' and does nothing",
          hi: "सोचता है 'यह मेरी समस्या नहीं है' और कुछ नहीं करता",
          es: "Piensa 'No es mi problema' y no hace nada",
        },
        consequence: {
          immediate: {
            en: "The rumors continue. Jordan looks sadder each day. Taylor feels guilty.",
            hi: "अफवाहें जारी रहती हैं। जॉर्डन हर दिन और उदास दिखता है। टेलर को अपराध-बोध महसूस होता है।",
            es: "Los rumores continúan. Jordan parece más triste cada día. Taylor se siente culpable.",
          },
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Bystander passivity",
        helpfulness: 1,
        emoji: "🚶‍♂️",
      },
    ],
    reflection: {
      prompt: {
        en: "Why might some ways of helping work better than others?",
        hi: "मदद करने के कुछ तरीके दूसरों से बेहतर क्यों काम कर सकते हैं?",
        es: "¿Por qué algunas formas de ayudar pueden funcionar mejor que otras?",
      },
      insightToReveal: {
        en: "The best help often starts with listening and understanding before acting",
        hi: "सबसे अच्छी मदद अक्सर कार्य करने से पहले सुनने और समझने से शुरू होती है",
        es: "La mejor ayuda a menudo comienza escuchando y entendiendo antes de actuar",
      },
    },
    skill: "empathy",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["social-dynamics", "bullying", "friendship", "courage"],
  },
];

// ── Combined pool (all age groups) ──────────────────────────────────────────
export const allConsequenceQuestions: ConsequenceQuestion[] = [
  ...consequenceQuestionsBase,
  ...consequenceQuestionsAges3to7Easy,
  ...additionalConsequenceQuestions,
  ...consequenceQuestionsAge3to5,
  ...consequenceQuestionsAge8to10,
  ...consequenceQuestionsAge11to13,
  ...consequenceQuestionsAge14to17,
];

// ── Backward-compat named export used by legacy consumers ────────────────────
/** @deprecated Use allConsequenceQuestions instead */
export const consequenceQuestions = consequenceQuestionsBase;

// ── Filter helper ────────────────────────────────────────────────────────────
export const getConsequenceQuestions = (options?: {
  skill?: string;
  ageGroup?: string;
  difficulty?: string;
  count?: number;
}): ConsequenceQuestion[] => {
  let filtered = [...allConsequenceQuestions];

  if (options?.skill) filtered = filtered.filter(q => q.skill === options.skill);
  if (options?.ageGroup) filtered = filtered.filter(q => q.ageGroup === options.ageGroup);
  if (options?.difficulty) filtered = filtered.filter(q => q.difficulty === options.difficulty);

  filtered = filtered.sort(() => Math.random() - 0.5);
  if (options?.count) filtered = filtered.slice(0, options.count);

  return filtered;
};

export const getConsequenceQuestionCount = (): number => allConsequenceQuestions.length;

export const getConsequenceQuestionCountByAgeGroup = (): Record<string, number> => {
  const counts: Record<string, number> = {};
  allConsequenceQuestions.forEach(q => {
    counts[q.ageGroup] = (counts[q.ageGroup] || 0) + 1;
  });
  return counts;
};

