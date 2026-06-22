/**
 * Consequence-Based Questions for Ages 3-7 (Easy Level)
 *
 * @deprecated MIGRATION IN PROGRESS — do NOT add new questions here.
 *   This file uses the legacy ConsequenceQuestion format (with helpfulness instead of qualityRank).
 *   New content MUST go into eqDimensionedQuestions.ts CONTENT_BANK.
 *   This file covers the 5-7 age band in the old format and is kept only for:
 *     (a) backward compatibility with the ConsequenceQuestion-typed game engine
 *     (b) content.compliance.test.ts choice-count assertions (Commandment #5)
 *   Once the 5-7 band is fully authored in eqDimensionedQuestions, these questions
 *   will be migrated and this file deleted.
 *
 * Current status: 120+ questions. All pass choice-count compliance (≤3 choices for 5-7).
 *
 * i18n: ALL user-facing text is LocalizedString { en, hi, es } (MODULE_BIBLE §13.2)
 *
 * Per Framework Ages 3-7 Easy Rules:
 * - Simple, concrete scenarios
 * - Maximum 3 choices
 * - Clear, immediate cause → effect
 * - Character-driven stories
 * - Audio-first support via TTS
 * - No timer pressure
 */

import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const consequenceQuestionsAges3to7Easy: ConsequenceQuestion[] = [
  // ─── SHARING ─────────────────────────────────────────────────────────────────
  {
    id: 'easy-sharing-1',
    scenario: {
      setup: {
        en: "Mia has 3 crayons. Her friend asks, 'Can I use one?'",
        hi: "मिया के पास 3 क्रेयॉन हैं। उसकी सहेली पूछती है, 'क्या मैं एक उपयोग कर सकती हूँ?'",
        es: "Mia tiene 3 crayones. Su amiga le pregunta: '¿Puedo usar uno?'",
      },
      character: "Mia",
      emotion: "calm",
      otherCharacters: ["Friend"],
    },
    challenge: {
      en: "What does Mia do?",
      hi: "मिया क्या करती है?",
      es: "¿Qué hace Mia?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'Sure!' and gives one crayon",
          hi: "कहती है 'ज़रूर!' और एक क्रेयॉन देती है",
          es: "Dice '¡Claro!' y da un crayón",
        },
        consequence: {
          immediate: {
            en: "Her friend smiles and says 'Thank you!' They draw pictures together.",
            hi: "उसकी सहेली मुस्कुराती है और कहती है 'धन्यवाद!' वे साथ मिलकर चित्र बनाती हैं।",
            es: "Su amiga sonríe y dice '¡Gracias!' Dibujan juntas.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Sharing makes playtime better for everyone!",
            hi: "बाँटने से सबका खेल का समय और अच्छा हो जाता है!",
            es: "¡Compartir hace que el tiempo de juego sea mejor para todos!",
          },
        },
        thinkingPattern: "Generosity",
        helpfulness: 5,
        emoji: "🖍️",
      },
      {
        id: 'b',
        action: {
          en: "Says 'No, these are mine!'",
          hi: "कहती है 'नहीं, ये मेरे हैं!'",
          es: "Dice '¡No, son míos!'",
        },
        consequence: {
          immediate: {
            en: "Her friend looks sad and walks away to play alone.",
            hi: "उसकी सहेली उदास हो जाती है और अकेले खेलने चली जाती है।",
            es: "Su amiga parece triste y se aleja a jugar sola.",
          },
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Possessiveness",
        helpfulness: 2,
        emoji: "🚫",
      },
      {
        id: 'c',
        action: {
          en: "Says 'Let's share and take turns!'",
          hi: "कहती है 'चलो बारी-बारी से इस्तेमाल करते हैं!'",
          es: "Dice '¡Compartamos y turnémonos!'",
        },
        consequence: {
          immediate: {
            en: "They both use the crayons happily and make a beautiful drawing together.",
            hi: "वे दोनों खुशी से क्रेयॉन का उपयोग करती हैं और साथ में एक सुंदर चित्र बनाती हैं।",
            es: "Ambas usan los crayones felizmente y hacen un dibujo hermoso juntas.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Taking turns is a great way to share!",
            hi: "बारी-बारी से लेना बाँटने का एक शानदार तरीका है!",
            es: "¡Turnarse es una excelente manera de compartir!",
          },
        },
        thinkingPattern: "Cooperation",
        helpfulness: 5,
        emoji: "🤝",
      },
    ],
    reflection: {
      prompt: {
        en: "How did Mia's choice change what happened next?",
        hi: "मिया की पसंद ने आगे क्या हुआ, उसे कैसे बदला?",
        es: "¿Cómo cambió la elección de Mia lo que pasó después?",
      },
      insightToReveal: {
        en: "When we share, we make new friends and have more fun together.",
        hi: "जब हम बाँटते हैं, तो हम नए दोस्त बनाते हैं और साथ में अधिक मज़ा करते हैं।",
        es: "Cuando compartimos, hacemos nuevos amigos y nos divertimos más juntos.",
      },
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["sharing", "friendship", "kindness"],
  },

  // ─── FEELINGS ────────────────────────────────────────────────────────────────
  {
    id: 'easy-feelings-1',
    scenario: {
      setup: {
        en: "Ben drops his ice cream. It falls on the floor.",
        hi: "बेन की आइसक्रीम गिर जाती है। वह फर्श पर गिर जाती है।",
        es: "Ben deja caer su helado. Cae al suelo.",
      },
      character: "Ben",
      emotion: "sad",
    },
    challenge: {
      en: "Ben feels like crying. What does Ben do?",
      hi: "बेन रोना चाहता है। बेन क्या करता है?",
      es: "Ben siente ganas de llorar. ¿Qué hace Ben?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Takes a deep breath and asks a grown-up for help",
          hi: "गहरी सांस लेता है और किसी बड़े से मदद माँगता है",
          es: "Respira profundo y pide ayuda a un adulto",
        },
        consequence: {
          immediate: {
            en: "The grown-up helps clean up and gets Ben a new ice cream.",
            hi: "बड़ा व्यक्ति सफाई करने में मदद करता है और बेन को नई आइसक्रीम दिलाता है।",
            es: "El adulto ayuda a limpiar y le consigue a Ben un nuevo helado.",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "Asking for help when we're upset is a great idea!",
            hi: "जब हम परेशान हों तो मदद माँगना एक बढ़िया विचार है!",
            es: "¡Pedir ayuda cuando estamos molestos es una gran idea!",
          },
        },
        thinkingPattern: "Help-seeking",
        helpfulness: 5,
        emoji: "🙋",
      },
      {
        id: 'b',
        action: {
          en: "Cries loudly and stomps feet",
          hi: "ज़ोर से रोता है और पैर पटकता है",
          es: "Llora fuerte y patalea",
        },
        consequence: {
          immediate: {
            en: "Everyone looks, but Ben still has no ice cream and feels worse.",
            hi: "सब देखते हैं, लेकिन बेन के पास अभी भी आइसक्रीम नहीं है और वह और बुरा महसूस करता है।",
            es: "Todos miran, pero Ben sigue sin helado y se siente peor.",
          },
          characterReaction: "frustrated",
          situationChange: "stays-same",
        },
        thinkingPattern: "Reactive expression",
        helpfulness: 2,
        emoji: "😭",
      },
      {
        id: 'c',
        action: {
          en: "Says 'It's okay, accidents happen' and cleans up",
          hi: "कहता है 'कोई बात नहीं, दुर्घटनाएं होती हैं' और सफाई करता है",
          es: "Dice 'No pasa nada, los accidentes ocurren' y limpia",
        },
        consequence: {
          immediate: {
            en: "Ben feels proud that he handled it well. He asks for another one.",
            hi: "बेन को गर्व महसूस होता है कि उसने इसे अच्छी तरह संभाला। वह एक और माँगता है।",
            es: "Ben se siente orgulloso de haberlo manejado bien. Pide otro.",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "Staying calm when things go wrong helps us think clearly.",
            hi: "जब चीज़ें गलत हो जाएं तो शांत रहने से हमें स्पष्ट रूप से सोचने में मदद मिलती है।",
            es: "Mantener la calma cuando las cosas salen mal nos ayuda a pensar con claridad.",
          },
        },
        thinkingPattern: "Self-regulation",
        helpfulness: 5,
        emoji: "😌",
      },
    ],
    reflection: {
      prompt: {
        en: "What helped Ben feel better after the accident?",
        hi: "दुर्घटना के बाद बेन को क्या बेहतर महसूस कराया?",
        es: "¿Qué ayudó a Ben a sentirse mejor después del accidente?",
      },
      insightToReveal: {
        en: "We can feel sad AND still make a good choice about what to do next.",
        hi: "हम दुखी हो सकते हैं और फिर भी यह अच्छा चुनाव कर सकते हैं कि आगे क्या करना है।",
        es: "Podemos sentirnos tristes Y aún así tomar una buena decisión sobre qué hacer después.",
      },
    },
    skill: "emotion",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["emotions", "accidents", "coping"],
  },

  // ─── KINDNESS ────────────────────────────────────────────────────────────────
  {
    id: 'easy-kindness-1',
    scenario: {
      setup: {
        en: "Sam sees a classmate sitting alone at lunch looking sad.",
        hi: "सैम देखता है कि उसका एक सहपाठी दोपहर के खाने पर अकेला बैठा है और उदास लग रहा है।",
        es: "Sam ve a un compañero sentado solo en el almuerzo, con cara triste.",
      },
      character: "Sam",
      emotion: "calm",
      otherCharacters: ["Classmate"],
    },
    challenge: {
      en: "What does Sam do?",
      hi: "सैम क्या करता है?",
      es: "¿Qué hace Sam?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Goes over and says 'Can I sit with you?'",
          hi: "पास जाता है और कहता है 'क्या मैं तुम्हारे साथ बैठ सकता हूँ?'",
          es: "Se acerca y dice '¿Puedo sentarme contigo?'",
        },
        consequence: {
          immediate: {
            en: "The classmate smiles and says 'Yes please!' They eat lunch together.",
            hi: "सहपाठी मुस्कुराता है और कहता है 'हाँ ज़रूर!' वे साथ दोपहर का खाना खाते हैं।",
            es: "El compañero sonríe y dice '¡Sí, por favor!' Almuerzan juntos.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "A small act of kindness can change someone's whole day.",
            hi: "दयालुता का एक छोटा सा कार्य किसी का पूरा दिन बदल सकता है।",
            es: "Un pequeño acto de bondad puede cambiar el día de alguien.",
          },
        },
        thinkingPattern: "Active compassion",
        helpfulness: 5,
        emoji: "😊",
      },
      {
        id: 'b',
        action: {
          en: "Keeps walking and sits with other friends",
          hi: "चलता रहता है और दूसरे दोस्तों के साथ बैठ जाता है",
          es: "Sigue caminando y se sienta con otros amigos",
        },
        consequence: {
          immediate: {
            en: "The classmate stays alone. Sam later feels a little bad about it.",
            hi: "सहपाठी अकेला ही रहता है। सैम बाद में इसके बारे में थोड़ा बुरा महसूस करता है।",
            es: "El compañero se queda solo. Sam se siente un poco mal por eso más tarde.",
          },
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 2,
        emoji: "🚶",
      },
      {
        id: 'c',
        action: {
          en: "Waves hello and brings a friend over to meet them",
          hi: "हाथ हिलाकर अभिवादन करता है और एक दोस्त को उनसे मिलवाने लाता है",
          es: "Saluda con la mano y trae a un amigo para presentarlos",
        },
        consequence: {
          immediate: {
            en: "Now three people are eating lunch together. The classmate feels much better!",
            hi: "अब तीन लोग साथ दोपहर का खाना खा रहे हैं। सहपाठी बहुत बेहतर महसूस करता है!",
            es: "¡Ahora tres personas están almorzando juntas. El compañero se siente mucho mejor!",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Including others creates a bigger, happier group!",
            hi: "दूसरों को शामिल करने से एक बड़ा, खुशहाल समूह बनता है!",
            es: "¡Incluir a otros crea un grupo más grande y más feliz!",
          },
        },
        thinkingPattern: "Inclusive kindness",
        helpfulness: 5,
        emoji: "👋",
      },
    ],
    reflection: {
      prompt: {
        en: "How do you think Sam's classmate felt when someone came over?",
        hi: "आपको क्या लगता है जब कोई उनके पास आया तो सैम के सहपाठी को कैसा लगा?",
        es: "¿Cómo crees que se sintió el compañero de Sam cuando alguien se acercó?",
      },
      insightToReveal: {
        en: "Noticing when someone looks lonely and doing something about it is real kindness.",
        hi: "जब कोई अकेला दिखे तो उसे देखना और उसके बारे में कुछ करना सच्ची दयालुता है।",
        es: "Notar cuando alguien parece solo y hacer algo al respecto es verdadera bondad.",
      },
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["kindness", "inclusion", "friendship"],
  },

  // ─── APOLOGY ─────────────────────────────────────────────────────────────────
  {
    id: 'easy-apology-1',
    scenario: {
      setup: {
        en: "Lily accidentally bumps into her friend and the friend drops their book.",
        hi: "लिली गलती से अपनी सहेली से टकरा जाती है और सहेली की किताब गिर जाती है।",
        es: "Lily choca accidentalmente con su amiga y la amiga se le cae el libro.",
      },
      character: "Lily",
      emotion: "surprised",
      otherCharacters: ["Friend"],
    },
    challenge: {
      en: "What does Lily do?",
      hi: "लिली क्या करती है?",
      es: "¿Qué hace Lily?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'I'm sorry! Are you okay?' and picks up the book",
          hi: "कहती है 'माफ करना! क्या तुम ठीक हो?' और किताब उठाती है",
          es: "Dice '¡Lo siento! ¿Estás bien?' y recoge el libro",
        },
        consequence: {
          immediate: {
            en: "Her friend says 'It's okay! Thank you.' They continue playing together.",
            hi: "उसकी सहेली कहती है 'कोई बात नहीं! धन्यवाद।' वे साथ खेलती रहती हैं।",
            es: "Su amiga dice '¡No pasa nada! Gracias.' Siguen jugando juntas.",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "A quick sorry fixes small accidents and keeps friendships strong.",
            hi: "एक त्वरित माफी छोटी दुर्घटनाओं को ठीक करती है और दोस्ती को मजबूत रखती है।",
            es: "Una disculpa rápida arregla los pequeños accidentes y mantiene las amistades fuertes.",
          },
        },
        thinkingPattern: "Accountability + Care",
        helpfulness: 5,
        emoji: "💛",
      },
      {
        id: 'b',
        action: {
          en: "Walks away quickly without saying anything",
          hi: "बिना कुछ कहे तेज़ी से चली जाती है",
          es: "Se aleja rápidamente sin decir nada",
        },
        consequence: {
          immediate: {
            en: "Her friend looks upset and confused. Lily feels bad inside but doesn't know what to do.",
            hi: "उसकी सहेली परेशान और भ्रमित दिखती है। लिली अंदर से बुरा महसूस करती है लेकिन नहीं जानती क्या करे।",
            es: "Su amiga parece molesta y confundida. Lily se siente mal por dentro pero no sabe qué hacer.",
          },
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 1,
        emoji: "😟",
      },
      {
        id: 'c',
        action: {
          en: "Helps pick up the book and says 'Oops! Accident!'",
          hi: "किताब उठाने में मदद करती है और कहती है 'ओह! दुर्घटना हो गई!'",
          es: "Ayuda a recoger el libro y dice '¡Ups! ¡Accidente!'",
        },
        consequence: {
          immediate: {
            en: "Her friend smiles. Even a small 'oops' shows you care.",
            hi: "उसकी सहेली मुस्कुराती है। एक छोटा सा 'ओह' भी दिखाता है कि तुम परवाह करते हो।",
            es: "Su amiga sonríe. Incluso un pequeño '¡ups!' muestra que te importa.",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "Helping after an accident shows you care about the other person.",
            hi: "किसी दुर्घटना के बाद मदद करना दिखाता है कि तुम दूसरे व्यक्ति की परवाह करते हो।",
            es: "Ayudar después de un accidente muestra que te importa la otra persona.",
          },
        },
        thinkingPattern: "Responsibility",
        helpfulness: 4,
        emoji: "📚",
      },
    ],
    reflection: {
      prompt: {
        en: "Why does saying sorry matter, even when it was an accident?",
        hi: "माफी माँगना क्यों ज़रूरी है, यहाँ तक कि जब यह दुर्घटना हो?",
        es: "¿Por qué importa pedir perdón, incluso cuando fue un accidente?",
      },
      insightToReveal: {
        en: "When we apologize, we show others that their feelings matter to us.",
        hi: "जब हम माफी माँगते हैं, तो हम दूसरों को दिखाते हैं कि उनकी भावनाएं हमारे लिए मायने रखती हैं।",
        es: "Cuando pedimos perdón, mostramos a los demás que sus sentimientos nos importan.",
      },
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["apology", "responsibility", "friendship"],
  },

  // ─── WAITING TURN ────────────────────────────────────────────────────────────
  {
    id: 'easy-patience-1',
    scenario: {
      setup: {
        en: "Jake really wants to go on the slide. Three other children are waiting in line.",
        hi: "जेक वास्तव में स्लाइड पर जाना चाहता है। तीन अन्य बच्चे कतार में इंतजार कर रहे हैं।",
        es: "Jake realmente quiere ir al tobogán. Tres niños están esperando en la fila.",
      },
      character: "Jake",
      emotion: "nervous",
    },
    challenge: {
      en: "Jake really wants to go first. What does Jake do?",
      hi: "जेक वास्तव में पहले जाना चाहता है। जेक क्या करता है?",
      es: "Jake realmente quiere ir primero. ¿Qué hace Jake?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Joins the line and waits patiently",
          hi: "कतार में शामिल होता है और धैर्यपूर्वक प्रतीक्षा करता है",
          es: "Se une a la fila y espera pacientemente",
        },
        consequence: {
          immediate: {
            en: "Jake's turn comes and he gets to go on the slide. It was worth waiting!",
            hi: "जेक की बारी आती है और वह स्लाइड पर जाता है। इंतज़ार करना सार्थक था!",
            es: "Le llega el turno a Jake y puede ir al tobogán. ¡Valió la pena esperar!",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Waiting your turn means everyone gets a chance to have fun!",
            hi: "अपनी बारी का इंतज़ार करने का मतलब है कि हर किसी को मज़े करने का मौका मिलता है!",
            es: "¡Esperar tu turno significa que todos tienen la oportunidad de divertirse!",
          },
        },
        thinkingPattern: "Patience + Fairness",
        helpfulness: 5,
        emoji: "⏰",
      },
      {
        id: 'b',
        action: {
          en: "Pushes to the front of the line",
          hi: "कतार के आगे धकेल देता है",
          es: "Se empuja al frente de la fila",
        },
        consequence: {
          immediate: {
            en: "The other children say 'That's not fair!' Jake feels ashamed.",
            hi: "दूसरे बच्चे कहते हैं 'यह उचित नहीं है!' जेक को शर्म आती है।",
            es: "Los otros niños dicen '¡Eso no es justo!' Jake se siente avergonzado.",
          },
          characterReaction: "guilty",
          situationChange: "worsens",
        },
        thinkingPattern: "Impulsivity",
        helpfulness: 1,
        emoji: "😳",
      },
      {
        id: 'c',
        action: {
          en: "Counts to 10 while waiting to help himself be patient",
          hi: "प्रतीक्षा करते हुए 10 तक गिनता है ताकि खुद को धैर्यवान रहने में मदद मिले",
          es: "Cuenta hasta 10 mientras espera para ayudarse a ser paciente",
        },
        consequence: {
          immediate: {
            en: "Jake uses the counting trick. His turn comes quickly and he feels calm.",
            hi: "जेक गिनती की तरकीब का उपयोग करता है। उसकी बारी जल्दी आती है और वह शांत महसूस करता है।",
            es: "Jake usa el truco de contar. Le llega su turno rápidamente y se siente tranquilo.",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "Little tricks help us wait — and waiting is a superpower!",
            hi: "छोटी तरकीबें हमें प्रतीक्षा करने में मदद करती हैं — और प्रतीक्षा करना एक महाशक्ति है!",
            es: "¡Los pequeños trucos nos ayudan a esperar — y esperar es un superpoder!",
          },
        },
        thinkingPattern: "Self-regulation strategy",
        helpfulness: 5,
        emoji: "🔢",
      },
    ],
    reflection: {
      prompt: {
        en: "What helped Jake wait for his turn?",
        hi: "जेक को अपनी बारी का इंतज़ार करने में क्या मदद मिली?",
        es: "¿Qué ayudó a Jake a esperar su turno?",
      },
      insightToReveal: {
        en: "We can use small tricks (like counting) to help ourselves wait calmly.",
        hi: "हम खुद को शांति से प्रतीक्षा करने में मदद करने के लिए छोटी तरकीबों (जैसे गिनना) का उपयोग कर सकते हैं।",
        es: "Podemos usar pequeños trucos (como contar) para ayudarnos a esperar con calma.",
      },
    },
    skill: "problem-solving",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["patience", "fairness", "self-control"],
  },

  // ─── HELPING ─────────────────────────────────────────────────────────────────
  {
    id: 'easy-helping-1',
    scenario: {
      setup: {
        en: "A little boy drops all his crayons and they scatter everywhere.",
        hi: "एक छोटे लड़के के सभी क्रेयॉन गिर जाते हैं और वे हर जगह बिखर जाते हैं।",
        es: "Un niño pequeño deja caer todos sus crayones y se esparcen por todos lados.",
      },
      character: "Rosa",
      emotion: "calm",
      otherCharacters: ["Little boy"],
    },
    challenge: {
      en: "Rosa is nearby and sees what happened. What does Rosa do?",
      hi: "रोज़ा पास में है और देखती है क्या हुआ। रोज़ा क्या करती है?",
      es: "Rosa está cerca y ve lo que pasó. ¿Qué hace Rosa?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Helps pick up the crayons",
          hi: "क्रेयॉन उठाने में मदद करती है",
          es: "Ayuda a recoger los crayones",
        },
        consequence: {
          immediate: {
            en: "The little boy smiles and says 'Thank you so much!' Rosa feels warm inside.",
            hi: "छोटा लड़का मुस्कुराता है और कहता है 'बहुत-बहुत धन्यवाद!' रोज़ा अंदर से गर्मजोशी महसूस करती है।",
            es: "El niño pequeño sonríe y dice '¡Muchas gracias!' Rosa se siente bien por dentro.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Helping others makes both people feel good!",
            hi: "दूसरों की मदद करने से दोनों लोग अच्छा महसूस करते हैं!",
            es: "¡Ayudar a otros hace que ambas personas se sientan bien!",
          },
        },
        thinkingPattern: "Helpful initiative",
        helpfulness: 5,
        emoji: "🙌",
      },
      {
        id: 'b',
        action: {
          en: "Keeps playing and doesn't help",
          hi: "खेलती रहती है और मदद नहीं करती",
          es: "Sigue jugando y no ayuda",
        },
        consequence: {
          immediate: {
            en: "The boy struggles to pick them all up alone. Rosa misses a chance to be kind.",
            hi: "लड़का उन सभी को अकेले उठाने में परेशानी होती है। रोज़ा दयालु होने का एक मौका चूक जाती है।",
            es: "El niño lucha por recogerlos todos solo. Rosa pierde una oportunidad de ser amable.",
          },
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Indifference",
        helpfulness: 2,
        emoji: "🤷",
      },
      {
        id: 'c',
        action: {
          en: "Calls other friends to come help too",
          hi: "दूसरे दोस्तों को भी मदद करने के लिए बुलाती है",
          es: "Llama a otros amigos para que vengan a ayudar también",
        },
        consequence: {
          immediate: {
            en: "Three children help and the crayons are picked up in seconds! Everyone feels happy.",
            hi: "तीन बच्चे मदद करते हैं और सेकंडों में क्रेयॉन उठा लिए जाते हैं! सब खुश महसूस करते हैं।",
            es: "¡Tres niños ayudan y los crayones se recogen en segundos! Todos se sienten felices.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Many helping hands make even hard things easy!",
            hi: "कई मदद करने वाले हाथ कठिन चीज़ों को भी आसान बना देते हैं!",
            es: "¡Muchas manos que ayudan hacen que hasta las cosas difíciles sean fáciles!",
          },
        },
        thinkingPattern: "Community cooperation",
        helpfulness: 5,
        emoji: "👐",
      },
    ],
    reflection: {
      prompt: {
        en: "How did helping make Rosa feel?",
        hi: "मदद करने से रोज़ा को कैसा महसूस हुआ?",
        es: "¿Cómo se sintió Rosa al ayudar?",
      },
      insightToReveal: {
        en: "When we help others, we feel happy too — kindness is catching!",
        hi: "जब हम दूसरों की मदद करते हैं, तो हम भी खुश होते हैं — दयालुता संक्रामक है!",
        es: "¡Cuando ayudamos a los demás, también nos sentimos felices — la bondad es contagiosa!",
      },
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["helping", "kindness", "cooperation"],
  },

  // ─── HONESTY ─────────────────────────────────────────────────────────────────
  {
    id: 'easy-honesty-1',
    scenario: {
      setup: {
        en: "Cleo broke her brother's toy by accident while playing. He doesn't know yet.",
        hi: "क्लियो ने खेलते समय गलती से अपने भाई का खिलौना तोड़ दिया। उसे अभी पता नहीं है।",
        es: "Cleo rompió accidentalmente el juguete de su hermano mientras jugaba. Él aún no lo sabe.",
      },
      character: "Cleo",
      emotion: "worried",
      otherCharacters: ["Brother"],
    },
    challenge: {
      en: "Cleo is nervous. What should she do?",
      hi: "क्लियो घबराई हुई है। उसे क्या करना चाहिए?",
      es: "Cleo está nerviosa. ¿Qué debería hacer?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Tells her brother 'I'm sorry, I broke it by accident'",
          hi: "अपने भाई को बताती है 'माफ करना, मैंने इसे गलती से तोड़ दिया'",
          es: "Le dice a su hermano 'Lo siento, lo rompí por accidente'",
        },
        consequence: {
          immediate: {
            en: "Her brother is a little upset, but feels better that Cleo was honest. They talk it through.",
            hi: "उसका भाई थोड़ा परेशान होता है, लेकिन बेहतर महसूस करता है कि क्लियो ईमानदार थी। वे इसके बारे में बात करते हैं।",
            es: "Su hermano está un poco molesto, pero se siente mejor porque Cleo fue honesta. Lo hablan.",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "Telling the truth might feel hard, but it always helps in the end.",
            hi: "सच बोलना कठिन लग सकता है, लेकिन यह हमेशा अंत में मदद करता है।",
            es: "Decir la verdad puede parecer difícil, pero siempre ayuda al final.",
          },
        },
        thinkingPattern: "Honesty + Accountability",
        helpfulness: 5,
        emoji: "💬",
      },
      {
        id: 'b',
        action: {
          en: "Hides the toy and says nothing",
          hi: "खिलौना छिपा देती है और कुछ नहीं कहती",
          es: "Esconde el juguete y no dice nada",
        },
        consequence: {
          immediate: {
            en: "Her brother finds the broken toy later. Now he's more upset because Cleo hid it.",
            hi: "उसका भाई बाद में टूटा खिलौना ढूंढता है। अब वह और अधिक परेशान है क्योंकि क्लियो ने इसे छिपाया।",
            es: "Su hermano encuentra el juguete roto más tarde. Ahora está más molesto porque Cleo lo escondió.",
          },
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Avoidance of responsibility",
        helpfulness: 1,
        emoji: "🙈",
      },
      {
        id: 'c',
        action: {
          en: "Says sorry AND offers to help fix it or save up for a new one",
          hi: "माफी माँगती है और इसे ठीक करने में मदद करने या नया लाने के लिए बचत करने की पेशकश करती है",
          es: "Pide perdón Y ofrece ayudar a arreglarlo o ahorrar para uno nuevo",
        },
        consequence: {
          immediate: {
            en: "Her brother feels better. He says 'Thanks for being honest and for trying to fix it.'",
            hi: "उसके भाई को बेहतर महसूस होता है। वह कहता है 'ईमानदार होने और इसे ठीक करने की कोशिश करने के लिए धन्यवाद।'",
            es: "Su hermano se siente mejor. Dice 'Gracias por ser honesta y por intentar arreglarlo.'",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "Taking responsibility AND offering to fix things shows real maturity.",
            hi: "जिम्मेदारी लेना और चीज़ों को ठीक करने की कोशिश करना वास्तविक परिपक्वता दिखाता है।",
            es: "Asumir la responsabilidad Y ofrecer arreglar las cosas muestra verdadera madurez.",
          },
        },
        thinkingPattern: "Responsibility + Repair",
        helpfulness: 5,
        emoji: "🔧",
      },
    ],
    reflection: {
      prompt: {
        en: "Why is telling the truth important, even when we are scared?",
        hi: "सच बताना क्यों ज़रूरी है, भले ही हम डरे हुए हों?",
        es: "¿Por qué es importante decir la verdad, incluso cuando tenemos miedo?",
      },
      insightToReveal: {
        en: "Being honest keeps trust between people strong — and trust is the heart of friendship.",
        hi: "ईमानदार होना लोगों के बीच विश्वास को मजबूत रखता है — और विश्वास दोस्ती का दिल है।",
        es: "Ser honesto mantiene la confianza entre las personas fuerte — y la confianza es el corazón de la amistad.",
      },
    },
    skill: "problem-solving",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["honesty", "responsibility", "trust"],
  },

  // ─── LISTENING ───────────────────────────────────────────────────────────────
  {
    id: 'easy-listening-1',
    scenario: {
      setup: {
        en: "A teacher is explaining a new game. Tom is excited and starts talking to his friend.",
        hi: "एक अध्यापक एक नया खेल समझा रहे हैं। टॉम उत्साहित है और अपने दोस्त से बात करने लगता है।",
        es: "Una maestra está explicando un juego nuevo. Tom está emocionado y empieza a hablar con su amigo.",
      },
      character: "Tom",
      emotion: "happy",
      otherCharacters: ["Teacher", "Friend"],
    },
    challenge: {
      en: "What should Tom do?",
      hi: "टॉम को क्या करना चाहिए?",
      es: "¿Qué debería hacer Tom?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Stops talking and listens to the teacher",
          hi: "बात करना बंद कर देता है और अध्यापक की बात सुनता है",
          es: "Deja de hablar y escucha a la maestra",
        },
        consequence: {
          immediate: {
            en: "Tom learns how to play the game. When it's time to play, he knows exactly what to do!",
            hi: "टॉम खेल खेलना सीखता है। जब खेलने का समय आता है, तो उसे ठीक-ठीक पता होता है क्या करना है!",
            es: "¡Tom aprende a jugar el juego. Cuando llega el momento de jugar, sabe exactamente qué hacer!",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Listening carefully helps us learn and succeed!",
            hi: "ध्यान से सुनने से हमें सीखने और सफल होने में मदद मिलती है!",
            es: "¡Escuchar con atención nos ayuda a aprender y tener éxito!",
          },
        },
        thinkingPattern: "Focused listening",
        helpfulness: 5,
        emoji: "👂",
      },
      {
        id: 'b',
        action: {
          en: "Keeps talking and misses the instructions",
          hi: "बात करता रहता है और निर्देश नहीं सुनता",
          es: "Sigue hablando y se pierde las instrucciones",
        },
        consequence: {
          immediate: {
            en: "When the game starts, Tom doesn't know what to do. He has to ask and slows everyone down.",
            hi: "जब खेल शुरू होता है, टॉम नहीं जानता क्या करना है। उसे पूछना पड़ता है और सब को देर हो जाती है।",
            es: "Cuando empieza el juego, Tom no sabe qué hacer. Tiene que preguntar y retrasa a todos.",
          },
          characterReaction: "confused",
          situationChange: "worsens",
        },
        thinkingPattern: "Distraction",
        helpfulness: 1,
        emoji: "😕",
      },
      {
        id: 'c',
        action: {
          en: "Whispers 'Let's listen now, we can talk after'",
          hi: "फुसफुसाता है 'अभी सुनते हैं, बाद में बात करेंगे'",
          es: "Susurra 'Escuchemos ahora, podemos hablar después'",
        },
        consequence: {
          immediate: {
            en: "Both Tom and his friend listen and understand the game. They thank each other for being smart.",
            hi: "टॉम और उसका दोस्त दोनों सुनते हैं और खेल समझ जाते हैं। वे एक दूसरे को स्मार्ट होने के लिए धन्यवाद देते हैं।",
            es: "Tanto Tom como su amigo escuchan y entienden el juego. Se agradecen mutuamente por ser inteligentes.",
          },
          characterReaction: "happy",
          situationChange: "improves",
        },
        thinkingPattern: "Cooperative focus",
        helpfulness: 5,
        emoji: "🤫",
      },
    ],
    reflection: {
      prompt: {
        en: "What happens when we listen carefully?",
        hi: "जब हम ध्यान से सुनते हैं तो क्या होता है?",
        es: "¿Qué pasa cuando escuchamos con atención?",
      },
      insightToReveal: {
        en: "Good listening is a superpower — it helps us learn, play, and get along with others.",
        hi: "अच्छी तरह सुनना एक महाशक्ति है — यह हमें सीखने, खेलने और दूसरों के साथ मिलकर रहने में मदद करती है।",
        es: "Escuchar bien es un superpoder — nos ayuda a aprender, jugar y llevarnos bien con los demás.",
      },
    },
    skill: "problem-solving",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["listening", "focus", "learning"],
  },

  // ─── BEING BRAVE ─────────────────────────────────────────────────────────────
  {
    id: 'easy-brave-1',
    scenario: {
      setup: {
        en: "Emma wants to try the big climbing frame but feels scared.",
        hi: "एम्मा बड़े क्लाइम्बिंग फ्रेम को आज़माना चाहती है लेकिन डर लगता है।",
        es: "Emma quiere probar el gran marco de escalada pero tiene miedo.",
      },
      character: "Emma",
      emotion: "nervous",
    },
    challenge: {
      en: "Emma's heart is beating fast. What does Emma do?",
      hi: "एम्मा का दिल तेज़ी से धड़क रहा है। एम्मा क्या करती है?",
      es: "El corazón de Emma late rápido. ¿Qué hace Emma?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Takes a deep breath and tries the first step",
          hi: "गहरी सांस लेती है और पहला कदम उठाती है",
          es: "Respira profundo y da el primer paso",
        },
        consequence: {
          immediate: {
            en: "Emma climbs one step! She feels excited. 'I can do it!' she thinks.",
            hi: "एम्मा एक सीढ़ी चढ़ती है! वह उत्साहित महसूस करती है। 'मैं कर सकती हूँ!' वह सोचती है।",
            es: "¡Emma sube un escalón! Se siente emocionada. 'Puedo hacerlo' piensa.",
          },
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: {
            en: "Trying something new, even when scared, is what being brave looks like!",
            hi: "डरते हुए भी कुछ नया आज़माना — यही बहादुरी है!",
            es: "¡Intentar algo nuevo, incluso con miedo, es lo que parece ser valiente!",
          },
        },
        thinkingPattern: "Courage + Growth mindset",
        helpfulness: 5,
        emoji: "🦁",
      },
      {
        id: 'b',
        action: {
          en: "Says 'I can't do it' and goes home",
          hi: "कहती है 'मैं नहीं कर सकती' और घर चली जाती है",
          es: "Dice 'No puedo hacerlo' y se va a casa",
        },
        consequence: {
          immediate: {
            en: "Emma misses out on the fun. She later wonders what it would have felt like.",
            hi: "एम्मा मज़े से चूक जाती है। बाद में वह सोचती है कि यह कैसा महसूस होता।",
            es: "Emma se pierde la diversión. Más tarde se pregunta cómo se habría sentido.",
          },
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Avoidance of challenge",
        helpfulness: 2,
        emoji: "😔",
      },
      {
        id: 'c',
        action: {
          en: "Asks a friend to try together",
          hi: "किसी दोस्त से साथ आज़माने के लिए कहती है",
          es: "Le pide a un amigo que lo intenten juntos",
        },
        consequence: {
          immediate: {
            en: "They climb together holding hands. Emma makes it to the top! So does her friend!",
            hi: "वे हाथ थामकर साथ चढ़ते हैं। एम्मा शीर्ष तक पहुँचती है! उसकी सहेली भी!",
            es: "¡Suben juntos tomados de la mano. Emma llega a la cima! ¡Su amiga también!",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Having a friend nearby makes scary things easier to try!",
            hi: "पास में एक दोस्त होने से डरावनी चीज़ों को आज़माना आसान हो जाता है!",
            es: "¡Tener un amigo cerca hace que las cosas aterradoras sean más fáciles de intentar!",
          },
        },
        thinkingPattern: "Peer support + Courage",
        helpfulness: 5,
        emoji: "🤜",
      },
    ],
    reflection: {
      prompt: {
        en: "What does 'being brave' mean to you?",
        hi: "'बहादुर होना' आपके लिए क्या मायने रखता है?",
        es: "¿Qué significa 'ser valiente' para ti?",
      },
      insightToReveal: {
        en: "Brave doesn't mean not scared — it means trying even when you ARE scared.",
        hi: "बहादुर होने का मतलब डर न होना नहीं है — इसका मतलब है डरते हुए भी कोशिश करना।",
        es: "Valiente no significa no tener miedo — significa intentarlo incluso cuando SÍ tienes miedo.",
      },
    },
    skill: "emotion",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["bravery", "growth-mindset", "confidence"],
  },

  // ─── TAKING CARE ─────────────────────────────────────────────────────────────
  {
    id: 'easy-care-1',
    scenario: {
      setup: {
        en: "Noah sees a plant in the classroom looking droopy and dry. No one is watering it.",
        hi: "नोआ देखता है कि कक्षा में एक पौधा लटका हुआ और सूखा दिख रहा है। कोई उसे पानी नहीं दे रहा।",
        es: "Noah ve una planta en el aula que parece caída y seca. Nadie la riega.",
      },
      character: "Noah",
      emotion: "worried",
    },
    challenge: {
      en: "What does Noah do?",
      hi: "नोआ क्या करता है?",
      es: "¿Qué hace Noah?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Gets a small cup of water and carefully waters the plant",
          hi: "पानी का एक छोटा कप लेता है और ध्यान से पौधे को पानी देता है",
          es: "Coge un vaso pequeño de agua y riega la planta cuidadosamente",
        },
        consequence: {
          immediate: {
            en: "The next day, the plant's leaves look perkier. The teacher says 'Someone saved our plant!'",
            hi: "अगले दिन, पौधे की पत्तियाँ अधिक जीवंत दिखती हैं। अध्यापक कहती हैं 'किसी ने हमारे पौधे को बचाया!'",
            es: "Al día siguiente, las hojas de la planta se ven más animadas. La maestra dice '¡Alguien salvó nuestra planta!'",
          },
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: {
            en: "Taking care of things around us — even plants — shows responsibility.",
            hi: "अपने आस-पास की चीज़ों की देखभाल करना — यहाँ तक कि पौधों की — जिम्मेदारी दर्शाता है।",
            es: "Cuidar las cosas a nuestro alrededor — incluso las plantas — demuestra responsabilidad.",
          },
        },
        thinkingPattern: "Environmental care",
        helpfulness: 5,
        emoji: "🌿",
      },
      {
        id: 'b',
        action: {
          en: "Thinks 'Someone else will water it' and does nothing",
          hi: "सोचता है 'कोई और इसे पानी देगा' और कुछ नहीं करता",
          es: "Piensa 'Alguien más lo regará' y no hace nada",
        },
        consequence: {
          immediate: {
            en: "The plant gets worse. A few days later it doesn't look healthy at all.",
            hi: "पौधा और खराब हो जाता है। कुछ दिनों बाद यह बिल्कुल स्वस्थ नहीं दिखता।",
            es: "La planta empeora. Unos días después no parece saludable en absoluto.",
          },
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Bystander effect",
        helpfulness: 1,
        emoji: "🥀",
      },
      {
        id: 'c',
        action: {
          en: "Tells the teacher that the plant needs water",
          hi: "अध्यापक को बताता है कि पौधे को पानी चाहिए",
          es: "Le dice a la maestra que la planta necesita agua",
        },
        consequence: {
          immediate: {
            en: "The teacher is grateful and they water it together. 'Good noticing!' she says.",
            hi: "अध्यापक आभारी हैं और वे साथ मिलकर पानी देते हैं। 'अच्छा ध्यान दिया!' वह कहती हैं।",
            es: "La maestra está agradecida y lo riegan juntos. '¡Buen ojo!' dice ella.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Telling someone who can help is also a great way to take care of things!",
            hi: "किसी ऐसे व्यक्ति को बताना जो मदद कर सके, चीज़ों की देखभाल करने का एक शानदार तरीका भी है!",
            es: "¡Decírselo a alguien que pueda ayudar también es una excelente manera de cuidar las cosas!",
          },
        },
        thinkingPattern: "Responsible reporting",
        helpfulness: 4,
        emoji: "📣",
      },
    ],
    reflection: {
      prompt: {
        en: "Why is it good to notice when things or others need care?",
        hi: "यह ध्यान देना क्यों अच्छा है जब चीज़ों या दूसरों को देखभाल की ज़रूरत हो?",
        es: "¿Por qué es bueno notar cuando las cosas o los demás necesitan cuidado?",
      },
      insightToReveal: {
        en: "Noticing and acting on what needs care is how we make the world a little better.",
        hi: "ध्यान देना और जो देखभाल की ज़रूरत है उस पर कार्य करना — इसी तरह हम दुनिया को थोड़ा बेहतर बनाते हैं।",
        es: "Notar y actuar sobre lo que necesita cuidado es cómo hacemos el mundo un poco mejor.",
      },
    },
    skill: "problem-solving",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["responsibility", "caring", "initiative"],
  },

  // ─── GRATITUDE ───────────────────────────────────────────────────────────────
  {
    id: 'easy-gratitude-1',
    scenario: {
      setup: {
        en: "Grandma baked Leo's favourite cookies and brought them to school.",
        hi: "दादी माँ ने लियो के पसंदीदा कुकीज़ बनाए और स्कूल लाईं।",
        es: "La abuela horneó las galletas favoritas de Leo y las trajo a la escuela.",
      },
      character: "Leo",
      emotion: "happy",
      otherCharacters: ["Grandma"],
    },
    challenge: {
      en: "Leo takes the cookies. What does Leo do next?",
      hi: "लियो कुकीज़ लेता है। लियो आगे क्या करता है?",
      es: "Leo toma las galletas. ¿Qué hace Leo a continuación?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Gives Grandma a big hug and says 'Thank you so much!'",
          hi: "दादी माँ को कसकर गले लगाता है और कहता है 'बहुत-बहुत धन्यवाद!'",
          es: "Le da a la abuela un gran abrazo y dice '¡Muchas gracias!'",
        },
        consequence: {
          immediate: {
            en: "Grandma's face lights up with a huge smile. 'That hug was worth more than all the cookies!' she says.",
            hi: "दादी माँ का चेहरा बड़ी मुस्कान से चमक उठता है। 'वह गले लगाना सभी कुकीज़ से ज़्यादा कीमती था!' वह कहती हैं।",
            es: "La cara de la abuela se ilumina con una gran sonrisa. '¡Ese abrazo valió más que todas las galletas!' dice ella.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Saying thank you and showing you care makes others feel wonderful!",
            hi: "धन्यवाद कहना और यह दिखाना कि आप परवाह करते हैं, दूसरों को अद्भुत महसूस कराता है!",
            es: "¡Dar las gracias y mostrar que te importa hace que los demás se sientan maravillosamente!",
          },
        },
        thinkingPattern: "Gratitude + Affection",
        helpfulness: 5,
        emoji: "🤗",
      },
      {
        id: 'b',
        action: {
          en: "Takes the cookies and runs off to play",
          hi: "कुकीज़ लेता है और खेलने के लिए भाग जाता है",
          es: "Toma las galletas y sale corriendo a jugar",
        },
        consequence: {
          immediate: {
            en: "Grandma watches Leo run away. She looks a little sad that he didn't say thank you.",
            hi: "दादी माँ लियो को भागते देखती हैं। वह थोड़ी उदास दिखती हैं कि उसने धन्यवाद नहीं कहा।",
            es: "La abuela ve a Leo correr. Parece un poco triste porque él no dijo gracias.",
          },
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Unintentional ungratefulness",
        helpfulness: 1,
        emoji: "😕",
      },
      {
        id: 'c',
        action: {
          en: "Shares the cookies with friends and tells them 'My grandma made these!'",
          hi: "दोस्तों के साथ कुकीज़ बाँटता है और बताता है 'मेरी दादी माँ ने ये बनाई हैं!'",
          es: "Comparte las galletas con amigos y les dice '¡Las hizo mi abuela!'",
        },
        consequence: {
          immediate: {
            en: "Friends love the cookies. Leo proudly thanks Grandma in front of everyone.",
            hi: "दोस्तों को कुकीज़ पसंद आती हैं। लियो सभी के सामने गर्व से दादी माँ को धन्यवाद देता है।",
            es: "A los amigos les encantan las galletas. Leo le agradece a la abuela con orgullo frente a todos.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Sharing kindness and saying thank you spreads happiness everywhere!",
            hi: "दयालुता बाँटना और धन्यवाद कहना हर जगह खुशी फैलाता है!",
            es: "¡Compartir la bondad y dar las gracias esparce felicidad por todas partes!",
          },
        },
        thinkingPattern: "Gratitude + Generosity",
        helpfulness: 5,
        emoji: "🍪",
      },
    ],
    reflection: {
      prompt: {
        en: "Why does saying 'thank you' matter so much?",
        hi: "'धन्यवाद' कहना इतना ज़रूरी क्यों है?",
        es: "¿Por qué importa tanto decir 'gracias'?",
      },
      insightToReveal: {
        en: "When we show gratitude, we let people know their effort and love mattered to us.",
        hi: "जब हम आभार दिखाते हैं, तो हम लोगों को बताते हैं कि उनकी मेहनत और प्यार हमारे लिए मायने रखते हैं।",
        es: "Cuando mostramos gratitud, dejamos que las personas sepan que su esfuerzo y amor nos importaron.",
      },
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["gratitude", "kindness", "family"],
  },

  // ─── LOSING GRACEFULLY ───────────────────────────────────────────────────────
  {
    id: 'easy-losing-1',
    scenario: {
      setup: {
        en: "Amy and her friend play a board game. Amy's friend wins.",
        hi: "एमी और उसकी सहेली एक बोर्ड गेम खेलती हैं। एमी की सहेली जीत जाती है।",
        es: "Amy y su amiga juegan un juego de mesa. La amiga de Amy gana.",
      },
      character: "Amy",
      emotion: "sad",
      otherCharacters: ["Friend"],
    },
    challenge: {
      en: "Amy feels disappointed. What does Amy do?",
      hi: "एमी निराश महसूस करती है। एमी क्या करती है?",
      es: "Amy se siente decepcionada. ¿Qué hace Amy?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'Good game! You played really well.'",
          hi: "कहती है 'अच्छा खेल! तुमने वास्तव में अच्छा खेला।'",
          es: "Dice '¡Buen juego! Jugaste muy bien.'",
        },
        consequence: {
          immediate: {
            en: "Her friend smiles and says 'Want to play again?' Amy feels proud of herself.",
            hi: "उसकी सहेली मुस्कुराती है और कहती है 'फिर से खेलना चाहती हो?' एमी खुद पर गर्व महसूस करती है।",
            es: "Su amiga sonríe y dice '¿Quieres jugar otra vez?' Amy se siente orgullosa de sí misma.",
          },
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: {
            en: "Being kind when we lose shows real strength of character!",
            hi: "हारने पर दयालु होना सच्ची चरित्र शक्ति दर्शाता है!",
            es: "¡Ser amable cuando perdemos muestra verdadera fortaleza de carácter!",
          },
        },
        thinkingPattern: "Gracious losing",
        helpfulness: 5,
        emoji: "🏅",
      },
      {
        id: 'b',
        action: {
          en: "Says 'That's not fair! I quit!' and pushes the board away",
          hi: "कहती है 'यह उचित नहीं है! मैं छोड़ती हूँ!' और बोर्ड को धकेल देती है",
          es: "Dice '¡Eso no es justo! ¡Me voy!' y empuja el tablero",
        },
        consequence: {
          immediate: {
            en: "Her friend feels hurt. They both stop playing and the fun ends early.",
            hi: "उसकी सहेली आहत महसूस करती है। वे दोनों खेलना बंद कर देती हैं और मज़ा जल्दी खत्म हो जाता है।",
            es: "Su amiga se siente herida. Ambas dejan de jugar y la diversión termina pronto.",
          },
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Reactive frustration",
        helpfulness: 1,
        emoji: "😤",
      },
      {
        id: 'c',
        action: {
          en: "Takes a breath and says 'I'll do better next time!'",
          hi: "सांस लेती है और कहती है 'अगली बार मैं बेहतर करूँगी!'",
          es: "Respira y dice '¡La próxima vez lo haré mejor!'",
        },
        consequence: {
          immediate: {
            en: "Amy decides to practice. The next time they play, she gets further than before.",
            hi: "एमी अभ्यास करने का फैसला करती है। अगली बार जब वे खेलती हैं, तो वह पहले से आगे जाती है।",
            es: "Amy decide practicar. La próxima vez que juegan, llega más lejos que antes.",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "Every time we lose, we get a chance to learn and grow!",
            hi: "हर बार जब हम हारते हैं, हमें सीखने और बढ़ने का मौका मिलता है!",
            es: "¡Cada vez que perdemos, obtenemos la oportunidad de aprender y crecer!",
          },
        },
        thinkingPattern: "Growth after setback",
        helpfulness: 5,
        emoji: "💪",
      },
    ],
    reflection: {
      prompt: {
        en: "How can you be a good sport even when you feel sad about losing?",
        hi: "जब आप हारने के बारे में दुखी महसूस करें तो भी आप अच्छे खिलाड़ी कैसे हो सकते हैं?",
        es: "¿Cómo puedes ser un buen deportista incluso cuando te sientes triste por perder?",
      },
      insightToReveal: {
        en: "Losing helps us learn — and choosing to be kind when we lose is a real win.",
        hi: "हारना हमें सिखाता है — और हारने पर दयालु होना चुनना एक असली जीत है।",
        es: "Perder nos ayuda a aprender — y elegir ser amable cuando perdemos es una victoria real.",
      },
    },
    skill: "emotion",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["losing", "sportsmanship", "resilience"],
  },

  // ─── MANAGING ANGER ──────────────────────────────────────────────────────────
  {
    id: 'easy-anger-1',
    scenario: {
      setup: {
        en: "Oscar's little sister scribbles on his drawing without asking.",
        hi: "ऑस्कर की छोटी बहन बिना पूछे उसकी ड्राइंग पर낙कर देती है।",
        es: "La hermanita de Oscar garabatea su dibujo sin pedir permiso.",
      },
      character: "Oscar",
      emotion: "angry",
      otherCharacters: ["Little sister"],
    },
    challenge: {
      en: "Oscar feels very angry. What does Oscar do?",
      hi: "ऑस्कर बहुत गुस्से में है। ऑस्कर क्या करता है?",
      es: "Oscar se siente muy enojado. ¿Qué hace Oscar?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Walks away, counts to 5, then calmly says 'Please don't touch my things.'",
          hi: "चला जाता है, 5 तक गिनता है, फिर शांति से कहता है 'कृपया मेरी चीज़ें मत छुओ।'",
          es: "Se aleja, cuenta hasta 5, luego dice con calma 'Por favor no toques mis cosas.'",
        },
        consequence: {
          immediate: {
            en: "His sister nods and says sorry. Oscar feels calm and proud he didn't shout.",
            hi: "उसकी बहन सिर नोड करती है और माफ़ी माँगती है। ऑस्कर शांत महसूस करता है और गर्व है कि उसने चिल्लाया नहीं।",
            es: "Su hermana asiente y pide perdón. Oscar se siente tranquilo y orgulloso de no haber gritado.",
          },
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: {
            en: "Pausing before reacting helps us say what we mean without hurting others.",
            hi: "प्रतिक्रिया से पहले रुकना हमें बिना दूसरों को चोट पहुँचाए जो हम सोचते हैं वह कहने में मदद करता है।",
            es: "Pausar antes de reaccionar nos ayuda a decir lo que queremos decir sin herir a los demás.",
          },
        },
        thinkingPattern: "Anger management + Assertiveness",
        helpfulness: 5,
        emoji: "🧘",
      },
      {
        id: 'b',
        action: {
          en: "Shouts and grabs the crayons away",
          hi: "चिल्लाता है और क्रेयॉन छीन लेता है",
          es: "Grita y le arrebata los crayones",
        },
        consequence: {
          immediate: {
            en: "His sister cries. Mum comes in and Oscar gets in trouble too.",
            hi: "उसकी बहन रोने लगती है। माँ अंदर आती हैं और ऑस्कर को भी परेशानी होती है।",
            es: "Su hermana llora. Mamá entra y Oscar también se mete en problemas.",
          },
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Reactive aggression",
        helpfulness: 1,
        emoji: "😡",
      },
      {
        id: 'c',
        action: {
          en: "Takes deep breaths and tells Mum what happened",
          hi: "गहरी सांसें लेता है और माँ को बताता है क्या हुआ",
          es: "Respira profundo y le cuenta a mamá lo que pasó",
        },
        consequence: {
          immediate: {
            en: "Mum helps sort things out. Oscar feels better for staying calm.",
            hi: "माँ चीज़ें सुलझाने में मदद करती हैं। ऑस्कर शांत रहने से बेहतर महसूस करता है।",
            es: "Mamá ayuda a resolver las cosas. Oscar se siente mejor por haberse mantenido tranquilo.",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "It's okay to ask a grown-up for help when feelings are very big.",
            hi: "जब भावनाएं बहुत बड़ी हों तो किसी बड़े से मदद माँगना ठीक है।",
            es: "Está bien pedir ayuda a un adulto cuando los sentimientos son muy grandes.",
          },
        },
        thinkingPattern: "Calm help-seeking",
        helpfulness: 4,
        emoji: "🧡",
      },
    ],
    reflection: {
      prompt: {
        en: "What can you do when you feel very angry to calm down?",
        hi: "जब आप बहुत गुस्से में हों तो शांत होने के लिए आप क्या कर सकते हैं?",
        es: "¿Qué puedes hacer cuando te sientes muy enojado para calmarte?",
      },
      insightToReveal: {
        en: "Feeling angry is normal — but we get to choose what we do with that feeling.",
        hi: "गुस्सा महसूस करना सामान्य है — लेकिन हम यह चुन सकते हैं कि हम उस भावना के साथ क्या करते हैं।",
        es: "Sentirse enojado es normal — pero podemos elegir qué hacer con ese sentimiento.",
      },
    },
    skill: "emotion",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["anger", "self-regulation", "emotions"],
  },

  // ─── TEAMWORK ────────────────────────────────────────────────────────────────
  {
    id: 'easy-teamwork-1',
    scenario: {
      setup: {
        en: "Zoe and Max need to tidy the classroom before lunch. There's a lot to put away.",
        hi: "ज़ो और मैक्स को दोपहर के खाने से पहले कक्षा साफ़ करनी है। रखने के लिए बहुत कुछ है।",
        es: "Zoe y Max necesitan ordenar el aula antes del almuerzo. Hay mucho que guardar.",
      },
      character: "Zoe",
      emotion: "nervous",
      otherCharacters: ["Max"],
    },
    challenge: {
      en: "There's so much to do! What does Zoe do?",
      hi: "करने के लिए बहुत कुछ है! ज़ो क्या करती है?",
      es: "¡Hay mucho que hacer! ¿Qué hace Zoe?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'Let's split the work — you do books, I'll do toys!'",
          hi: "कहती है 'काम बाँट लेते हैं — तुम किताबें करो, मैं खिलौने करूँगी!'",
          es: "Dice '¡Dividamos el trabajo — tú haz los libros, yo haré los juguetes!'",
        },
        consequence: {
          immediate: {
            en: "They finish in no time! The teacher is impressed. 'What great teamwork!' she says.",
            hi: "वे झट से खत्म कर लेते हैं! अध्यापक प्रभावित हैं। 'क्या शानदार टीमवर्क है!' वह कहती हैं।",
            es: "¡Terminan en un momento! La maestra está impresionada. '¡Qué gran trabajo en equipo!' dice.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Sharing a job makes it smaller and more fun for everyone!",
            hi: "काम साझा करने से यह सबके लिए छोटा और अधिक मज़ेदार हो जाता है!",
            es: "¡Compartir un trabajo lo hace más pequeño y más divertido para todos!",
          },
        },
        thinkingPattern: "Collaborative planning",
        helpfulness: 5,
        emoji: "🤝",
      },
      {
        id: 'b',
        action: {
          en: "Sits down and waits for Max to do it all",
          hi: "बैठ जाती है और मैक्स के सब कुछ करने का इंतज़ार करती है",
          es: "Se sienta y espera a que Max lo haga todo",
        },
        consequence: {
          immediate: {
            en: "Max works alone and is tired. The classroom is barely tidy in time. Max feels it's unfair.",
            hi: "मैक्स अकेले काम करता है और थका हुआ है। कक्षा मुश्किल से समय पर साफ़ होती है। मैक्स को लगता है यह उचित नहीं है।",
            es: "Max trabaja solo y está cansado. El aula apenas se ordena a tiempo. Max siente que es injusto.",
          },
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Passive avoidance",
        helpfulness: 1,
        emoji: "🪑",
      },
      {
        id: 'c',
        action: {
          en: "Calls two more friends to come help them finish faster",
          hi: "दो और दोस्तों को मदद के लिए बुलाती है ताकि वे जल्दी खत्म कर सकें",
          es: "Llama a dos amigos más para que vengan a ayudarles a terminar más rápido",
        },
        consequence: {
          immediate: {
            en: "Four hands make quick work! Everyone gets to lunch on time and feels good.",
            hi: "चार हाथ मिलकर जल्दी काम खत्म करते हैं! सब समय पर दोपहर के खाने पर पहुँचते हैं और अच्छा महसूस करते हैं।",
            es: "¡Cuatro manos hacen un trabajo rápido! Todos llegan al almuerzo a tiempo y se sienten bien.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "More helpers means less work for everyone — teamwork is smart!",
            hi: "अधिक सहायक होने से सबके लिए कम काम होता है — टीमवर्क स्मार्ट है!",
            es: "¡Más ayudantes significa menos trabajo para todos — el trabajo en equipo es inteligente!",
          },
        },
        thinkingPattern: "Initiative + Community",
        helpfulness: 5,
        emoji: "👷",
      },
    ],
    reflection: {
      prompt: {
        en: "What happens when we work together instead of alone?",
        hi: "जब हम अकेले की बजाय साथ मिलकर काम करते हैं तो क्या होता है?",
        es: "¿Qué pasa cuando trabajamos juntos en lugar de solos?",
      },
      insightToReveal: {
        en: "Teamwork splits the effort and doubles the fun — together we can do so much more!",
        hi: "टीमवर्क मेहनत को बाँट देता है और मज़े को दोगुना कर देता है — साथ मिलकर हम बहुत कुछ कर सकते हैं!",
        es: "¡El trabajo en equipo divide el esfuerzo y duplica la diversión — juntos podemos hacer mucho más!",
      },
    },
    skill: "problem-solving",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["teamwork", "cooperation", "helping"],
  },

  // ─── FOLLOWING RULES ─────────────────────────────────────────────────────────
  {
    id: 'easy-rules-1',
    scenario: {
      setup: {
        en: "At the swimming pool, a sign says 'No Running'. Liam really wants to run to the slide.",
        hi: "स्विमिंग पूल पर एक साइन लगा है 'दौड़ना मना है'। लियाम वास्तव में स्लाइड की तरफ दौड़ना चाहता है।",
        es: "En la piscina, un cartel dice 'No correr'. Liam realmente quiere correr hacia el tobogán.",
      },
      character: "Liam",
      emotion: "happy",
    },
    challenge: {
      en: "Liam sees the sign. What does Liam do?",
      hi: "लियाम साइन देखता है। लियाम क्या करता है?",
      es: "Liam ve el cartel. ¿Qué hace Liam?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Walks quickly and carefully to the slide",
          hi: "स्लाइड की तरफ तेज़ी से और सावधानी से चलता है",
          es: "Camina rápido y con cuidado hacia el tobogán",
        },
        consequence: {
          immediate: {
            en: "Liam arrives safely and gets to enjoy the slide. No one gets hurt.",
            hi: "लियाम सुरक्षित रूप से पहुँचता है और स्लाइड का आनंद लेता है। कोई चोट नहीं लगती।",
            es: "Liam llega de forma segura y puede disfrutar del tobogán. Nadie sale lastimado.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Rules at swimming pools keep everyone safe so we can all have fun!",
            hi: "स्विमिंग पूल पर नियम सभी को सुरक्षित रखते हैं ताकि हम सब मज़ा कर सकें!",
            es: "¡Las reglas en las piscinas mantienen a todos seguros para que todos podamos divertirnos!",
          },
        },
        thinkingPattern: "Rule-following + Safety awareness",
        helpfulness: 5,
        emoji: "🏊",
      },
      {
        id: 'b',
        action: {
          en: "Runs anyway because he's excited",
          hi: "फिर भी दौड़ता है क्योंकि वह उत्साहित है",
          es: "Corre de todas formas porque está emocionado",
        },
        consequence: {
          immediate: {
            en: "Liam slips on the wet floor and falls. His knee is a little hurt.",
            hi: "लियाम गीले फर्श पर फिसल जाता है और गिर जाता है। उसके घुटने में थोड़ी चोट लगती है।",
            es: "Liam resbala en el suelo mojado y se cae. Se lastima un poco la rodilla.",
          },
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Impulsivity ignoring safety",
        helpfulness: 1,
        emoji: "🤕",
      },
      {
        id: 'c',
        action: {
          en: "Walks AND reminds his friend to walk too",
          hi: "चलता है और अपने दोस्त को भी चलने की याद दिलाता है",
          es: "Camina Y también le recuerda a su amigo que camine",
        },
        consequence: {
          immediate: {
            en: "Both friends arrive safely. Liam feels like a good rule-keeper and helper.",
            hi: "दोनों दोस्त सुरक्षित पहुँचते हैं। लियाम खुद को एक अच्छा नियम-पालनकर्ता और सहायक महसूस करता है।",
            es: "Ambos amigos llegan a salvo. Liam se siente como un buen cumplidor de reglas y ayudante.",
          },
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: {
            en: "Helping others follow rules keeps everyone safe — that's real leadership!",
            hi: "दूसरों को नियम पालन करने में मदद करना सभी को सुरक्षित रखता है — यही असली नेतृत्व है!",
            es: "¡Ayudar a los demás a seguir las reglas mantiene a todos seguros — eso es verdadero liderazgo!",
          },
        },
        thinkingPattern: "Safety leadership",
        helpfulness: 5,
        emoji: "⭐",
      },
    ],
    reflection: {
      prompt: {
        en: "Why do some places have rules like 'No Running'?",
        hi: "कुछ जगहों पर 'दौड़ना मना है' जैसे नियम क्यों होते हैं?",
        es: "¿Por qué algunos lugares tienen reglas como 'No correr'?",
      },
      insightToReveal: {
        en: "Rules are not to stop our fun — they keep us and everyone around us safe.",
        hi: "नियम हमारे मज़े को रोकने के लिए नहीं हैं — वे हमें और हमारे आस-पास सभी को सुरक्षित रखते हैं।",
        es: "Las reglas no son para frenar nuestra diversión — nos mantienen a nosotros y a todos a nuestro alrededor seguros.",
      },
    },
    skill: "problem-solving",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["rules", "safety", "responsibility"],
  },

  // ─── HANDLING JEALOUSY ───────────────────────────────────────────────────────
  {
    id: 'easy-jealous-1',
    scenario: {
      setup: {
        en: "Mia's friend gets a beautiful new backpack. Mia wishes she had one too.",
        hi: "मिया की सहेली को एक सुंदर नया बैकपैक मिलता है। मिया चाहती है कि उसके पास भी एक होता।",
        es: "La amiga de Mia recibe una mochila nueva y hermosa. Mia desea tener una también.",
      },
      character: "Mia",
      emotion: "sad",
      otherCharacters: ["Friend"],
    },
    challenge: {
      en: "Mia feels a funny feeling inside. What does Mia do?",
      hi: "मिया अंदर से एक अजीब भावना महसूस करती है। मिया क्या करती है?",
      es: "Mia siente una sensación extraña por dentro. ¿Qué hace Mia?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'Your backpack is so pretty! I love the colour.'",
          hi: "कहती है 'तुम्हारा बैकपैक बहुत सुंदर है! मुझे रंग पसंद है।'",
          es: "Dice '¡Tu mochila es muy bonita! Me encanta el color.'",
        },
        consequence: {
          immediate: {
            en: "Her friend beams and says 'Thank you!' They walk to school happily together.",
            hi: "उसकी सहेली खुशी से मुस्कुराती है और कहती है 'धन्यवाद!' वे खुशी से साथ स्कूल जाती हैं।",
            es: "Su amiga sonríe radiante y dice '¡Gracias!' Caminan juntas felizmente a la escuela.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Celebrating what others have brings us closer to them — and feels good too!",
            hi: "दूसरों के पास जो है उसे खुशी मनाने से हम उनके करीब आते हैं — और अच्छा भी लगता है!",
            es: "¡Celebrar lo que otros tienen nos acerca a ellos — y también nos hace sentir bien!",
          },
        },
        thinkingPattern: "Genuine appreciation",
        helpfulness: 5,
        emoji: "💜",
      },
      {
        id: 'b',
        action: {
          en: "Says 'I don't like your backpack anyway' to make herself feel better",
          hi: "कहती है 'मुझे वैसे भी तुम्हारा बैकपैक पसंद नहीं' खुद को बेहतर महसूस कराने के लिए",
          es: "Dice 'De todas formas no me gusta tu mochila' para sentirse mejor",
        },
        consequence: {
          immediate: {
            en: "Her friend feels hurt and confused. Mia doesn't feel better — she actually feels worse.",
            hi: "उसकी सहेली आहत और भ्रमित महसूस करती है। मिया बेहतर महसूस नहीं करती — असल में वह और बुरा महसूस करती है।",
            es: "Su amiga se siente herida y confundida. Mia no se siente mejor — en realidad se siente peor.",
          },
          characterReaction: "guilty",
          situationChange: "worsens",
        },
        thinkingPattern: "Jealousy-driven unkindness",
        helpfulness: 1,
        emoji: "😒",
      },
      {
        id: 'c',
        action: {
          en: "Tells herself 'I feel a little jealous — that's okay. I can be happy for my friend.'",
          hi: "खुद से कहती है 'मुझे थोड़ी जलन हो रही है — यह ठीक है। मैं अपनी सहेली के लिए खुश हो सकती हूँ।'",
          es: "Se dice a sí misma 'Me siento un poco celosa — está bien. Puedo alegrarme por mi amiga.'",
        },
        consequence: {
          immediate: {
            en: "Mia notices her feeling and chooses to be kind. She feels good about herself.",
            hi: "मिया अपनी भावना देखती है और दयालु होने का चुनाव करती है। वह खुद के बारे में अच्छा महसूस करती है।",
            es: "Mia nota su sentimiento y elige ser amable. Se siente bien consigo misma.",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "Noticing jealousy and choosing kindness anyway is a big inside win!",
            hi: "जलन को पहचानना और फिर भी दयालु होना चुनना एक बड़ी अंदरूनी जीत है!",
            es: "¡Notar los celos y elegir ser amable de todos modos es una gran victoria interior!",
          },
        },
        thinkingPattern: "Emotional self-awareness",
        helpfulness: 5,
        emoji: "🌟",
      },
    ],
    reflection: {
      prompt: {
        en: "Has there been a time you felt jealous? What can you do with that feeling?",
        hi: "क्या कभी ऐसा समय था जब आपको जलन हुई? उस भावना के साथ आप क्या कर सकते हैं?",
        es: "¿Ha habido un momento en que te hayas sentido celoso/a? ¿Qué puedes hacer con ese sentimiento?",
      },
      insightToReveal: {
        en: "Jealousy is a feeling everyone gets — noticing it and being kind anyway shows real heart.",
        hi: "जलन एक ऐसी भावना है जो सभी को होती है — इसे पहचानना और फिर भी दयालु होना असली दिल दिखाता है।",
        es: "Los celos son un sentimiento que todos tienen — notarlos y ser amable de todos modos demuestra verdadero corazón.",
      },
    },
    skill: "emotion",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["jealousy", "emotions", "kindness"],
  },

  // ─── MAKING NEW FRIENDS ──────────────────────────────────────────────────────
  {
    id: 'easy-new-friend-1',
    scenario: {
      setup: {
        en: "It's the first day at a new school. Ava doesn't know anyone.",
        hi: "नए स्कूल का पहला दिन है। अवा किसी को नहीं जानती।",
        es: "Es el primer día en una escuela nueva. Ava no conoce a nadie.",
      },
      character: "Ava",
      emotion: "nervous",
    },
    challenge: {
      en: "Ava feels alone and unsure. What does Ava do?",
      hi: "अवा अकेली और अनिश्चित महसूस करती है। अवा क्या करती है?",
      es: "Ava se siente sola e insegura. ¿Qué hace Ava?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Walks up to a group and says 'Hi! Can I join you?'",
          hi: "एक समूह के पास जाती है और कहती है 'नमस्ते! क्या मैं आपके साथ शामिल हो सकती हूँ?'",
          es: "Se acerca a un grupo y dice '¡Hola! ¿Puedo unirme a ustedes?'",
        },
        consequence: {
          immediate: {
            en: "The children say 'Yes, of course!' Ava makes two new friends before lunch.",
            hi: "बच्चे कहते हैं 'हाँ, बिल्कुल!' अवा दोपहर के खाने से पहले दो नए दोस्त बनाती है।",
            es: "Los niños dicen '¡Sí, claro!' Ava hace dos nuevos amigos antes del almuerzo.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "A single hello can be the start of a great friendship!",
            hi: "एक सरल 'नमस्ते' एक शानदार दोस्ती की शुरुआत हो सकती है!",
            es: "¡Un simple hola puede ser el comienzo de una gran amistad!",
          },
        },
        thinkingPattern: "Brave social initiative",
        helpfulness: 5,
        emoji: "👋",
      },
      {
        id: 'b',
        action: {
          en: "Sits by herself all day hoping someone comes to her",
          hi: "पूरे दिन अकेले बैठती है और उम्मीद करती है कि कोई उसके पास आए",
          es: "Se sienta sola todo el día esperando que alguien se acerque a ella",
        },
        consequence: {
          immediate: {
            en: "The day passes and Ava hasn't made any friends. She feels very lonely.",
            hi: "दिन बीत जाता है और अवा ने कोई दोस्त नहीं बनाया। वह बहुत अकेली महसूस करती है।",
            es: "El día pasa y Ava no ha hecho ningún amigo. Se siente muy sola.",
          },
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Passive waiting",
        helpfulness: 1,
        emoji: "😔",
      },
      {
        id: 'c',
        action: {
          en: "Smiles at a girl sitting alone and asks 'Is this seat free?'",
          hi: "अकेले बैठी एक लड़की को मुस्कुराती है और पूछती है 'क्या यह सीट खाली है?'",
          es: "Le sonríe a una niña sentada sola y pregunta '¿Está libre este asiento?'",
        },
        consequence: {
          immediate: {
            en: "The girl smiles back. They both feel less alone. By the end of the day they're good friends!",
            hi: "लड़की वापस मुस्कुराती है। दोनों कम अकेली महसूस करती हैं। दिन के अंत तक वे अच्छी दोस्त बन जाती हैं!",
            es: "La niña le devuelve la sonrisa. Ambas se sienten menos solas. ¡Al final del día son buenas amigas!",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Finding others who feel the same way can lead to the best friendships!",
            hi: "वैसे लोगों को ढूंढना जो वैसा ही महसूस करते हैं, सबसे अच्छी दोस्ती तक पहुँचा सकता है!",
            es: "¡Encontrar a otros que se sientan igual puede llevar a las mejores amistades!",
          },
        },
        thinkingPattern: "Empathetic connection",
        helpfulness: 5,
        emoji: "😊",
      },
    ],
    reflection: {
      prompt: {
        en: "What is the hardest part of making a new friend? What makes it easier?",
        hi: "नया दोस्त बनाने में सबसे कठिन हिस्सा क्या है? क्या इसे आसान बनाता है?",
        es: "¿Cuál es la parte más difícil de hacer un nuevo amigo? ¿Qué lo hace más fácil?",
      },
      insightToReveal: {
        en: "Being the first to say hello is brave — and most people are just waiting for someone to start!",
        hi: "पहले 'नमस्ते' कहना बहादुरी है — और अधिकांश लोग बस किसी के शुरू करने का इंतज़ार कर रहे होते हैं!",
        es: "¡Ser el primero en decir hola es valiente — y la mayoría de la gente solo está esperando que alguien empiece!",
      },
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["friendship", "courage", "inclusion"],
  },

  // ─── FORGIVENESS ─────────────────────────────────────────────────────────────
  {
    id: 'easy-forgive-1',
    scenario: {
      setup: {
        en: "Kai's best friend forgot to invite him to his birthday party by mistake.",
        hi: "काई के सबसे अच्छे दोस्त ने गलती से उसे अपनी जन्मदिन की पार्टी में आमंत्रित करना भूल गया।",
        es: "El mejor amigo de Kai olvidó invitarlo a su fiesta de cumpleaños por error.",
      },
      character: "Kai",
      emotion: "sad",
      otherCharacters: ["Best friend"],
    },
    challenge: {
      en: "Kai feels left out and hurt. His friend says sorry. What does Kai do?",
      hi: "काई बाहर छोड़ा हुआ और आहत महसूस करता है। उसका दोस्त माफी माँगता है। काई क्या करता है?",
      es: "Kai se siente excluido y herido. Su amigo le pide perdón. ¿Qué hace Kai?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'It hurt my feelings, but I believe you. It's okay.'",
          hi: "कहता है 'इससे मेरी भावनाएं आहत हुईं, लेकिन मैं तुम पर भरोसा करता हूँ। कोई बात नहीं।'",
          es: "Dice 'Me lastimó, pero te creo. Está bien.'",
        },
        consequence: {
          immediate: {
            en: "His friend feels relieved. They plan to do something special together to make up for it.",
            hi: "उसके दोस्त को राहत मिलती है। वे इसकी भरपाई के लिए साथ मिलकर कुछ खास करने की योजना बनाते हैं।",
            es: "Su amigo se siente aliviado. Planean hacer algo especial juntos para compensarlo.",
          },
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: {
            en: "Forgiving mistakes helps friendships grow even stronger!",
            hi: "गलतियों को माफ करना दोस्ती को और भी मजबूत बनाने में मदद करता है!",
            es: "¡Perdonar los errores ayuda a que las amistades crezcan aún más fuertes!",
          },
        },
        thinkingPattern: "Forgiveness + Honest expression",
        helpfulness: 5,
        emoji: "💛",
      },
      {
        id: 'b',
        action: {
          en: "Says 'I don't want to be your friend anymore!'",
          hi: "कहता है 'मैं अब तुम्हारा दोस्त नहीं रहना चाहता!'",
          es: "Dice '¡Ya no quiero ser tu amigo!'",
        },
        consequence: {
          immediate: {
            en: "His friend feels terrible. Both of them are sad. A good friendship breaks over a mistake.",
            hi: "उसके दोस्त को बहुत बुरा लगता है। दोनों उदास हैं। एक अच्छी दोस्ती एक गलती से टूट जाती है।",
            es: "Su amigo se siente fatal. Ambos están tristes. Una buena amistad se rompe por un error.",
          },
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Unforgiving reaction",
        helpfulness: 1,
        emoji: "💔",
      },
      {
        id: 'c',
        action: {
          en: "Takes some time to feel better, then tells his friend 'I forgive you.'",
          hi: "कुछ समय लेता है बेहतर महसूस करने के लिए, फिर अपने दोस्त से कहता है 'मैं तुम्हें माफ करता हूँ।'",
          es: "Se toma un tiempo para sentirse mejor, luego le dice a su amigo 'Te perdono.'",
        },
        consequence: {
          immediate: {
            en: "Kai feels lighter once he forgives. They make a plan to celebrate together soon.",
            hi: "काई माफ करने के बाद हल्का महसूस करता है। वे जल्द ही साथ जश्न मनाने की योजना बनाते हैं।",
            es: "Kai se siente más ligero una vez que perdona. Hacen un plan para celebrar juntos pronto.",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "Forgiveness is a gift we give ourselves — it lifts the heavy feeling away.",
            hi: "माफी एक उपहार है जो हम खुद को देते हैं — यह भारी भावना को दूर कर देती है।",
            es: "El perdón es un regalo que nos damos a nosotros mismos — levanta el sentimiento pesado.",
          },
        },
        thinkingPattern: "Reflective forgiveness",
        helpfulness: 5,
        emoji: "🕊️",
      },
    ],
    reflection: {
      prompt: {
        en: "Is it hard to forgive someone who hurt your feelings? Why does it help?",
        hi: "क्या किसी ऐसे व्यक्ति को माफ करना कठिन है जिसने आपकी भावनाएं आहत की हों? यह क्यों मदद करता है?",
        es: "¿Es difícil perdonar a alguien que lastimó tus sentimientos? ¿Por qué ayuda?",
      },
      insightToReveal: {
        en: "Forgiving doesn't mean the hurt didn't matter — it means we choose friendship over staying angry.",
        hi: "माफ करने का मतलब यह नहीं है कि चोट मायने नहीं रखती — इसका मतलब है कि हम गुस्से से ज़्यादा दोस्ती चुनते हैं।",
        es: "Perdonar no significa que el daño no importó — significa que elegimos la amistad sobre el enojo.",
      },
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["forgiveness", "friendship", "emotions"],
  },

  // ─── HANDLING DISAPPOINTMENT ─────────────────────────────────────────────────
  {
    id: 'easy-disappointment-1',
    scenario: {
      setup: {
        en: "It's raining outside. Priya's family had planned a picnic today.",
        hi: "बाहर बारिश हो रही है। प्रिया के परिवार ने आज पिकनिक की योजना बनाई थी।",
        es: "Está lloviendo afuera. La familia de Priya había planeado un picnic hoy.",
      },
      character: "Priya",
      emotion: "sad",
      otherCharacters: ["Family"],
    },
    challenge: {
      en: "Priya is very disappointed. What does Priya do?",
      hi: "प्रिया बहुत निराश है। प्रिया क्या करती है?",
      es: "Priya está muy decepcionada. ¿Qué hace Priya?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'Let's have an indoor picnic on the floor with a blanket!'",
          hi: "कहती है 'चलो एक कंबल के साथ फर्श पर घर के अंदर पिकनिक करते हैं!'",
          es: "Dice '¡Hagamos un picnic interior en el suelo con una manta!'",
        },
        consequence: {
          immediate: {
            en: "The whole family loves the idea! They have hot chocolate and sandwiches on the floor — it's even more fun.",
            hi: "पूरे परिवार को यह विचार पसंद आता है! वे फर्श पर हॉट चॉकलेट और सैंडविच खाते हैं — यह और भी मज़ेदार है।",
            es: "¡A toda la familia le encanta la idea! Toman chocolate caliente y sándwiches en el suelo — es aún más divertido.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "When plans change, we can make something just as good — or even better!",
            hi: "जब योजनाएं बदल जाएं, तो हम कुछ उतना ही अच्छा — या और भी बेहतर बना सकते हैं!",
            es: "¡Cuando los planes cambian, podemos hacer algo igual de bueno — o incluso mejor!",
          },
        },
        thinkingPattern: "Creative adaptation",
        helpfulness: 5,
        emoji: "🎉",
      },
      {
        id: 'b',
        action: {
          en: "Cries and won't stop saying 'This is the worst day ever!'",
          hi: "रोती है और कहती रहती है 'यह अब तक का सबसे बुरा दिन है!'",
          es: "Llora y no para de decir '¡Este es el peor día de todos!'",
        },
        consequence: {
          immediate: {
            en: "The family feels sad too. The whole day feels gloomy for everyone.",
            hi: "परिवार भी उदास महसूस करता है। पूरा दिन सभी के लिए उदास लगता है।",
            es: "La familia también se siente triste. Todo el día se siente sombrío para todos.",
          },
          characterReaction: "frustrated",
          situationChange: "stays-same",
        },
        thinkingPattern: "Spiralling disappointment",
        helpfulness: 1,
        emoji: "⛈️",
      },
      {
        id: 'c',
        action: {
          en: "Says 'I'm sad, but let's think of something fun to do inside.'",
          hi: "कहती है 'मुझे दुख है, लेकिन चलो घर के अंदर करने के लिए कुछ मज़ेदार सोचते हैं।'",
          es: "Dice 'Estoy triste, pero pensemos en algo divertido para hacer adentro.'",
        },
        consequence: {
          immediate: {
            en: "The family plays board games and watches a movie together. Priya feels better.",
            hi: "परिवार बोर्ड गेम खेलता है और साथ में एक फिल्म देखता है। प्रिया बेहतर महसूस करती है।",
            es: "La familia juega juegos de mesa y ve una película juntos. Priya se siente mejor.",
          },
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: {
            en: "We can feel disappointed AND still choose to make the best of the situation.",
            hi: "हम निराश हो सकते हैं और फिर भी स्थिति से सबसे अच्छा बनाने का चुनाव कर सकते हैं।",
            es: "Podemos sentirnos decepcionados Y aún así elegir sacar lo mejor de la situación.",
          },
        },
        thinkingPattern: "Resilient reframing",
        helpfulness: 5,
        emoji: "🌈",
      },
    ],
    reflection: {
      prompt: {
        en: "When something you were looking forward to doesn't happen, what helps you feel better?",
        hi: "जब कुछ जिसका आप इंतज़ार कर रहे थे, वह नहीं होता, तो क्या आपको बेहतर महसूस कराता है?",
        es: "Cuando algo que esperabas no sucede, ¿qué te ayuda a sentirte mejor?",
      },
      insightToReveal: {
        en: "Disappointment is real — and so is our ability to find something good even when plans change.",
        hi: "निराशा वास्तविक है — और इसलिए हमारी क्षमता भी है कि जब योजनाएं बदल जाएं तब भी कुछ अच्छा खोजें।",
        es: "La decepción es real — y también lo es nuestra capacidad de encontrar algo bueno incluso cuando los planes cambian.",
      },
    },
    skill: "emotion",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["disappointment", "resilience", "adaptability"],
  },

  // ─── INCLUDING OTHERS ────────────────────────────────────────────────────────
  {
    id: 'easy-inclusion-1',
    scenario: {
      setup: {
        en: "A new boy named Arjun uses a wheelchair. He wants to join in the playground game.",
        hi: "अर्जुन नाम का एक नया लड़का व्हीलचेयर का उपयोग करता है। वह खेल के मैदान के खेल में शामिल होना चाहता है।",
        es: "Un nuevo niño llamado Arjun usa una silla de ruedas. Quiere unirse al juego en el patio.",
      },
      character: "Dana",
      emotion: "calm",
      otherCharacters: ["Arjun"],
    },
    challenge: {
      en: "Some kids aren't sure if Arjun can play. What does Dana do?",
      hi: "कुछ बच्चे निश्चित नहीं हैं कि अर्जुन खेल सकता है या नहीं। डाना क्या करती है?",
      es: "Algunos niños no están seguros si Arjun puede jugar. ¿Qué hace Dana?",
    },
    choices: [
      {
        id: 'a',
        action: {
          en: "Says 'Hey Arjun! We're playing a game — do you want to join us?'",
          hi: "कहती है 'अरे अर्जुन! हम एक खेल खेल रहे हैं — क्या तुम हमारे साथ शामिल होना चाहते हो?'",
          es: "Dice '¡Oye Arjun! Estamos jugando un juego — ¿quieres unirte a nosotros?'",
        },
        consequence: {
          immediate: {
            en: "Arjun smiles the biggest smile. He joins in and the game becomes even more fun.",
            hi: "अर्जुन सबसे बड़ी मुस्कान से मुस्कुराता है। वह शामिल होता है और खेल और भी मज़ेदार हो जाता है।",
            es: "Arjun sonríe la sonrisa más grande. Se une y el juego se vuelve aún más divertido.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Everyone deserves to feel included — asking is all it takes!",
            hi: "हर किसी को शामिल महसूस करने का अधिकार है — बस पूछना ही काफी है!",
            es: "¡Todos merecen sentirse incluidos — con solo preguntar es suficiente!",
          },
        },
        thinkingPattern: "Inclusive welcome",
        helpfulness: 5,
        emoji: "🌍",
      },
      {
        id: 'b',
        action: {
          en: "Says nothing because she's not sure what to say",
          hi: "कुछ नहीं कहती क्योंकि वह निश्चित नहीं है क्या कहे",
          es: "No dice nada porque no está segura de qué decir",
        },
        consequence: {
          immediate: {
            en: "Arjun waits alone on the side. He looks sad watching the others play.",
            hi: "अर्जुन किनारे पर अकेला इंतज़ार करता है। वह दूसरों को खेलते देखकर उदास दिखता है।",
            es: "Arjun espera solo al lado. Parece triste viendo a los demás jugar.",
          },
          characterReaction: "sad",
          situationChange: "stays-same",
        },
        thinkingPattern: "Hesitant inaction",
        helpfulness: 2,
        emoji: "😶",
      },
      {
        id: 'c',
        action: {
          en: "Asks Arjun 'What do you like to play?' and changes the game so everyone can join",
          hi: "अर्जुन से पूछती है 'तुम्हें क्या खेलना पसंद है?' और खेल बदलती है ताकि सब शामिल हो सकें",
          es: "Le pregunta a Arjun '¿Qué te gusta jugar?' y cambia el juego para que todos puedan participar",
        },
        consequence: {
          immediate: {
            en: "The whole group plays Arjun's game idea. Everyone has a brilliant time.",
            hi: "पूरा समूह अर्जुन के खेल के विचार से खेलता है। सबका शानदार समय होता है।",
            es: "Todo el grupo juega la idea de juego de Arjun. Todos pasan un momento brillante.",
          },
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: {
            en: "Adapting to include others makes games and friendships richer for everyone!",
            hi: "दूसरों को शामिल करने के लिए अनुकूलन करना खेलों और दोस्ती को सबके लिए समृद्ध बनाता है!",
            es: "¡Adaptarse para incluir a otros hace que los juegos y las amistades sean más ricos para todos!",
          },
        },
        thinkingPattern: "Adaptive inclusion",
        helpfulness: 5,
        emoji: "♿",
      },
    ],
    reflection: {
      prompt: {
        en: "How do you think Arjun felt when Dana invited him to play?",
        hi: "आपको क्या लगता है जब डाना ने अर्जुन को खेलने के लिए आमंत्रित किया तो वह कैसा महसूस किया?",
        es: "¿Cómo crees que se sintió Arjun cuando Dana lo invitó a jugar?",
      },
      insightToReveal: {
        en: "Being included means someone sees you — and seeing others is one of the kindest things we can do.",
        hi: "शामिल होने का मतलब है कि कोई आपको देखता है — और दूसरों को देखना सबसे दयालु चीज़ों में से एक है जो हम कर सकते हैं।",
        es: "Ser incluido significa que alguien te ve — y ver a los demás es una de las cosas más amables que podemos hacer.",
      },
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["inclusion", "diversity", "kindness"],
  },
];

