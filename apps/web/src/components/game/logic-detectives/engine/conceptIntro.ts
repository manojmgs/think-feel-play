/**
 * Logic Detectives — Concept Introduction Cards (MODULE_BIBLE §3)
 * Discovery-based intro per LOGIC sub-skill (ages 3+).
 * Each card: title, analogy, discoverPoints, demoHint — all trilingual (en+hi+es).
 * MODULE_BIBLE i18n: ALL user-facing strings MUST include en, hi, AND es.
 */

export type ConceptCard = {
  subSkillId: string;
  emoji: string;
  title: { en: string; hi: string; es: string };
  analogy: { en: string; hi: string; es: string };
  discoverPoints: { en: string[]; hi: string[]; es: string[] };
  demoHint: { en: string; hi: string; es: string };
};

const CONCEPT_CARDS: Record<string, ConceptCard> = {
  LOGIC_CLASSIFICATION: {
    subSkillId: 'LOGIC_CLASSIFICATION',
    emoji: '📦',
    title: { en: 'Sorting Things', hi: 'चीजें छांटना', es: 'Clasificar cosas' },
    analogy: {
      en: 'Think of it like putting toys in the right box.',
      hi: 'इसे खिलौनों को सही डिब्बे में रखने जैसा सोचो।',
      es: 'Piénsalo como poner los juguetes en la caja correcta.',
    },
    discoverPoints: {
      en: ['Groups share something in common', 'One item can only fit one group', 'Labels help us find things faster'],
      hi: ['समूहों में कुछ साझा होता है', 'एक वस्तु सिर्फ एक समूह में आती है', 'लेबल चीजें जल्दी ढूंढने में मदद करते हैं'],
      es: ['Los grupos comparten algo en común', 'Un elemento solo encaja en un grupo', 'Las etiquetas nos ayudan a encontrar las cosas más rápido'],
    },
    demoHint: {
      en: 'Sort these shapes: circle, square, triangle. What rule did you use?',
      hi: 'इन आकारों को छांटो: वृत्त, वर्ग, त्रिभुज। तुमने कौन सा नियम इस्तेमाल किया?',
      es: 'Ordena estas figuras: círculo, cuadrado, triángulo. ¿Qué regla usaste?',
    },
  },
  LOGIC_PATTERNS: {
    subSkillId: 'LOGIC_PATTERNS',
    emoji: '🔁',
    title: { en: 'Finding Patterns', hi: 'पैटर्न ढूंढना', es: 'Encontrar patrones' },
    analogy: {
      en: 'Like a song that repeats — once you hear the pattern, you can sing ahead!',
      hi: 'एक गाने की तरह जो दोहराता है — पैटर्न सुनते ही तुम आगे गा सकते हो!',
      es: 'Como una canción que se repite — ¡una vez que escuchas el patrón, puedes cantarlo por adelantado!',
    },
    discoverPoints: {
      en: ['Patterns repeat in a predictable order', 'Spotting the rule lets you predict what comes next', 'Patterns exist in numbers, shapes, and sounds'],
      hi: ['पैटर्न एक अनुमानित क्रम में दोहराते हैं', 'नियम पहचानने से अगला अनुमान लगा सकते हो', 'संख्याओं, आकारों और ध्वनियों में पैटर्न होते हैं'],
      es: ['Los patrones se repiten en un orden predecible', 'Identificar la regla te permite predecir qué viene después', 'Los patrones existen en números, formas y sonidos'],
    },
    demoHint: {
      en: 'Red, Blue, Red, Blue, Red... What comes next?',
      hi: 'लाल, नीला, लाल, नीला, लाल... आगे क्या आएगा?',
      es: 'Rojo, Azul, Rojo, Azul, Rojo... ¿Qué viene después?',
    },
  },
  LOGIC_CAUSE_EFFECT: {
    subSkillId: 'LOGIC_CAUSE_EFFECT',
    emoji: '⚡',
    title: { en: 'Cause and Effect', hi: 'कारण और प्रभाव', es: 'Causa y efecto' },
    analogy: {
      en: 'Push a domino — it knocks the next one. Every action has a reaction.',
      hi: 'डोमिनो धकेलो — वह अगले को गिराता है। हर क्रिया की प्रतिक्रिया होती है।',
      es: 'Empuja un dominó — derriba el siguiente. Cada acción tiene una reacción.',
    },
    discoverPoints: {
      en: ['A cause makes something happen', 'The effect is what happens after', 'Asking "why?" leads to causes'],
      hi: ['कारण कुछ घटित करता है', 'प्रभाव वह है जो बाद में होता है', '"क्यों?" पूछना कारणों तक ले जाता है'],
      es: ['Una causa hace que algo ocurra', 'El efecto es lo que sucede después', 'Preguntar "¿por qué?" lleva a las causas'],
    },
    demoHint: {
      en: 'It rains heavily (cause). The street gets wet (effect). What might happen next?',
      hi: 'भारी बारिश होती है (कारण)। सड़क गीली हो जाती है (प्रभाव)। आगे क्या हो सकता है?',
      es: 'Llueve mucho (causa). La calle se moja (efecto). ¿Qué podría pasar después?',
    },
  },
  LOGIC_DEDUCTIVE: {
    subSkillId: 'LOGIC_DEDUCTIVE',
    emoji: '🔍',
    title: { en: 'Detective Reasoning', hi: 'जासूसी तर्क', es: 'Razonamiento detectivesco' },
    analogy: {
      en: 'A detective starts with clues and reasons to a conclusion — just like you can!',
      hi: 'एक जासूस सुरागों से शुरू करके निष्कर्ष तक पहुंचता है — बिल्कुल तुम्हारी तरह!',
      es: '¡Un detective comienza con pistas y llega a una conclusión — exactamente como tú puedes!',
    },
    discoverPoints: {
      en: ['Start with what you know for certain', 'Apply rules to new situations', 'Valid conclusions follow necessarily from premises'],
      hi: ['जो तुम निश्चित जानते हो उससे शुरू करो', 'नई परिस्थितियों में नियम लागू करो', 'वैध निष्कर्ष आधारों से जरूरी रूप से निकलते हैं'],
      es: ['Comienza con lo que sabes con certeza', 'Aplica reglas a nuevas situaciones', 'Las conclusiones válidas se siguen necesariamente de las premisas'],
    },
    demoHint: {
      en: 'All birds have wings. A penguin is a bird. What must be true?',
      hi: 'सभी पक्षियों के पंख होते हैं। पेंगुइन एक पक्षी है। क्या सच होना चाहिए?',
      es: 'Todas las aves tienen alas. Un pingüino es un ave. ¿Qué debe ser verdad?',
    },
  },
  LOGIC_INDUCTIVE: {
    subSkillId: 'LOGIC_INDUCTIVE',
    emoji: '🌱',
    title: { en: 'Finding Rules from Examples', hi: 'उदाहरणों से नियम ढूंढना', es: 'Encontrar reglas a partir de ejemplos' },
    analogy: {
      en: 'You see many apples fall down — never up. You conclude: apples always fall down.',
      hi: 'तुम देखते हो सेब हमेशा नीचे गिरते हैं — कभी ऊपर नहीं। तुम निष्कर्ष निकालते हो: सेब हमेशा नीचे गिरते हैं।',
      es: 'Ves muchas manzanas caer hacia abajo — nunca hacia arriba. Concluyes: las manzanas siempre caen hacia abajo.',
    },
    discoverPoints: {
      en: ['Patterns in examples suggest a rule', 'More examples = stronger conclusion', 'Inductive conclusions might have exceptions'],
      hi: ['उदाहरणों में पैटर्न नियम सुझाते हैं', 'अधिक उदाहरण = मजबूत निष्कर्ष', 'आगमनात्मक निष्कर्षों में अपवाद हो सकते हैं'],
      es: ['Los patrones en los ejemplos sugieren una regla', 'Más ejemplos = conclusión más sólida', 'Las conclusiones inductivas pueden tener excepciones'],
    },
    demoHint: {
      en: 'Monday: sunny. Tuesday: sunny. Wednesday: sunny. What do you guess about Thursday?',
      hi: 'सोमवार: धूप। मंगलवार: धूप। बुधवार: धूप। गुरुवार के बारे में तुम क्या अनुमान लगाते हो?',
      es: 'Lunes: soleado. Martes: soleado. Miércoles: soleado. ¿Qué adivinas sobre el jueves?',
    },
  },
  LOGIC_SYSTEMS: {
    subSkillId: 'LOGIC_SYSTEMS',
    emoji: '🕸️',
    title: { en: 'Seeing the Whole System', hi: 'पूरी व्यवस्था देखना', es: 'Ver el sistema completo' },
    analogy: {
      en: 'A school is a system — students, teachers, rules, and classrooms all affect each other.',
      hi: 'एक स्कूल एक व्यवस्था है — छात्र, शिक्षक, नियम और कक्षाएं सभी एक-दूसरे को प्रभावित करते हैं।',
      es: 'Una escuela es un sistema — estudiantes, maestros, reglas y aulas se afectan entre sí.',
    },
    discoverPoints: {
      en: ['Parts of a system interact', 'Changing one part affects others', 'Feedback loops amplify or dampen change'],
      hi: ['व्यवस्था के हिस्से परस्पर क्रिया करते हैं', 'एक हिस्सा बदलने से दूसरे प्रभावित होते हैं', 'फीडबैक लूप बदलाव को बढ़ाते या कम करते हैं'],
      es: ['Las partes de un sistema interactúan', 'Cambiar una parte afecta a otras', 'Los bucles de retroalimentación amplían o amortiguan el cambio'],
    },
    demoHint: {
      en: 'A school cafeteria runs out of forks. What else might be affected?',
      hi: 'स्कूल कैफेटेरिया में कांटे खत्म हो जाते हैं। और क्या प्रभावित हो सकता है?',
      es: 'La cafetería de la escuela se queda sin tenedores. ¿Qué más podría verse afectado?',
    },
  },
  LOGIC_CRITICAL: {
    subSkillId: 'LOGIC_CRITICAL',
    emoji: '⚖️',
    title: { en: 'Evaluating Claims', hi: 'दावों का मूल्यांकन', es: 'Evaluar afirmaciones' },
    analogy: {
      en: "Like a judge weighing evidence — you don't accept claims just because someone said so.",
      hi: "एक जज की तरह जो सबूत तौलता है — तुम दावे सिर्फ इसलिए नहीं मानते क्योंकि किसी ने कहा।",
      es: "Como un juez que sopesa la evidencia — no aceptas afirmaciones solo porque alguien lo dijo.",
    },
    discoverPoints: {
      en: ["Ask: what's the evidence?", 'Check: is the source reliable?', 'Ask: could there be another explanation?'],
      hi: ['पूछो: सबूत क्या है?', 'जांचो: क्या स्रोत विश्वसनीय है?', 'पूछो: क्या कोई और स्पष्टीकरण हो सकता है?'],
      es: ['Pregunta: ¿cuál es la evidencia?', 'Verifica: ¿la fuente es confiable?', 'Pregunta: ¿podría haber otra explicación?'],
    },
    demoHint: {
      en: '"Everyone is doing it!" Is that a good reason to do something? Why or why not?',
      hi: '"सब कर रहे हैं!" क्या यह कुछ करने का अच्छा कारण है? क्यों या क्यों नहीं?',
      es: '"¡Todo el mundo lo hace!" ¿Es esa una buena razón para hacer algo? ¿Por qué sí o por qué no?',
    },
  },
  LOGIC_FORMAL: {
    subSkillId: 'LOGIC_FORMAL',
    emoji: '∀',
    title: { en: 'Formal Logic', hi: 'औपचारिक तर्क', es: 'Lógica formal' },
    analogy: {
      en: 'Mathematics of reasoning — rules that hold regardless of the topic.',
      hi: 'तर्क का गणित — नियम जो विषय से निरपेक्ष रहते हैं।',
      es: 'Matemáticas del razonamiento — reglas que se sostienen independientemente del tema.',
    },
    discoverPoints: {
      en: ['Logical symbols encode arguments', 'Valid form guarantees truth-preservation', 'A counterexample defeats a universal claim'],
      hi: ['तार्किक प्रतीक तर्कों को एन्कोड करते हैं', 'वैध रूप सत्य-संरक्षण की गारंटी देता है', 'एक प्रतिउदाहरण सार्वभौमिक दावे को खारिज करता है'],
      es: ['Los símbolos lógicos codifican argumentos', 'La forma válida garantiza la preservación de la verdad', 'Un contraejemplo refuta una afirmación universal'],
    },
    demoHint: {
      en: 'If P → Q is true and P is true, what can you conclude about Q?',
      hi: 'यदि P → Q सत्य है और P सत्य है, तो Q के बारे में तुम क्या निष्कर्ष निकाल सकते हो?',
      es: 'Si P → Q es verdadero y P es verdadero, ¿qué puedes concluir sobre Q?',
    },
  },
};

export function getConceptCard(subSkillId: string): ConceptCard | null {
  return CONCEPT_CARDS[subSkillId] ?? null;
}

export function getAllConceptCards(): ConceptCard[] {
  return Object.values(CONCEPT_CARDS);
}
