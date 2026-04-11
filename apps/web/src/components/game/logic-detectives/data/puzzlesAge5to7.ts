/**
 * Easy-Level Logic Detective (ScenarioQuestions) for Ages 5-7
 * Simple reasoning and planning scenarios
 *
 * i18n: ALL user-facing text is LocalizedString { en, hi, es } (MODULE_BIBLE §13.2)
 *
 * Design Principles:
 * - Visual/concrete thinking (no abstract concepts)
 * - 2-3 choices maximum
 * - Immediate, obvious outcomes
 * - No planning tokens at easy level
 * - Success-oriented (most choices work, but one is optimal)
 */

import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';

export const logicPuzzlesAge5to7: ScenarioQuestion[] = [
  // ============================================
  // 1. SIZE COMPARISON - Which Fits?
  // ============================================
  {
    id: 'easy-logic-size-1',
    ageBand: '8-12',
    difficulty: 'easy',
    domain: {
      primary: 'critical-thinking',
      secondary: [],
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['size-comparison', 'spatial-reasoning'],
        emotional: [],
        logical: ['matching'],
        mathematical: [],
        scientific: [],
        linguistic: [],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 0, efficientSolution: 0, novelStrategy: 0 },
      domainMultiplier: 1,
    },
    scenario: {
      text: {
        en: "You have a big teddy bear and three boxes: small, medium, and large.",
        hi: "तुम्हारे पास एक बड़ा टेडी बेयर है और तीन डिब्बे हैं: छोटा, मध्यम और बड़ा।",
        es: "Tienes un osito de peluche grande y tres cajas: pequeña, mediana y grande.",
      },
      visualAssets: {
        background: 'bg/indoor/room',
        characters: { main: 'char/toys/teddy_bear' },
        objects: ['obj/box_small', 'obj/box_medium', 'obj/box_large'],
      },
    },
    challenge: {
      en: "Which box can fit the big teddy bear?",
      hi: "बड़े टेडी बेयर के लिए कौन सा डिब्बा सही रहेगा?",
      es: "¿Qué caja puede contener al osito de peluche grande?",
    },
    choices: [
      {
        id: 'small-box',
        action: {
          en: "Try the small box",
          hi: "छोटा डिब्बा आजमाओ",
          es: "Prueba la caja pequeña",
        },
        emoji: '📦',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: {
              en: "Oh no! The teddy bear is way too big for this little box.",
              hi: "ओह! टेडी बेयर इस छोटे डिब्बे के लिए बहुत बड़ा है।",
              es: "¡Oh no! El osito de peluche es demasiado grande para esta cajita.",
            },
            visual: 'vfx/error',
            sound: 'sfx/error',
          },
          step2: {
            text: {
              en: "The bear's head sticks out. It doesn't fit!",
              hi: "भालू का सिर बाहर निकल रहा है। यह फिट नहीं हो रहा!",
              es: "La cabeza del oso sobresale. ¡No cabe!",
            },
            visual: 'char/toys/teddy_bear',
            sound: 'sfx/emotions/sad_tone',
          },
          step3: {
            text: {
              en: "Small things fit in small boxes, big things need big boxes.",
              hi: "छोटी चीजें छोटे डिब्बों में फिट होती हैं, बड़ी चीजों को बड़े डिब्बों की जरूरत है।",
              es: "Las cosas pequeñas caben en cajas pequeñas, las grandes necesitan cajas grandes.",
            },
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: {
            en: 'Try a bigger box!',
            hi: 'एक बड़ा डिब्बा आजमाओ!',
            es: '¡Prueba una caja más grande!',
          },
        },
      },
      {
        id: 'medium-box',
        action: {
          en: "Try the medium box",
          hi: "मध्यम डिब्बा आजमाओ",
          es: "Prueba la caja mediana",
        },
        emoji: '📦',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: {
              en: "Almost! But the teddy bear is squished and uncomfortable.",
              hi: "लगभग! लेकिन टेडी बेयर दबा हुआ और असहज है।",
              es: "¡Casi! Pero el osito de peluche está apretado e incómodo.",
            },
            visual: 'char/toys/teddy_bear',
            sound: 'sfx/squish',
          },
          step2: {
            text: {
              en: "The bear barely fits. A bigger box would be better!",
              hi: "भालू मुश्किल से फिट हो रहा है। एक बड़ा डिब्बा बेहतर होगा!",
              es: "El oso apenas cabe. ¡Una caja más grande sería mejor!",
            },
            visual: 'vfx/squeeze',
            sound: 'sfx/emotions/concerned',
          },
          step3: {
            text: {
              en: "Things should fit comfortably, not be squished.",
              hi: "चीजें आराम से फिट होनी चाहिए, दबी नहीं।",
              es: "Las cosas deben caber cómodamente, no apretadas.",
            },
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: {
            en: 'Can you find a box with more room?',
            hi: 'क्या तुम ज्यादा जगह वाला डिब्बा ढूंढ सकते हो?',
            es: '¿Puedes encontrar una caja con más espacio?',
          },
        },
      },
      {
        id: 'large-box',
        action: {
          en: "Use the large box",
          hi: "बड़ा डिब्बा इस्तेमाल करो",
          es: "Usa la caja grande",
        },
        emoji: '📦',
        outcome: 'optimal',
        attemptResult: {
          step1: {
            text: {
              en: "Great choice! The teddy bear fits perfectly in the large box!",
              hi: "बढ़िया चुनाव! टेडी बेयर बड़े डिब्बे में बिल्कुल सही फिट होता है!",
              es: "¡Gran elección! ¡El osito de peluche cabe perfectamente en la caja grande!",
            },
            visual: 'char/toys/teddy_bear',
            sound: 'sfx/success',
          },
          step2: {
            text: {
              en: "The bear has room to spare and is comfortable.",
              hi: "भालू के पास अतिरिक्त जगह है और वह आरामदायक है।",
              es: "El oso tiene espacio de sobra y está cómodo.",
            },
            visual: 'vfx/sparkle',
            sound: 'sfx/emotions/happy_chime',
          },
          step3: {
            text: {
              en: "Matching the size of the box to the toy keeps things safe and neat!",
              hi: "डिब्बे का आकार खिलौने से मिलाने से चीजें सुरक्षित और व्यवस्थित रहती हैं!",
              es: "¡Hacer coincidir el tamaño de la caja con el juguete mantiene las cosas seguras y ordenadas!",
            },
            visual: 'ui/icons/checkmark',
            sound: 'sfx/emotions/happy_chime',
          },
        },
      },
    ],
  },

  // ============================================
  // 2. PATTERN RECOGNITION
  // ============================================
  {
    id: 'easy-logic-pattern-1',
    ageBand: '8-12',
    difficulty: 'easy',
    domain: {
      primary: 'math',
      secondary: [],
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['pattern-recognition', 'sequencing'],
        emotional: [],
        logical: ['pattern-matching'],
        mathematical: ['patterns'],
        scientific: [],
        linguistic: [],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 0, efficientSolution: 0, novelStrategy: 0 },
      domainMultiplier: 1,
    },
    scenario: {
      text: {
        en: "You see a line of colored blocks: Red, Blue, Red, Blue, Red, ___",
        hi: "तुम रंगीन ब्लॉकों की एक पंक्ति देखते हो: लाल, नीला, लाल, नीला, लाल, ___",
        es: "Ves una fila de bloques de colores: Rojo, Azul, Rojo, Azul, Rojo, ___",
      },
      visualAssets: {
        background: 'bg/indoor/room',
        characters: { main: 'char/humans/emotions/child_thinking' },
        objects: ['obj/blocks/red', 'obj/blocks/blue', 'obj/blocks/yellow'],
      },
    },
    challenge: {
      en: "What comes next in the pattern?",
      hi: "पैटर्न में आगे क्या आता है?",
      es: "¿Qué sigue en el patrón?",
    },
    choices: [
      {
        id: 'red-block',
        action: {
          en: "Put a red block next",
          hi: "अगला लाल ब्लॉक रखो",
          es: "Pon un bloque rojo después",
        },
        emoji: '🔴',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: {
              en: "Not quite! If we put red here, we'd have two reds together.",
              hi: "बिल्कुल नहीं! अगर हम यहाँ लाल रखें, तो दो लाल साथ होंगे।",
              es: "¡No del todo! Si ponemos rojo aquí, tendríamos dos rojos juntos.",
            },
            visual: 'vfx/error',
            sound: 'sfx/error',
          },
          step2: {
            text: {
              en: "The pattern goes red-blue-red-blue. Look at it again!",
              hi: "पैटर्न लाल-नीला-लाल-नीला जाता है। फिर से देखो!",
              es: "El patrón va rojo-azul-rojo-azul. ¡Míralo de nuevo!",
            },
            visual: 'obj/blocks/red',
            sound: 'sfx/emotions/thinking',
          },
          step3: {
            text: {
              en: "Patterns repeat in the same way each time.",
              hi: "पैटर्न हर बार एक ही तरह से दोहराते हैं।",
              es: "Los patrones se repiten de la misma manera cada vez.",
            },
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: {
            en: 'Look at the colors carefully!',
            hi: 'रंगों को ध्यान से देखो!',
            es: '¡Mira los colores con cuidado!',
          },
        },
      },
      {
        id: 'blue-block',
        action: {
          en: "Put a blue block next",
          hi: "अगला नीला ब्लॉक रखो",
          es: "Pon un bloque azul después",
        },
        emoji: '🔵',
        outcome: 'optimal',
        attemptResult: {
          step1: {
            text: {
              en: "Perfect! Blue is next! The pattern goes Red, Blue, Red, Blue.",
              hi: "बिल्कुल सही! अगला नीला है! पैटर्न लाल, नीला, लाल, नीला जाता है।",
              es: "¡Perfecto! ¡El siguiente es azul! El patrón va Rojo, Azul, Rojo, Azul.",
            },
            visual: 'obj/blocks/blue',
            sound: 'sfx/success',
          },
          step2: {
            text: {
              en: "You found it! The pattern continues correctly.",
              hi: "तुमने पा लिया! पैटर्न सही तरह से जारी रहता है।",
              es: "¡Lo encontraste! El patrón continúa correctamente.",
            },
            visual: 'vfx/sparkle',
            sound: 'sfx/emotions/happy_chime',
          },
          step3: {
            text: {
              en: "Recognizing patterns helps us know what comes next!",
              hi: "पैटर्न पहचानने से हम जान सकते हैं कि आगे क्या आता है!",
              es: "¡Reconocer patrones nos ayuda a saber qué viene después!",
            },
            visual: 'ui/icons/checkmark',
            sound: 'sfx/emotions/happy_chime',
          },
        },
      },
      {
        id: 'yellow-block',
        action: {
          en: "Put a yellow block next",
          hi: "अगला पीला ब्लॉक रखो",
          es: "Pon un bloque amarillo después",
        },
        emoji: '🟡',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: {
              en: "Oops! Yellow isn't in this pattern.",
              hi: "अरे! पीला इस पैटर्न में नहीं है।",
              es: "¡Ups! El amarillo no está en este patrón.",
            },
            visual: 'obj/blocks/yellow',
            sound: 'sfx/error',
          },
          step2: {
            text: {
              en: "It's only red and blue blocks that repeat.",
              hi: "केवल लाल और नीले ब्लॉक दोहराते हैं।",
              es: "Solo los bloques rojos y azules se repiten.",
            },
            visual: 'ui/icons/pattern',
            sound: 'sfx/emotions/thinking',
          },
          step3: {
            text: {
              en: "Patterns only use the colors that are already there.",
              hi: "पैटर्न केवल उन रंगों का उपयोग करते हैं जो पहले से वहाँ हैं।",
              es: "Los patrones solo usan los colores que ya están ahí.",
            },
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: {
            en: 'Use the colors from the pattern!',
            hi: 'पैटर्न के रंगों का उपयोग करो!',
            es: '¡Usa los colores del patrón!',
          },
        },
      },
    ],
  },

  // ============================================
  // 3. SIMPLE PLANNING - Beach Day
  // ============================================
  {
    id: 'easy-logic-plan-beach-1',
    ageBand: '8-12',
    difficulty: 'easy',
    domain: {
      primary: 'critical-thinking',
      secondary: [],
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: ['planning', 'context-awareness'],
        emotional: [],
        logical: ['decision-making'],
        mathematical: [],
        scientific: [],
        linguistic: [],
      },
    },
    tokenConfig: {
      earnPotential: { thoughtfulPlanning: 0, efficientSolution: 1, novelStrategy: 0 },
      domainMultiplier: 1,
    },
    scenario: {
      text: {
        en: "Mom says 'We're going to the beach! What should we bring?'",
        hi: "माँ कहती है 'हम समुद्र तट पर जा रहे हैं! हमें क्या लाना चाहिए?'",
        es: "Mamá dice: '¡Vamos a la playa! ¿Qué debemos llevar?'",
      },
      visualAssets: {
        background: 'bg/outdoor/beach',
        characters: { main: 'char/humans/emotions/child_happy' },
        objects: ['obj/beach/towel', 'obj/beach/sunscreen', 'obj/beach/toys'],
      },
    },
    challenge: {
      en: "What do we need for the beach?",
      hi: "हमें समुद्र तट के लिए क्या चाहिए?",
      es: "¿Qué necesitamos para la playa?",
    },
    choices: [
      {
        id: 'towel-sunscreen-toys',
        action: {
          en: "Bring towel, sunscreen, and beach toys",
          hi: "तौलिया, सनस्क्रीन और बीच खिलौने लाओ",
          es: "Llevar toalla, protector solar y juguetes de playa",
        },
        emoji: '🏖️',
        outcome: 'optimal',
        attemptResult: {
          step1: {
            text: {
              en: "Great thinking! We have everything we need.",
              hi: "बढ़िया सोच! हमारे पास वह सब है जो हमें चाहिए।",
              es: "¡Muy bien pensado! Tenemos todo lo que necesitamos.",
            },
            visual: 'obj/beach/towel',
            sound: 'sfx/success',
          },
          step2: {
            text: {
              en: "Towel to dry off, sunscreen to stay safe, and toys to play!",
              hi: "सूखने के लिए तौलिया, सुरक्षित रहने के लिए सनस्क्रीन और खेलने के लिए खिलौने!",
              es: "¡Toalla para secarse, protector solar para estar seguros y juguetes para jugar!",
            },
            visual: 'vfx/sparkle',
            sound: 'sfx/emotions/happy_chime',
          },
          step3: {
            text: {
              en: "Planning ahead means we have what we need to have fun!",
              hi: "पहले से योजना बनाने का मतलब है कि हमारे पास मज़े के लिए जो चाहिए वह है!",
              es: "¡Planificar con anticipación significa que tenemos lo que necesitamos para divertirnos!",
            },
            visual: 'ui/icons/checkmark',
            sound: 'sfx/emotions/happy_chime',
          },
        },
      },
      {
        id: 'coat-gloves-boots',
        action: {
          en: "Bring winter coat, gloves, and boots",
          hi: "सर्दियों का कोट, दस्ताने और जूते लाओ",
          es: "Llevar abrigo de invierno, guantes y botas",
        },
        emoji: '🧥',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: {
              en: "Wait - those are for winter! At the beach it's sunny and warm.",
              hi: "रुको - वे सर्दियों के लिए हैं! समुद्र तट पर धूप और गर्मी होती है।",
              es: "Espera, ¡eso es para el invierno! En la playa hace sol y calor.",
            },
            visual: 'obj/winter/coat',
            sound: 'sfx/error',
          },
          step2: {
            text: {
              en: "Wrong clothes for the weather! We need different things!",
              hi: "मौसम के लिए गलत कपड़े! हमें अलग चीजें चाहिए!",
              es: "¡Ropa equivocada para el clima! ¡Necesitamos cosas diferentes!",
            },
            visual: 'ui/icons/weather_sun',
            sound: 'sfx/emotions/thinking',
          },
          step3: {
            text: {
              en: "We need to think about what the weather will be like.",
              hi: "हमें सोचना होगा कि मौसम कैसा होगा।",
              es: "Necesitamos pensar en cómo estará el clima.",
            },
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: {
            en: 'What do we use at the beach?',
            hi: 'हम समुद्र तट पर क्या उपयोग करते हैं?',
            es: '¿Qué usamos en la playa?',
          },
        },
      },
      {
        id: 'books-homework-pencils',
        action: {
          en: "Bring books, homework, and pencils",
          hi: "किताबें, होमवर्क और पेंसिल लाओ",
          es: "Llevar libros, tarea y lápices",
        },
        emoji: '📚',
        outcome: 'suboptimal',
        attemptResult: {
          step1: {
            text: {
              en: "Hmm, those are for school! At the beach we want to play!",
              hi: "हम्म, वे स्कूल के लिए हैं! समुद्र तट पर हम खेलना चाहते हैं!",
              es: "¡Hmm, eso es para la escuela! ¡En la playa queremos jugar!",
            },
            visual: 'obj/school/books',
            sound: 'sfx/error',
          },
          step2: {
            text: {
              en: "We forgot the play items! The beach is for fun, not school work.",
              hi: "हम खेल की चीजें भूल गए! समुद्र तट मज़े के लिए है, स्कूल के काम के लिए नहीं।",
              es: "¡Olvidamos los artículos de juego! La playa es para divertirse, no para hacer deberes.",
            },
            visual: 'char/humans/emotions/child_confused',
            sound: 'sfx/emotions/thinking',
          },
          step3: {
            text: {
              en: "Different places need different things.",
              hi: "अलग-अलग जगहों को अलग-अलग चीजों की जरूरत है।",
              es: "Los diferentes lugares necesitan cosas diferentes.",
            },
            visual: 'ui/icons/thinking',
            sound: 'sfx/ui/info',
          },
          tryAgainPrompt: {
            en: 'What makes beach time fun?',
            hi: 'समुद्र तट का समय क्या मज़ेदार बनाता है?',
            es: '¿Qué hace que el tiempo en la playa sea divertido?',
          },
        },
      },
    ],
  },
];

export default logicPuzzlesAge5to7;