import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

const consequenceQuestionsESGen_raw = {
  'empathy-001': {
    scenario: {
      setup: "Max está jugando con su coche favorito. Su amigo Leo se acerca y se lo quita sin pedirlo.",
    },
    challenge: "Max siente que su cara se enrojece por la situación. ¿Qué hace Max a continuación?",
    choices: [
      {
        id: 'a',
        action: "Respira hondo y dice: 'Leo, estaba jugando con eso. ¿Puedes preguntar antes, por favor?'",
      },
      {
        id: 'b',
        action: "Se calma y respira profundo para pensar",
      },
      {
        id: 'c',
        action: "Recupera el juguete rápidamente",
      },
      {
        id: 'd',
        action: "Se frustra y levanta la voz",
      },
      {
        id: 'e',
        action: "Se aleja y busca a un adulto",
      },
    ],
  },
  'a': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Respira hondo y dice: 'Leo, estaba jugando con eso. ¿Puedes preguntar antes, por favor?'",
      },
      {
        id: 'b',
        action: "Se calma y respira profundo",
      },
      {
        id: 'c',
        action: "Recupera el juguete rápidamente",
      },
      {
        id: 'd',
        action: "Se frustra",
      },
      {
        id: 'e',
        action: "Se aleja y busca a un adulto",
      },
      {
        id: 'f',
        action: "Se siente aliviado después de hablar",
      },
    ],
  },
  'b': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Recupera el juguete rápidamente",
      },
      {
        id: 'b',
        action: "Se frustra",
      },
      {
        id: 'c',
        action: "Se aleja y busca a un adulto",
      },
      {
        id: 'd',
        action: "Se siente aliviado",
      },
      {
        id: 'e',
        action: "No dice nada pero se siente enfadado por dentro",
      },
      {
        id: 'f',
        action: "Se entristece",
      },
    ],
  },
  'c': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Se aleja y busca a un adulto",
      },
      {
        id: 'b',
        action: "Se siente aliviado",
      },
      {
        id: 'c',
        action: "No dice nada pero se siente enfadado por dentro",
      },
      {
        id: 'd',
        action: "Se entristece",
      },
    ],
  },
  'd': {
    scenario: {
      setup: "La mamá de Sara dice que hoy no pueden ir al parque porque está lloviendo afuera.",
    },
    challenge: "Sara se siente decepcionada. ¿Qué hace Sara?",
    choices: [
      {
        id: 'a',
        action: "No dice nada pero se enfada por dentro",
      },
      {
        id: 'b',
        action: "Se entristece",
      },
      {
        id: 'c',
        action: "Dice: 'Estoy triste de no poder ir, ¿podemos hacer algo divertido en casa?'",
      },
    ],
  },
  'emotion-001': {
    scenario: {
      setup: "La mamá de Sara dice que hoy no pueden ir al parque porque está lloviendo afuera.",
    },
    challenge: "Sara se siente decepcionada. ¿Qué hace Sara?",
    choices: [
      {
        id: 'a',
        action: "Dice: 'Estoy triste de no poder ir, ¿podemos hacer algo divertido en casa?'",
      },
      {
        id: 'b',
        action: "Se siente feliz",
      },
      {
        id: 'c',
        action: "Patea el suelo y grita '¡No es justo!'",
      },
      {
        id: 'd',
        action: "Se frustra",
      },
      {
        id: 'e',
        action: "Va a su cuarto y dibuja el parque",
      },
    ],
  },
  'problem-001': {
    scenario: {
      setup: "Jamie tiene un gran proyecto para mañana, pero se da cuenta de que falta un material importante.",
    },
    challenge: "Jamie solo tiene una hora antes de que cierre la tienda. ¿Qué hace Jamie?",
    choices: [
      {
        id: 'a',
        action: "Hace una lista de lo que necesita y pide a un adulto que lo lleve a la tienda",
      },
      {
        id: 'b',
        action: "Se siente aliviado",
      },
      {
        id: 'c',
        action: "Decide usar materiales diferentes que ya tiene en casa",
      },
      {
        id: 'd',
        action: "Se siente orgulloso por encontrar una solución",
      },
    ],
  },
  'logic-001': {
    scenario: {
      setup: "Alex necesita regar 4 plantas, alimentar a los peces y terminar los deberes antes de cenar en 45 minutos. Regar tarda 5 minutos por planta, alimentar a los peces 5 minutos y los deberes 20 minutos.",
    },
    challenge: "¿Cómo debería Alex organizar las tareas?",
    choices: [
      {
        id: 'a',
        action: "Hacer los deberes primero (20 min), luego regar las plantas (20 min) y por último los peces (5 min) = 45 min",
      },
      {
        id: 'b',
        action: "Se siente orgulloso",
      },
      {
        id: 'c',
        action: "Empezar por las plantas y distraerse mirando bichos",
      },
      {
        id: 'd',
        action: "Se siente preocupado",
      },
    ],
  },
  'empathy-002': {
    scenario: {
      setup: "Taylor nota que su amigo Jordan se sienta solo en el almuerzo desde hace una semana. Otros compañeros están difundiendo rumores sobre Jordan.",
    },
    challenge: "Taylor debe decidir qué hacer en esta situación.",
    choices: [
      {
        id: 'a',
        action: "Sentarse con Jordan y decir: 'He notado que estás solo. ¿Quieres conversar?'",
      },
      {
        id: 'b',
        action: "Se siente aliviado",
      },
      {
        id: 'c',
        action: "Decirle a un profesor sobre los rumores sin hablar antes con Jordan",
      },
      {
        id: 'd',
        action: "Se frustra",
      },
    ],
  },
  'preteens-cheating-1': {
    scenario: {
      setup: "Durante un examen, ves a tu amigo copiando respuestas en el examen de alguien más. Tu amigo normalmente es buen estudiante pero está estresado por las notas. El profesor no se ha dado cuenta.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Te concentras en tu propio examen y no te involucras",
      },
      {
        id: 'b',
        action: "Te sientes culpable",
      },
      {
        id: 'c',
        action: "Levantas la mano y le cuentas al profesor lo que viste",
      },
      {
        id: 'd',
        action: "Te sientes mal",
      },
    ],
  },
  'preteens-social-media-post-1': {
    scenario: {
      setup: "Ves un video gracioso de alguien del colegio tropezando y cayéndose. Es vergonzoso pero algo divertido. Tus amigos lo comparten y te dicen que lo publiques también. La persona en el video aún no lo ha visto.",
    },
    challenge: "¿Qué haces con el video?",
    choices: [
      {
        id: 'a',
        action: "Publicarlo — todos los demás lo hacen; es solo por diversión",
      },
      {
        id: 'b',
        action: "Sentirte culpable",
      },
      {
        id: 'c',
        action: "Eliminar el video y no compartirlo",
      },
    ],
  },
  'preteens-peer-pressure-stealing-1': {
    scenario: {
      setup: "Un grupo de chicos a los que quieres agradar te desafía a robar una chocolatina de la tienda. Dicen 'todos lo hacen' y te llaman cobarde si dudas. Nunca has robado nada.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Robar la chocolatina para demostrar que no eres cobarde",
      },
      {
        id: 'b',
        action: "Arrepentido",
      },
      {
        id: 'c',
        action: "Decir 'No, gracias' y alejarte",
      },
    ],
  },
  'preteens-time-management-1': {
    scenario: {
      setup: "Tienes un gran trabajo de historia para el lunes (hoy es viernes), entrenamiento de baloncesto el sábado por la mañana, la fiesta de cumpleaños de tu mejor amigo el sábado por la tarde, y prometiste ayudar a tu hermano menor con su feria de ciencias el domingo. Ya estás agotado.",
    },
    challenge: "¿Cómo manejas todos estos compromisos?",
    choices: [
      {
        id: 'a',
        action: "Intentar hacerlo todo y esperar que puedas con ello",
      },
      {
        id: 'b',
        action: "Frustrado",
      },
      {
        id: 'c',
        action: "Decirle a tu mejor amigo que no puedes ir a la fiesta por el proyecto",
      },
    ],
  },
  'preteens-exclusion-1': {
    scenario: {
      setup: "Tu grupo de amigos planea una pijamada. Todos están invitados menos Riley, que forma parte de tu círculo más amplio de amigos. Cuando preguntas por qué, dicen que Riley es 'molesto' y 'raro'. A ti te gusta Riley y piensas que es divertido.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Ir a la pijamada y no decir nada sobre Riley",
      },
      {
        id: 'b',
        action: "Sentirte culpable",
      },
      {
        id: 'c',
        action: "Decirles a tus amigos que excluir a Riley no está bien y que no irás si no lo invitan",
      },
    ],
  },
  'teen-ethics-1': {
    scenario: {
      setup: "[TODO ES] You discover that your best friend copied your assignment word-for-word and submitted it as their own. The teacher hasn't noticed yet. Your friend has been struggling with mental health issues and falling behind in school.",
    },
    challenge: "[TODO ES] You have 24 hours before grades are posted. What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Talk to your friend privately and give them a chance to come clean to the teacher themselves",
      },
      {
        id: 'b',
        action: "[TODO ES] relieved",
      },
      {
        id: 'c',
        action: "[TODO ES] Report it to the teacher immediately - academic integrity must be upheld",
      },
    ],
  },
  'teen-systems-1': {
    scenario: {
      setup: "[TODO ES] You're leading a school club and considering whether to create a TikTok account to increase membership and engagement. Some members are excited, others are concerned about privacy and the time it would require.",
    },
    challenge: "[TODO ES] The club votes next week. How do you approach this decision?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Create a structured pros/cons analysis, survey all members anonymously, and present both sides before the vote",
      },
      {
        id: 'b',
        action: "[TODO ES] proud",
      },
      {
        id: 'c',
        action: "[TODO ES] Push for TikTok because you personally think it's a good idea and you're the president",
      },
    ],
  },
  'teen-perspective-1': {
    scenario: {
      setup: "[TODO ES] Your town is debating whether to allow a large retail company to build a new store. It would create 200 jobs but potentially close several small local businesses. Your family owns one of those small businesses.",
    },
    challenge: "[TODO ES] You're asked to speak at the town hall meeting. What perspective do you share?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Acknowledge the complexity - jobs matter, but so does community character - and suggest conditions that might balance both",
      },
      {
        id: 'b',
        action: "[TODO ES] proud",
      },
      {
        id: 'c',
        action: "[TODO ES] Speak only against the store because it affects your family directly",
      },
    ],
  },
  'teen-future-1': {
    scenario: {
      setup: "[TODO ES] You've been accepted to two universities: one has a prestigious program in a practical field (engineering) that your parents prefer, the other has a strong arts program that aligns with your passion. Both cost similar amounts.",
    },
    challenge: "[TODO ES] You need to decide in two weeks. How do you approach this?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Research both paths deeply - talk to students and professionals in each field, understand what daily life looks like, then make YOUR decision",
      },
      {
        id: 'b',
        action: "[TODO ES] calm",
      },
      {
        id: 'c',
        action: "[TODO ES] Choose engineering to make your parents happy - you can always pursue art as a hobby",
      },
    ],
  },
  'teen-social-media-1': {
    scenario: {
      setup: "[TODO ES] You've been curating your social media to show only the highlights. A close friend posts vulnerably about their struggles with anxiety. Your post about 'perfect summer vibes' goes up the same day. You notice the contrast and wonder if you're being authentic.",
    },
    challenge: "[TODO ES] How do you approach your online presence going forward?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Delete the 'perfect' post and share something honest about your own challenges",
      },
      {
        id: 'b',
        action: "[TODO ES] relieved",
      },
      {
        id: 'c',
        action: "[TODO ES] Keep posting highlights but add occasional 'real talk' posts for balance",
      },
    ],
  },
  'teen-environment-1': {
    scenario: {
      setup: "[TODO ES] You've learned about climate change and want to make a difference. You notice your school uses tons of single-use plastics. You could change your own habits, organize a student campaign, or acknowledge that individual action feels meaningless compared to corporate pollution.",
    },
    challenge: "[TODO ES] Where do you focus your energy?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Start a student-led campaign to make your school zero-waste",
      },
      {
        id: 'b',
        action: "[TODO ES] proud",
      },
      {
        id: 'c',
        action: "[TODO ES] Focus on your own choices - bring reusable containers, bike to school, reduce consumption",
      },
    ],
  },
  'teen-mental-health-1': {
    scenario: {
      setup: "[TODO ES] You've been feeling overwhelmed for weeks - trouble sleeping, losing interest in things you used to love, feeling like you're just going through motions. You know you should probably talk to someone but feel like you 'should' be able to handle it yourself.",
    },
    challenge: "[TODO ES] What do you do about how you've been feeling?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Tell a parent honestly: 'I think I need to talk to someone professional about how I'm feeling'",
      },
      {
        id: 'b',
        action: "[TODO ES] relieved",
      },
      {
        id: 'c',
        action: "[TODO ES] Talk to the school counselor first to see if it's 'serious enough' for therapy",
      },
    ],
  },
  'teen-diversity-1': {
    scenario: {
      setup: "[TODO ES] During lunch, someone at your table makes a casually racist joke. People laugh uncomfortably. You notice your friend who's the target of the stereotype looks down and quiet. No one says anything.",
    },
    challenge: "[TODO ES] What do you do in this moment?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Say immediately: 'That's not cool' and change the subject",
      },
      {
        id: 'b',
        action: "[TODO ES] nervous",
      },
      {
        id: 'c',
        action: "[TODO ES] Check in with your friend privately after lunch",
      },
      {
        id: 'd',
        action: "[TODO ES] sad",
      },
    ],
  },
  'teen-relationships-1': {
    scenario: {
      setup: "[TODO ES] You've been dating someone for 3 months. They're great most of the time, but lately they text constantly, get upset if you don't respond quickly, and make comments about your friends 'taking you away from them.' It feels like affection but also... pressure?",
    },
    challenge: "[TODO ES] How do you handle this situation?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Have a direct conversation: 'I care about you, but I need some space to have my own life too'",
      },
      {
        id: 'b',
        action: "[TODO ES] nervous",
      },
      {
        id: 'c',
        action: "[TODO ES] Talk to a trusted adult or friend about whether this behavior is normal",
      },
    ],
  },
  'teen-substance-1': {
    scenario: {
      setup: "[TODO ES] You're at a party where people are drinking. Your close friends aren't pressuring you, but it's there. You've never drunk before. Part of you is curious, part feels like you should know your own mind, and part worries about consequences.",
    },
    challenge: "[TODO ES] How do you navigate this situation?",
    choices: [
      {
        id: 'a',
        action: "[TODO ES] Decide clearly ahead of time: 'I'm not drinking tonight' and stick to it",
      },
      {
        id: 'b',
        action: "[TODO ES] proud",
      },
      {
        id: 'c',
        action: "[TODO ES] Have one drink to see what it's like, but set a clear limit",
      },
    ],
  },
  'tiny-sharing-1': {
    scenario: {
      setup: "Teddy Bear tiene una galleta. Bunny la mira y se ve triste.",
      character: 'Teddy Bear',
      emotion: 'calm',
      otherCharacters: ['Bunny'],
      visualAsset: 'teddy-cookie'
    },
    challenge: "¿Qué hace Teddy Bear?",
    choices: [
      {
        id: 'a',
        action: "Partir la galleta por la mitad y darle un trozo a Bunny",
        consequence: {
          immediate: "Bunny está contento y comparten la galleta.",
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Compartir ayuda a crear amistades.'
        },
        thinkingPattern: 'Sharing',
        helpfulness: 5,
        emoji: '🍪'
      },
      {
        id: 'b',
        action: "Comerse la galleta entera",
        consequence: {
          immediate: "Bunny queda triste y se va.",
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'A veces es mejor compartir.'
        },
        thinkingPattern: 'Selfishness',
        helpfulness: 1,
        emoji: '😕'
      },
      {
        id: 'c',
        action: "Dar la galleta entera a Bunny",
        consequence: {
          immediate: "Bunny está muy feliz, pero Teddy se queda sin galleta.",
          characterReaction: 'mixed',
          situationChange: 'improves',
          longTermHint: 'Dar es amable, pero también es bueno mantener un equilibrio.'
        },
        thinkingPattern: 'Generosity',
        helpfulness: 4,
        emoji: '🤝'
      }
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['sharing','empathy']
  },
  'tiny-feelings-1': {
    scenario: {
      setup: "La pelota de Puppy se metió debajo del sofá. ¡Puppy no la puede alcanzar!",
      character: 'Puppy',
      emotion: 'upset',
      visualAsset: 'ball-under-sofa'
    },
    challenge: "¿Cómo se siente Puppy?",
    choices: [
      {
        id: 'a',
        action: "Puppy se siente triste porque la pelota está atascada",
        consequence: {
          immediate: "Puppy está un poco desanimado.",
          characterReaction: 'sad',
          situationChange: 'same',
          longTermHint: 'Reconocer las emociones es el primer paso.'
        },
        thinkingPattern: 'Emotion recognition',
        helpfulness: 5,
        emoji: '😔'
      },
      {
        id: 'b',
        action: "Puppy se siente feliz",
        consequence: {
          immediate: "Esta opción es incorrecta: Puppy está molesto.",
          characterReaction: 'confused',
          situationChange: 'same',
          longTermHint: 'Observa la situación con atención.'
        },
        thinkingPattern: 'Misread',
        helpfulness: 1,
        emoji: '🙂'
      }
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['emotion-recognition']
  },
  'tiny-helping-1': {
    scenario: {
      setup: "El gatito dejó caer todos sus crayones en el suelo. ¡Hay crayones por todas partes!",
      character: 'Kitten',
      emotion: 'upset',
      visualAsset: 'crayons-scatter'
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Ayudar al gatito a recoger los crayones",
        consequence: {
          immediate: "El gatito sonríe y da las gracias.",
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Ayudar a otros fomenta la amistad.'
        },
        thinkingPattern: 'Helping',
        helpfulness: 5,
        emoji: '🧸'
      },
      {
        id: 'b',
        action: "Seguir jugando con tus propios juguetes",
        consequence: {
          immediate: "El gatito se siente triste y solo.",
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'A veces compartir o ayudar es importante.'
        },
        thinkingPattern: 'Self-focus',
        helpfulness: 2,
        emoji: '🎯'
      }
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['empathy','helping']
  },
  'tiny-turns-1': {
    scenario: {
      setup: "Duck y Frog quieren usar la rampa. ¡Solo hay sitio para uno!",
      character: 'Duck & Frog',
      emotion: 'curious',
      visualAsset: 'slide-queue'
    },
    challenge: "¿Qué debería pasar?",
    choices: [
      {
        id: 'a',
        action: "Duck baja primero y luego Frog",
        consequence: {
          immediate: "Ambos están contentos y respetan las reglas del juego.",
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Tomar turnos hace que jugar sea divertido para todos.'
        },
        thinkingPattern: 'Fairness',
        helpfulness: 5,
        emoji: '🤝'
      },
      {
        id: 'b',
        action: "Ambos intentan bajar a la vez",
        consequence: {
          immediate: "Podrían empujarse y hacerse daño.",
          characterReaction: 'hurt',
          situationChange: 'worsens',
          longTermHint: 'A veces esperar es mejor.'
        },
        thinkingPattern: 'Impulsivity',
        helpfulness: 1,
        emoji: '⚠️'
      }
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['turn-taking','social-rules']
  },
  'tiny-sorry-1': {
    scenario: {
      setup: "Elephant estaba corriendo y sin querer tiró la torre de bloques de Mouse.",
      character: 'Elephant',
      emotion: 'apologetic',
      otherCharacters: ['Mouse'],
      visualAsset: 'blocks-tower'
    },
    challenge: "¿Qué debería hacer Elephant?",
    choices: [
      {
        id: 'a',
        action: "Decir 'Lo siento' y ayudar a construir la torre otra vez",
        consequence: {
          immediate: "Mouse se alegró y los dos reconstruyeron la torre.",
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Pedir disculpas ayuda a reparar las relaciones.'
        },
        thinkingPattern: 'Apology',
        helpfulness: 5,
        emoji: '🙏'
      },
      {
        id: 'b',
        action: "Salir corriendo sin decir nada",
        consequence: {
          immediate: "Mouse se entristece y la amistad puede dañarse.",
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'Es importante asumir la responsabilidad.'
        },
        thinkingPattern: 'Avoidance',
        helpfulness: 1,
        emoji: '😔'
      }
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['apologizing','responsibility']
  },
  'easy-sharing-crayons-1': {
    scenario: {
      setup: "Mia tiene 3 crayones. Su amiga pregunta: '¿Puedo usar uno?'",
    },
    challenge: "¿Qué hace Mia?",
    choices: [
      {
        id: 'a',
        action: "Mia comparte un crayón y sonríe",
      },
      {
        id: 'b',
        action: "Se siente feliz",
      },
      {
        id: 'c',
        action: "Mia dice '¡No, son todos míos!'",
      },
      {
        id: 'd',
        action: "Se siente triste",
      },
      {
        id: 'e',
        action: "Mia dice '¡Vamos a turnarnos!'",
      },
      {
        id: 'f',
        action: "Se siente feliz",
      },
    ],
  },
  'easy-turns-swing-1': {
    scenario: {
      setup: "Dos niños quieren usar el columpio pero solo hay uno.",
    },
    challenge: "¿Qué es lo justo?",
    choices: [
      {
        id: 'a',
        action: "Sam dice '¡Tomemos turnos! Tú primero'",
      },
      {
        id: 'b',
        action: "Se siente feliz",
      },
      {
        id: 'c',
        action: "Sam corre y coge el columpio primero",
      },
      {
        id: 'd',
        action: "Se siente culpable",
      },
      {
        id: 'e',
        action: "Sam sugiere 'Busquemos otro juego juntos'",
      },
    ],
  },
  'easy-ask-help-1': {
    scenario: {
      setup: "El juguete de Leo está atascado en un estante alto. No puede alcanzarlo.",
      character: 'Leo',
      emotion: 'frustrated',
      visualAsset: 'toy-shelf',
    },
    challenge: "¿Qué debería hacer Leo?",
    choices: [
      {
        id: 'a',
        action: "Pedirle a un adulto que le ayude: ‘¿Puedes ayudarme, por favor?’",
        consequence: {
          immediate: "Un adulto trae una escalera estable y Leo recupera su juguete de forma segura.",
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Pedir ayuda es seguro y sensato.'
        },
        thinkingPattern: 'Ask for help',
        helpfulness: 5,
        emoji: '🪜'
      },
      {
        id: 'b',
        action: "Intentar trepar al estante",
        consequence: {
          immediate: "El estante se tambalea y Leo podría caerse.",
          characterReaction: 'scared',
          situationChange: 'dangerous',
          longTermHint: 'Subir a lugares altos puede ser peligroso.'
        },
        thinkingPattern: 'Risky behaviour',
        helpfulness: 1,
        emoji: '⚠️'
      },
      {
        id: 'c',
        action: "Llorar y rendirse",
        consequence: {
          immediate: "Leo se queda triste y el juguete sigue atascado.",
          characterReaction: 'sad',
          situationChange: 'same',
          longTermHint: 'Hay mejores maneras de resolver problemas.'
        },
        thinkingPattern: 'Giving up',
        helpfulness: 2,
        emoji: '😢'
      }
    ],
    difficulty: 'easy',
    ageGroup: '3-5',
    skills: ['problem-solving', 'safety-awareness', 'asking-for-help']
  },
  'consequence-easy-3': {
    scenario: {
      setup: "Sam sube al autobús escolar y ve a un niño nuevo sentado solo. El niño parece nervioso y abraza su mochila con fuerza.",
    },
    challenge: "¿Qué hace Sam?",
    choices: [
      {
        id: 'a',
        action: "Pasar de largo y fingir que no lo ves",
      },
      {
        id: 'b',
        action: "Se siente triste",
      },
      {
        id: 'c',
        action: "Decir '¡Hola! Soy Sam. ¿Quieres sentarte conmigo?'",
      },
      {
        id: 'd',
        action: "Se siente feliz",
      },
    ],
  },
  'consequence-easy-7': {
    scenario: {
      setup: "Tu mamá te pide que ayudes a limpiar tu habitación. Tus juguetes están por todas partes y la cama está desordenada. Estabas jugando.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Esconderse bajo la cama y fingir que no escuchas",
      },
      {
        id: 'b',
        action: "Se siente triste",
      },
      {
        id: 'c',
        action: "Decir '¡Vale, mamá!' y empezar a recoger los juguetes",
      },
      {
        id: 'd',
        action: "Se siente feliz",
      },
      {
        id: 'e',
        action: "Decir '¡No ahora, estoy jugando!'",
      },
    ],
  },
  'consequence-easy-9': {
    scenario: {
      setup: "A la hora del almuerzo, ves a tu amiga Mia triste. Se olvidó su fiambrera en casa y no tiene nada para comer.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Compartir la mitad de tu sándwich con Mia",
      },
      {
        id: 'b',
        action: "Se siente feliz",
      },
      {
        id: 'c',
        action: "Comer tu almuerzo y no decir nada",
      },
      {
        id: 'd',
        action: "Se siente triste",
      },
      {
        id: 'e',
        action: "Decirle al profesor que Mia no tiene almuerzo",
      },
    ],
  },
  'consequence-medium-1': {
    scenario: {
      setup: "En la clase de arte, Lisa alcanza más pintura y por accidente tira un vaso. La pintura se derrama sobre el bonito dibujo de Ben en el que trabajó una hora.",
    },
    challenge: "¿Qué hace Lisa?",
    choices: [
      {
        id: 'a',
        action: "Decir '¡Lo siento mucho, Ben! Déjame ayudarte a limpiar.'",
      },
      {
        id: 'b',
        action: "Aliviada",
      },
      {
        id: 'c',
        action: "Señalar a otro alumno y decir '¡Me empujaron!'",
      },
      {
        id: 'd',
        action: "Preocupada",
      },
    ],
  },
  'consequence-medium-2': {
    scenario: {
      setup: "Tu amigo te escribe '¡Ven a jugar ahora! ¡Todos están conectados!' Pero prometiste ayudar a mamá a bajar las bolsas del coche. Ella te está esperando.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Decirle al amigo 'Dame 15 minutos, primero ayudo a mamá'",
      },
      {
        id: 'b',
        action: "Se siente bien",
      },
      {
        id: 'c',
        action: "Ir corriendo a jugar sin decirle a mamá",
      },
      {
        id: 'd',
        action: "Frustrado",
      },
    ],
  },
  'consequence-emotion-2': {
    scenario: {
      setup: "Has estado construyendo una torre de LEGO durante 30 minutos. Al colocar la última pieza, todo se desploma al suelo.",
    },
    challenge: "Te sientes el rostro caliente y las manos te tiemblan. ¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Respirar 3 veces profundamente y decir 'Fue frustrante, pero puedo intentarlo de nuevo'",
      },
      {
        id: 'b',
        action: "Calmarse",
      },
      {
        id: 'c',
        action: "Lanzar las piezas de LEGO por la habitación",
      },
      {
        id: 'd',
        action: "Frustrado",
      },
    ],
  },
  'consequence-logic-2': {
    scenario: {
      setup: "Tu grupo tiene un proyecto de ciencias para el viernes. Es miércoles y no han empezado. Todos se están echando la culpa.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Decir 'Vale, dejemos de culpar y hagamos un plan. ¿Quién puede hacer qué?'",
      },
      {
        id: 'b',
        action: "Aliviado",
      },
      {
        id: 'c',
        action: "Hacer todo el proyecto tú solo para asegurarte de que quede bien",
      },
      {
        id: 'd',
        action: "Frustrado",
      },
    ],
  },
  'consequence-empathy-3': {
    scenario: {
      setup: "Ves a compañeros riéndose de un meme cruel que alguien publicó sobre un niño llamado Chris. Chris no está en la escuela hoy. El meme es vergonzoso.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "No reírte y contarle a un adulto de confianza sobre el meme",
      },
      {
        id: 'b',
        action: "Aliviado",
      },
      {
        id: 'c',
        action: "Reírte con los demás",
      },
      {
        id: 'd',
        action: "Triste",
      },
    ],
  },
  'preteens-group-project-1': {
    scenario: {
      setup: "Estás en un proyecto grupal de ciencias. Un compañero, Jamie, no ha hecho nada en dos semanas. El proyecto vence en 3 días y los otros están frustrados y quieren contárselo al profesor.",
    },
    challenge: "¿Qué haces?",
    choices: [
      {
        id: 'a',
        action: "Hablar primero con Jamie en privado para entender por qué no ha ayudado",
      },
      {
        id: 'b',
        action: "Aliviado",
      },
      {
        id: 'c',
        action: "Decir al profesor que Jamie no está contribuyendo",
      },
    ],
  },
  'think-feel': {
    scenario: {
      setup: "",
    },
  },
  'spanish-sudoku': {
    scenario: {
      setup: "",
    },
  },
  'logic-detectives': {
    scenario: {
      setup: "",
    },
  },
  'tower-hanoi': {
    scenario: {
      setup: "",
    },
  },
  'yoga-kids': {
    scenario: {
      setup: "",
    },
  },
  'clock-quest': {
    scenario: {
      setup: "",
    },
  },
  'lego': {
    scenario: {
      setup: "",
    },
  },
  'santa-delivery': {
    scenario: {
      setup: "",
    },
  },
  'daily-routine': {
    scenario: {
      setup: "",
    },
  },
  'wake-up': {
    scenario: {
      setup: "",
    },
  },
  'brush-teeth': {
    scenario: {
      setup: "",
    },
  },
  'breakfast': {
    scenario: {
      setup: "",
    },
  },
  'sleep': {
    scenario: {
      setup: "",
    },
  },
  'colors': {
    scenario: {
      setup: "",
    },
  },
  'red': {
    scenario: {
      setup: "",
    },
  },
  'blue': {
    scenario: {
      setup: "",
    },
  },
  'green': {
    scenario: {
      setup: "",
    },
  },
  'yellow': {
    scenario: {
      setup: "",
    },
  },
  'animals': {
    scenario: {
      setup: "",
    },
  },
  'dog': {
    scenario: {
      setup: "",
    },
  },
  'cat': {
    scenario: {
      setup: "",
    },
  },
  'bird': {
    scenario: {
      setup: "",
    },
  },
  'fish': {
    scenario: {
      setup: "",
    },
  },
  'numbers': {
    scenario: {
      setup: "",
    },
  },
  'one': {
    scenario: {
      setup: "",
    },
  },
  'two': {
    scenario: {
      setup: "",
    },
  },
  'three': {
    scenario: {
      setup: "",
    },
  },
  'four': {
    scenario: {
      setup: "",
    },
  },
  'five': {
    scenario: {
      setup: "",
    },
  },
  'six': {
    scenario: {
      setup: "",
    },
  },
  'family': {
    scenario: {
      setup: "",
    },
  },
  'mom': {
    scenario: {
      setup: "",
    },
  },
  'dad': {
    scenario: {
      setup: "",
    },
  },
  'brother': {
    scenario: {
      setup: "",
    },
  },
  'sister': {
    scenario: {
      setup: "",
    },
  },
  'grandpa': {
    scenario: {
      setup: "",
    },
  },
  'grandma': {
    scenario: {
      setup: "",
    },
  },
  'nature': {
    scenario: {
      setup: "",
    },
  },
  'sun': {
    scenario: {
      setup: "",
    },
  },
  'moon': {
    scenario: {
      setup: "",
    },
  },
  'rain': {
    scenario: {
      setup: "",
    },
  },
  'snow': {
    scenario: {
      setup: "",
    },
  },
  'wind': {
    scenario: {
      setup: "",
    },
  },
  'tree': {
    scenario: {
      setup: "",
    },
  },
  'flower': {
    scenario: {
      setup: "",
    },
  },
  'sea': {
    scenario: {
      setup: "",
    },
  },
  'mountain': {
    scenario: {
      setup: "",
    },
  },
  'disney': {
    scenario: {
      setup: "",
    },
  },
  'pixar': {
    scenario: {
      setup: "",
    },
  },
  'space': {
    scenario: {
      setup: "",
    },
  },
  'ariel-palace': {
    scenario: {
      setup: "",
    },
  },
  'base-1': {
    scenario: {
      setup: "",
    },
  },
  'shell-base-left': {
    scenario: {
      setup: "",
    },
  },
  'grotto': {
    scenario: {
      setup: "",
    },
  },
  'shell-base-right': {
    scenario: {
      setup: "",
    },
  },
  'shell-base-center': {
    scenario: {
      setup: "",
    },
  },
  'coral-column-left': {
    scenario: {
      setup: "",
    },
  },
  'coral-column-right': {
    scenario: {
      setup: "",
    },
  },
  'shell-wall-left': {
    scenario: {
      setup: "",
    },
  },
  'shell-wall-right': {
    scenario: {
      setup: "",
    },
  },
  'golden-arch-left': {
    scenario: {
      setup: "",
    },
  },
  'golden-arch-right': {
    scenario: {
      setup: "",
    },
  },
  'palace-door': {
    scenario: {
      setup: "",
    },
  },
  'shell-balcony': {
    scenario: {
      setup: "",
    },
  },
  'dome-roof': {
    scenario: {
      setup: "",
    },
  },
  'tower-left': {
    scenario: {
      setup: "",
    },
  },
  'tower-right': {
    scenario: {
      setup: "",
    },
  },
  'boat': {
    scenario: {
      setup: "",
    },
  },
  'ariel': {
    scenario: {
      setup: "",
    },
  },
  'flounder': {
    scenario: {
      setup: "",
    },
  },
  'sebastian': {
    scenario: {
      setup: "",
    },
  },
  'treasure-chest': {
    scenario: {
      setup: "",
    },
  },
  'magic-key': {
    scenario: {
      setup: "",
    },
  },
  'dinglehopper': {
    scenario: {
      setup: "",
    },
  },
  'easy-1': {
    scenario: {
      setup: "",
    },
  },
  'easy-2': {
    scenario: {
      setup: "",
    },
  },
  'easy-3': {
    scenario: {
      setup: "",
    },
  },
  'easy-4': {
    scenario: {
      setup: "",
    },
  },
  'easy-5': {
    scenario: {
      setup: "",
    },
  },
  'easy-6': {
    scenario: {
      setup: "",
    },
  },
  'easy-7': {
    scenario: {
      setup: "",
    },
  },
  'easy-8': {
    scenario: {
      setup: "",
    },
  },
  'easy-9': {
    scenario: {
      setup: "",
    },
  },
  'easy-10': {
    scenario: {
      setup: "",
    },
  },
  'medium-1': {
    scenario: {
      setup: "",
    },
  },
  'medium-2': {
    scenario: {
      setup: "",
    },
  },
  'medium-3': {
    scenario: {
      setup: "",
    },
  },
  'medium-4': {
    scenario: {
      setup: "",
    },
  },
  'medium-5': {
    scenario: {
      setup: "",
    },
  },
  'medium-6': {
    scenario: {
      setup: "",
    },
  },
  'medium-7': {
    scenario: {
      setup: "",
    },
  },
  'medium-8': {
    scenario: {
      setup: "",
    },
  },
  'medium-9': {
    scenario: {
      setup: "",
    },
  },
  'medium-10': {
    scenario: {
      setup: "",
    },
  },
  'hard-1': {
    scenario: {
      setup: "",
    },
  },
  'hard-2': {
    scenario: {
      setup: "",
    },
  },
  'hard-3': {
    scenario: {
      setup: "",
    },
  },
  'hard-4': {
    scenario: {
      setup: "",
    },
  },
  'hard-5': {
    scenario: {
      setup: "",
    },
  },
  'hard-6': {
    scenario: {
      setup: "",
    },
  },
  'hard-7': {
    scenario: {
      setup: "",
    },
  },
  'hard-8': {
    scenario: {
      setup: "",
    },
  },
  'hard-9': {
    scenario: {
      setup: "",
    },
  },
  'hard-10': {
    scenario: {
      setup: "",
    },
  },
  'easy-logic-size-1': {
    scenario: {
      setup: "",
    },
    challenge: "¿Qué caja puede acomodar al oso de peluche grande?",
    choices: [
      {
        id: 'a',
        action: "Probar la caja pequeña",
      },
    ],
  },
  'small-box': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Probar la caja pequeña",
      },
      {
        id: 'b',
        action: "Probar la caja mediana",
      },
    ],
  },
  'medium-box': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Probar la caja mediana",
      },
      {
        id: 'b',
        action: "Usar la caja grande",
      },
    ],
  },
  'large-box': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Usar la caja grande",
      },
    ],
  },
  'easy-logic-pattern-1': {
    scenario: {
      setup: "",
    },
    challenge: "¿Qué viene después en la secuencia?",
    choices: [
      {
        id: 'a',
        action: "Poner un bloque rojo después",
      },
    ],
  },
  'red-block': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Poner un bloque rojo después",
      },
      {
        id: 'b',
        action: "Poner un bloque azul después",
      },
    ],
  },
  'blue-block': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Poner un bloque azul después",
      },
      {
        id: 'b',
        action: "Poner un bloque amarillo después",
      },
    ],
  },
  'yellow-block': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Poner un bloque amarillo después",
      },
    ],
  },
  'easy-logic-plan-beach-1': {
    scenario: {
      setup: "",
    },
    challenge: "¿Qué necesitamos para ir a la playa?",
    choices: [
      {
        id: 'a',
        action: "Traer toalla, protector solar y juguetes de playa",
      },
    ],
  },
  'towel-sunscreen-toys': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Traer toalla, protector solar y juguetes de playa",
      },
      {
        id: 'b',
        action: "Traer abrigo de invierno, guantes y botas",
      },
    ],
  },
  'coat-gloves-boots': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Traer abrigo de invierno, guantes y botas",
      },
      {
        id: 'b',
        action: "Traer libros, tareas y lápices",
      },
    ],
  },
  'books-homework-pencils': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "Traer libros, tareas y lápices",
      },
    ],
  },
  'logic-detective-route-choice-1': {
    scenario: {
      setup: 'Estás planeando una ruta para llevar materiales a la escuela. Hay tres rutas con diferentes tiempos y paradas.',
      context: 'Logic Detectives · edad 6-9 · medio',
    },
    challenge: '¿Qué deberías hacer antes de elegir una ruta?',
    choices: [
      {
        id: '1',
        action: 'Comprobar la hora de cierre y cuánto tarda cada ruta normalmente',
        consequence: {
          immediate: 'Elegir la ruta más eficiente mantiene el plan a tiempo.',
          characterReaction: 'confident',
          situationChange: 'improves',
          longTermHint: 'Evaluar opciones reduce riesgos.'
        },
        thinkingPattern: 'Planificación',
        helpfulness: 5,
        emoji: '🕒'
      },
      {
        id: '2',
        action: 'Elegir la ruta con más paradas porque parece "más segura"',
        consequence: {
          immediate: 'Puede tardar más y causar retrasos.',
          characterReaction: 'worried',
          situationChange: 'worsens',
          longTermHint: 'No siempre lo que parece seguro es mejor si no consideras el tiempo.'
        },
        thinkingPattern: 'Heurística',
        helpfulness: 2,
        emoji: '🧭'
      },
      {
        id: '3',
        action: 'Elegir al azar y esperar que funcione',
        consequence: {
          immediate: 'La ruta al azar puede fallar y causar problemas.',
          characterReaction: 'nervous',
          situationChange: 'worsens',
          longTermHint: 'Tomar decisiones sin información es arriesgado.'
        },
        thinkingPattern: 'Azar',
        helpfulness: 1,
        emoji: '🎲'
      },
      {
        id: '4',
        action: 'Seguir lo que otros hacen sin comprobar',
        consequence: {
          immediate: 'Podrías seguir un mal ejemplo y equivocarte.',
          characterReaction: 'confused',
          situationChange: 'worsens',
          longTermHint: 'Verifica antes de copiar.'
        },
        thinkingPattern: 'Conformidad',
        helpfulness: 1,
        emoji: '👣'
      }
    ],
    difficulty: 'medium',
    ageGroup: '6-9',
    tags: ['logic-detectives','planning']
  },

  'consequence-medium-logic-1': {
    scenario: {
      setup: 'La clase de ciencias debe llevar experimentos al laboratorio. Laura sugiere revisar la lista de materiales y el tiempo disponible.',
    },
    challenge: '¿Qué debería hacer el grupo primero?',
    choices: [
      {
        id: 'a',
        action: 'Hacer una lista clara de tareas y asignar quién hace qué',
        consequence: {
          immediate: 'El grupo trabaja de forma organizada y termina a tiempo.',
          characterReaction: 'proud',
          situationChange: 'improves',
          longTermHint: 'Dividir el trabajo hace más eficiente el equipo.'
        },
        thinkingPattern: 'Organización',
        helpfulness: 5,
        emoji: '📝'
      },
      {
        id: 'b',
        action: 'Comenzar sin plan y esperar que todo salga bien',
        consequence: {
          immediate: 'Se pierden materiales y se retrasa el trabajo.',
          characterReaction: 'stressed',
          situationChange: 'worsens',
          longTermHint: 'Planificar reduce errores.'
        },
        thinkingPattern: 'Improvisación',
        helpfulness: 1,
        emoji: '⏳'
      }
    ],
    difficulty: 'medium',
    ageGroup: '6-9',
    tags: ['teamwork','planning']
  },

  'consequence-medium-empathy-1': {
    scenario: {
      setup: 'Durante el recreo, ves que Ana está sola y parece triste. Algunos niños se ríen de ella por un error que cometió en clase.',
    },
    challenge: '¿Qué podrías hacer para ayudar a Ana?',
    choices: [
      {
        id: 'a',
        action: 'Acercarte y decir: "¿Quieres jugar conmigo?"',
        consequence: {
          immediate: 'Ana sonríe y se siente menos sola.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Un gesto amable puede cambiar el día de alguien.'
        },
        thinkingPattern: 'Empatía',
        helpfulness: 5,
        emoji: '🤝'
      },
      {
        id: 'b',
        action: 'Reírte con los demás para encajar',
        consequence: {
          immediate: 'Ana se siente peor y la burla continúa.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'Ser amable es más valioso que \'encajar\'.'
        },
        thinkingPattern: 'Conformidad',
        helpfulness: 1,
        emoji: '😕'
      }
    ],
    difficulty: 'medium',
    ageGroup: '6-9',
    tags: ['empathy','social-skills']
  },
};

export const consequenceQuestionsESGen = consequenceQuestionsESGen_raw as unknown as Partial<Record<string, Partial<ConsequenceQuestion>>>;

export default consequenceQuestionsESGen;

