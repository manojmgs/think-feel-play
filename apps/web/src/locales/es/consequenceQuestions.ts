/**
 * Spanish Translations for Consequence-Based Questions
 * Phase 6: Multi-language Translation per MASTER_DESIGN_FRAMEWORK
 */

import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const consequenceQuestionsES: Partial<Record<string, Partial<ConsequenceQuestion>>> = {
  // ============================================
  // consequence-easy-3: Bus Kindness
  // ============================================
  'consequence-easy-3': {
    scenario: {
      setup: "Sam sube al autobús escolar y ve a un niño nuevo sentado solo en un asiento. El niño nuevo parece nervioso y sostiene su mochila con fuerza.",
      character: "Sam",
      emotion: "calm",
      otherCharacters: ["Niño Nuevo"],
    },
    challenge: "¿Qué hace Sam?",
    choices: [
      {
        id: 'a',
        action: "Pasa de largo y finge no verlos",
        consequence: {
          immediate: "El niño nuevo mira hacia sus pies. Se sienta solo durante todo el viaje en autobús, sintiéndose invisible.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "El niño nuevo podría sentir que no pertenece",
        },
        thinkingPattern: "Evitación",
        helpfulness: 2,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "Dice '¡Hola! Soy Sam. ¿Quieres sentarte conmigo?'",
        consequence: {
          immediate: "La cara del niño nuevo se ilumina. '¡Soy Alex!' dice. Comienzan a hablar sobre sus juegos favoritos.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Sam y Alex podrían convertirse en buenos amigos",
        },
        thinkingPattern: "Iniciativa amistosa + Empatía",
        helpfulness: 5,
        emoji: "👋",
      },
      {
        id: 'c',
        action: "Susurra a otro amigo y señala al niño nuevo",
        consequence: {
          immediate: "El niño nuevo lo nota y se pone aún más nervioso. Otros niños comienzan a mirar.",
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "Comportamiento excluyente",
        helpfulness: 1,
        emoji: "🤫",
      },
      {
        id: 'd',
        action: "Hace un pequeño saludo pero se sienta en otro lugar",
        consequence: {
          immediate: "El niño nuevo devuelve el saludo tímidamente. Todavía se sienta solo pero se siente un poco mejor.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "Un pequeño gesto puede significar mucho",
        },
        thinkingPattern: "Reconocimiento cauteloso",
        helpfulness: 3,
        emoji: "👋",
      },
    ],
    reflection: {
      prompt: "¿Cómo cambió la elección de Sam cómo se sintió el niño nuevo?",
      insightToReveal: "Pequeños actos de amabilidad pueden hacer una gran diferencia para alguien que se siente solo",
    },
  },

  // ============================================
  // consequence-easy-7: Helping Mom
  // ============================================
  'consequence-easy-7': {
    scenario: {
      setup: "Mamá te pide que ayudes a limpiar tu habitación. Tus juguetes están por todas partes y tu cama está desordenada. Estabas jugando.",
      character: "Tú",
      emotion: "calm",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Esconderte debajo de la cama y fingir que no escuchas",
        consequence: {
          immediate: "Mamá te encuentra y parece decepcionada. 'Realmente necesitaba tu ayuda,' dice con tristeza.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "La habitación todavía necesita limpieza, y ahora mamá se siente defraudada",
        },
        thinkingPattern: "Evitación",
        helpfulness: 1,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "Decir '¡Está bien mamá!' y empezar a recoger juguetes",
        consequence: {
          immediate: "Mamá sonríe y también ayuda. ¡Juntos terminan rápidamente! '¡Gracias por ser tan buen ayudante!' dice.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Ayudar juntos hace el trabajo más fácil y a todos felices",
        },
        thinkingPattern: "Cooperativo + Responsable",
        helpfulness: 5,
        emoji: "👍",
      },
      {
        id: 'c',
        action: "Decir '¡Ahora no, estoy jugando!'",
        consequence: {
          immediate: "Mamá suspira. 'La habitación necesita limpieza antes de la cena.' Te sientes frustrado y ella también.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
        },
        thinkingPattern: "Prioridad de gratificación inmediata",
        helpfulness: 2,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "Preguntar '¿Puedo terminar este juego primero y luego limpiar?'",
        consequence: {
          immediate: "Mamá piensa. 'Está bien, 5 minutos más, luego a limpiar.' Ambos se sienten bien con el plan.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "¡Negociar respetuosamente puede funcionar!",
        },
        thinkingPattern: "Negociación + Compromiso",
        helpfulness: 4,
        emoji: "🤝",
      },
    ],
    reflection: {
      prompt: "¿Qué hizo que algunas elecciones funcionaran mejor que otras?",
      insightToReveal: "Cuando ayudamos a otros, ¡todos terminamos más felices - incluyéndonos a nosotros!",
    },
  },

  // ============================================
  // consequence-easy-9: Forgotten Lunchbox
  // ============================================
  'consequence-easy-9': {
    scenario: {
      setup: "A la hora del almuerzo, notas que tu amiga Mía se ve triste. Olvidó su lonchera en casa y no tiene nada para comer.",
      character: "Tú",
      emotion: "calm",
      otherCharacters: ["Mía"],
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Compartir la mitad de tu sándwich con Mía",
        consequence: {
          immediate: "'¡Muchas gracias!' Mía sonríe. Almuerzan juntos y la pasan muy bien charlando.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Compartir hizo el almuerzo mejor para ambos",
        },
        thinkingPattern: "Generosidad + Empatía",
        helpfulness: 5,
        emoji: "🥪",
      },
      {
        id: 'b',
        action: "Comer tu almuerzo y no decir nada",
        consequence: {
          immediate: "Mía mira a otros comer. Su estómago gruñe. Se ve triste todo el período de almuerzo.",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Enfoque en uno mismo",
        helpfulness: 2,
        emoji: "🙈",
      },
      {
        id: 'c',
        action: "Decirle al maestro que Mía no tiene almuerzo",
        consequence: {
          immediate: "El maestro ayuda a Mía a conseguir comida de la cafetería. Mía se siente un poco avergonzada pero agradecida.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Pedir ayuda a un adulto a veces es la mejor solución",
        },
        thinkingPattern: "Buscar ayuda + Resolver problemas",
        helpfulness: 4,
        emoji: "👨‍🏫",
      },
      {
        id: 'd',
        action: "Reír y decir '¡Qué lástima!'",
        consequence: {
          immediate: "Los ojos de Mía se llenan de lágrimas. Otros niños te miran con desaprobación.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "Reírse de los problemas de otros daña las amistades",
        },
        thinkingPattern: "Respuesta insensible",
        helpfulness: 1,
        emoji: "😂",
      },
    ],
    reflection: {
      prompt: "¿Cómo te sentirías si olvidaras tu almuerzo?",
      insightToReveal: "Cuando imaginamos cómo se sienten los demás, nos ayuda a ser más amables",
    },
  },

  // ============================================
  // consequence-emotion-2: Dealing with Frustration
  // ============================================
  'consequence-emotion-2': {
    scenario: {
      setup: "Has estado trabajando en una torre de LEGO durante 30 minutos. Justo cuando colocas la última pieza, todo se desmorona y cae al suelo.",
      character: "Tú",
      emotion: "frustrated",
    },
    challenge: "Tu cara se siente caliente y tus manos tiemblan. ¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Tomar 3 respiraciones profundas, luego decir 'Eso fue frustrante, pero puedo intentarlo de nuevo'",
        consequence: {
          immediate: "Tu cuerpo se calma. Notas que algunas piezas todavía están conectadas. 'En realidad, aprendí qué NO hacer,' piensas.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Los sentimientos grandes pasan más rápido cuando los nombramos",
        },
        thinkingPattern: "Regulación emocional + Mentalidad de crecimiento",
        helpfulness: 5,
        emoji: "🧘",
      },
      {
        id: 'b',
        action: "Lanzar las piezas de LEGO por toda la habitación",
        consequence: {
          immediate: "Las piezas se esparcen por todas partes. Algunas van debajo de los muebles. Ahora tomará una eternidad encontrarlas todas.",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "Actuar con enojo a menudo crea más problemas",
        },
        thinkingPattern: "Enojo reactivo",
        helpfulness: 1,
        emoji: "😤",
      },
      {
        id: 'c',
        action: "Alejarte y hacer otra cosa por un rato",
        consequence: {
          immediate: "Juegas afuera por 10 minutos. Cuando regresas, te sientes más tranquilo y listo para probar un nuevo diseño.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Tomar descansos nos ayuda a reiniciarnos",
        },
        thinkingPattern: "Desconexión estratégica",
        helpfulness: 4,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "Rendirte y decir 'Soy terrible construyendo cosas'",
        consequence: {
          immediate: "Te sientes triste. El LEGO queda en el suelo. Puede que no quieras intentar construir de nuevo por un tiempo.",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Mentalidad fija + Catastrofismo",
        helpfulness: 2,
        emoji: "😢",
      },
    ],
    reflection: {
      prompt: "¿Qué te ayuda cuando te sientes realmente frustrado?",
      insightToReveal: "¡La frustración es normal! Cómo la manejamos hace la diferencia",
    },
  },
};

export default consequenceQuestionsES;
