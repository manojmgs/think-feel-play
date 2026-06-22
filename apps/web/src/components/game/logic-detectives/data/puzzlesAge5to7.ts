/**
 * Logic Detectives — Puzzle Questions for Ages 5-7 (Young Thinkers)
 *
 * Per AGE_COGNITIVE_PROFILES.md for ages 5-7:
 * - Maximum 4 choices (MODULE_BIBLE Commandment #5)

export const logicPuzzlesAge5to7 = applyPuzzleLocaleOverrides(
  baseLogicPuzzlesAge5to7,
  logicPuzzlesAge5to7LocaleOverrides,
);

export default logicPuzzlesAge5to7;
 * - Concrete cause→effect reasoning
 * - Audio-first (TTS auto-play, 3000ms delay)
 * - qualityRank instead of isCorrect (MODULE_BIBLE Commandment #1)
 * - Includes drag-sort + drag-match for interactive variety
 *
 * i18n: core data uses LocalizedString { en, hi, es }; extended locales are layered in puzzlesAge5to7.locales.ts.
 * Skills: LOGIC_PATTERNS, LOGIC_COMPARING, LOGIC_SEQUENCING, LOGIC_CAUSE_EFFECT, LOGIC_SORTING
 *
 * FIXED: Converted from ScenarioQuestion shape — now uses LogicPuzzleQuestion throughout.
 */
import type { LogicPuzzleQuestion } from '../types/core';
import { applyPuzzleLocaleOverrides } from './puzzleLocales';
import { logicPuzzlesAge5to7LocaleOverrides } from './puzzlesAge5to7Locales';

const baseLogicPuzzlesAge5to7: LogicPuzzleQuestion[] = [
    // ── LOGIC_COMPARING — Size matching ─────────────────────────────────────────

  {
    id: 'lp-57-cmp-001',
    ageBand: '5-7',
    difficulty: 'easy',
    interactionType: 'image-choice',
    scenario: {
      setup: {
        en: 'You have a big teddy bear and three boxes: small, medium, and large.',
        hi: 'तुम्हारे पास एक बड़ा टेडी बेयर है और तीन डिब्बे हैं: छोटा, मध्यम और बड़ा।',
        es: 'Tienes un osito de peluche grande y tres cajas: pequeña, mediana y grande.',
      },
      character: 'Teddy',
      visualAsset: 'teddy-bear-boxes',
    },
    challenge: {
      en: 'Which box can fit the big teddy bear?',
      hi: 'बड़े टेडी बेयर के लिए कौन सा डिब्बा सही रहेगा?',
      es: '¿Qué caja puede contener al osito de peluche grande?',
    },
    choices: [
      {
        id: 'small-box',
        text: { en: 'Small box', hi: 'छोटा डिब्बा', es: 'Caja pequeña' },
        emoji: '📦',
        qualityRank: 3,
        consequence: {
          en: 'The teddy bear is too big for this little box!',
          hi: 'टेडी बेयर इस छोटे डिब्बे के लिए बहुत बड़ा है!',
          es: '¡El osito de peluche es demasiado grande para esta cajita!',
        },
      },
      {
        id: 'medium-box',
        text: { en: 'Medium box', hi: 'मध्यम डिब्बा', es: 'Caja mediana' },
        emoji: '📦',
        qualityRank: 2,
        consequence: {
          en: 'Almost! The teddy bear is a bit squished. A bigger box would be better.',
          hi: 'लगभग! टेडी बेयर थोड़ा दबा हुआ है। एक बड़ा डिब्बा बेहतर होगा।',
          es: '¡Casi! El osito está un poco apretado. Una caja más grande sería mejor.',
        },
      },
      {
        id: 'large-box',
        text: { en: 'Large box', hi: 'बड़ा डिब्बा', es: 'Caja grande' },
        emoji: '📦',
        qualityRank: 0,
        consequence: {
          en: 'The teddy bear fits perfectly in the large box — great thinking!',
          hi: 'टेडी बेयर बड़े डिब्बे में बिल्कुल सही फिट होता है — शानदार सोच!',
          es: '¡El osito cabe perfectamente en la caja grande — excelente idea!',
        },
      },
      {
        id: 'no-box',
        text: { en: 'No box needed', hi: 'कोई डिब्बा नहीं चाहिए', es: 'No se necesita caja' },
        emoji: '🙅',
        qualityRank: 3,
        consequence: {
          en: 'We need a box to store the teddy bear safely!',
          hi: 'टेडी बेयर को सुरक्षित रखने के लिए हमें डिब्बे की जरूरत है!',
          es: '¡Necesitamos una caja para guardar el osito de forma segura!',
        },
      },
    ],
    feedback: {
      bestChoice: 'large-box',
      scaffoldHint: {
        en: 'Compare the sizes — which box looks big enough for the bear?',
        hi: 'आकारों की तुलना करो — कौन सा डिब्बा भालू के लिए काफी बड़ा दिखता है?',
        es: 'Compara los tamaños — ¿qué caja parece suficientemente grande para el oso?',
      },
    },
    subSkill: 'LOGIC_COMPARING',
    tags: ['size', 'matching', 'objects'],
    optimalTimeSeconds: 50,
  },

  {
    id: 'lp-57-pat-001',

        ageBand: '5-7',
        difficulty: 'easy',
        interactionType: 'pattern-completion',
        scenario: {
            setup: {
                en: 'You see a line of coloured blocks: Red, Blue, Red, Blue, Red, ___',
                hi: 'तुम रंगीन ब्लॉकों की एक पंक्ति देखते हो: लाल, नीला, लाल, नीला, लाल, ___',
                es: 'Ves una fila de bloques de colores: Rojo, Azul, Rojo, Azul, Rojo, ___',
            },
            character: 'Builder',
            visualAsset: 'blocks-pattern',
        },
        challenge: {
            en: 'What colour block comes next?',
            hi: 'अगला कौन सा रंग का ब्लॉक आएगा?',
            es: '¿De qué color es el siguiente bloque?',
        },
        choices: [
            {
                id: 'red',
                text: { en: 'Red', hi: 'लाल', es: 'Rojo' },
                emoji: '🔴',
                qualityRank: 2,
                consequence: {
                    en: 'Not quite! If we put red here, two reds would be next to each other. Look at the pattern again.',
                    hi: 'बिल्कुल नहीं! यहाँ लाल रखें तो दो लाल साथ होंगे। पैटर्न फिर से देखो।',
                    es: '¡No del todo! Si ponemos rojo aquí, habría dos rojos juntos. Mira el patrón de nuevo.',
                },
            },
            {
                id: 'blue',
                text: { en: 'Blue', hi: 'नीला', es: 'Azul' },
                emoji: '🔵',
                qualityRank: 0,
                consequence: {
                    en: 'Blue is next! The pattern goes Red, Blue, Red, Blue — you spotted it!',
                    hi: 'अगला नीला है! पैटर्न लाल, नीला, लाल, नीला — तुमने देख लिया!',
                    es: '¡El siguiente es azul! El patrón va Rojo, Azul, Rojo, Azul — ¡lo notaste!',
                },
            },
            {
                id: 'yellow',
                text: { en: 'Yellow', hi: 'पीला', es: 'Amarillo' },
                emoji: '🟡',
                qualityRank: 3,
                consequence: {
                    en: 'Yellow is not in this pattern! The pattern uses only red and blue.',
                    hi: 'पीला इस पैटर्न में नहीं है! पैटर्न केवल लाल और नीला है।',
                    es: '¡El amarillo no está en este patrón! El patrón solo usa rojo y azul.',
                },
            },
            {
                id: 'green',
                text: { en: 'Green', hi: 'हरा', es: 'Verde' },
                emoji: '🟢',
                qualityRank: 3,
                consequence: {
                    en: 'Green is not in this pattern! Look at the colours that are already there.',
                    hi: 'हरा इस पैटर्न में नहीं है! देखो पहले से कौन से रंग हैं।',
                    es: '¡El verde no está en este patrón! Mira qué colores ya están ahí.',
                },
            },
        ],
        feedback: {
            bestChoice: 'blue',
            scaffoldHint: {
                en: 'Say the pattern out loud: Red, Blue, Red, Blue... what comes next?',
                hi: 'पैटर्न ज़ोर से बोलो: लाल, नीला, लाल, नीला... अगला क्या है?',
                es: 'Di el patrón en voz alta: Rojo, Azul, Rojo, Azul... ¿qué sigue?',
            },
        },
        subSkill: 'LOGIC_PATTERNS',
        tags: ['colours', 'sequences', 'prediction'],
        optimalTimeSeconds: 50,
    },
    // ── LOGIC_CAUSE_EFFECT — Beach planning ───────────────────────────────────────
    {
        id: 'lp-57-ce-001',
        ageBand: '5-7',
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: {
              en: "Mama says 'We are going to the beach! What should we bring?'",
              hi: "माँ कहती है 'हम समुद्र तट पर जा रहे हैं! हमें क्या लाना चाहिए?'",
              es: "Mamá dice: '¡Vamos a la playa! ¿Qué debemos llevar?'",
            },
            character: 'Child',
            visualAsset: 'beach-scene',
        },
        challenge: {
            en: 'What do we need for a fun beach day?',
            hi: 'मज़ेदार समुद्र तट के दिन के लिए हमें क्या चाहिए?',
            es: '¿Qué necesitamos para un divertido día en la playa?',
        },
        choices: [
            {
                id: 'beach-items',
                text: { en: 'Towel, sunscreen, and beach toys', hi: 'तौलिया, सनस्क्रीन और बीच खिलौने', es: 'Toalla, protector solar y juguetes de playa' },
                emoji: '🏖️',
                qualityRank: 0,
                consequence: {
                    en: 'We have everything — towel to dry off, sunscreen to stay safe, and toys to play!',
                    hi: 'हमारे पास सब कुछ है — तौलिया, सनस्क्रीन और खेलने के लिए खिलौने!',
                    es: '¡Tenemos todo — toalla, protector solar y juguetes para jugar!',
                },
            },
            {
                id: 'winter-items',
                text: { en: 'Winter coat and gloves', hi: 'सर्दियों का कोट और दस्ताने', es: 'Abrigo de invierno y guantes' },
                emoji: '🧥',
                qualityRank: 3,
                consequence: {
                    en: 'Those are for cold weather! At the beach it is sunny and warm.',
                    hi: 'वे ठंडे मौसम के लिए हैं! समुद्र तट पर धूप और गर्मी होती है।',
                    es: '¡Eso es para el frío! En la playa hace sol y calor.',
                },
            },
            {
                id: 'school-items',
                text: { en: 'Books and homework', hi: 'किताबें और होमवर्क', es: 'Libros y tarea' },
                emoji: '📚',
                qualityRank: 3,
                consequence: {
                    en: 'Those are for school! The beach is for fun — we need beach things.',
                    hi: 'वे स्कूल के लिए हैं! समुद्र तट मज़े के लिए है।',
                    es: '¡Eso es para la escuela! La playa es para divertirse.',
                },
            },
            {
                id: 'food-only',
                text: { en: 'Only snacks', hi: 'केवल नाश्ता', es: 'Solo aperitivos' },
                emoji: '🍎',
                qualityRank: 2,
                consequence: {
                    en: 'Snacks are great, but we also need a towel and sunscreen to stay safe in the sun!',
                    hi: 'नाश्ता बढ़िया है, लेकिन हमें तौलिया और सनस्क्रीन भी चाहिए!',
                    es: '¡Los aperitivos son geniales, pero también necesitamos toalla y protector solar!',
                },
            },
        ],
        feedback: {
            bestChoice: 'beach-items',
            scaffoldHint: {
                en: 'Think about what we need at the beach — the sun, the water, and the sand!',
                hi: 'सोचो कि समुद्र तट पर क्या चाहिए — धूप, पानी और रेत!',
                es: 'Piensa en lo que necesitamos en la playa — ¡el sol, el agua y la arena!',
            },
        },
        subSkill: 'LOGIC_CAUSE_EFFECT',
        tags: ['planning', 'beach', 'context'],
        optimalTimeSeconds: 60,
    },
    // ── LOGIC_SEQUENCING — Baking steps ───────────────────────────────────────────
    {
        id: 'lp-57-seq-001',
        ageBand: '5-7',
        difficulty: 'easy',
        interactionType: 'what-next',
        scenario: {
            setup: {
                en: 'Rabbit has mixed the cake batter and poured it into the pan.',
                hi: 'खरगोश ने केक का बैटर मिलाया है और पैन में डाल दिया है।',
                es: 'Conejo mezcló la masa del pastel y la puso en el molde.'
            },
            character: 'Rabbit',
            visualAsset: 'baking-cake',
        },
        challenge: {
            en: 'What should Rabbit do NEXT to bake the cake?',
            hi: 'केक बनाने के लिए खरगोश को आगे क्या करना चाहिए?',
            es: '¿Qué debe hacer Conejo A CONTINUACIÓN para hornear el pastel?'
        },
        choices: [
            {
                id: 'put-in-oven',
                text: { en: 'Put the pan in the oven', hi: 'पैन को ओवन में रखो', es: 'Poner el molde en el horno' },
                emoji: '🔥',
                qualityRank: 0,
                consequence: {
                    en: 'The cake goes into the oven to bake — that is the next step!',
                    hi: 'केक ओवन में जाता है — यही अगला कदम है!',
                    es: '¡El pastel va al horno para hornearse — ese es el siguiente paso!'
                },
            },
            {
                id: 'eat-batter',
                text: { en: 'Eat the batter raw', hi: 'बैटर कच्चा खाओ', es: 'Comer la masa cruda' },
                emoji: '😬',
                qualityRank: 3,
                consequence: {
                    en: 'Raw batter is not ready yet! We need to bake it first to make a cake.',
                    hi: 'कच्चा बैटर अभी तैयार नहीं है! पहले इसे पकाना होगा।',
                    es: '¡La masa cruda no está lista todavía! Necesitamos hornearla primero.'
                },
            },
            {
                id: 'mix-again',
                text: { en: 'Mix the batter again', hi: 'बैटर फिर से मिलाओ', es: 'Mezclar la masa de nuevo' },
                emoji: '🥣',
                qualityRank: 2,
                consequence: {
                    en: 'The batter is already mixed! The next step is to bake it.',
                    hi: 'बैटर पहले से मिला हुआ है! अगला कदम इसे पकाना है।',
                    es: '¡La masa ya está mezclada! El siguiente paso es hornearla.'
                },
            },
            {
                id: 'add-frosting',
                text: { en: 'Add frosting on top', hi: 'ऊपर फ्रॉस्टिंग लगाओ', es: 'Agregar glaseado encima' },
                emoji: '🎂',
                qualityRank: 2,
                consequence: {
                    en: 'Frosting comes at the end, after baking! First the cake needs to cook in the oven.',
                    hi: 'फ्रॉस्टिंग अंत में लगती है, पकाने के बाद! पहले ओवन में पकाना होगा।',
                    es: '¡El glaseado viene al final, después de hornear! Primero el pastel necesita cocinarse.'
                },
            },
        ],
        feedback: {
            bestChoice: 'put-in-oven',
            scaffoldHint: {
                en: 'Say the steps: mix, pour, then... what comes next?',
                hi: 'कदम बोलो: मिलाओ, डालो, फिर... अगला क्या है?',
                es: 'Di los pasos: mezclar, verter, luego... ¿qué viene después?'
            },
        },
        subSkill: 'LOGIC_SEQUENCING',
        tags: ['baking', 'steps', 'sequencing'],
        optimalTimeSeconds: 55,
    },
    // ── LOGIC_SORTING — drag-sort ──────────────────────────────────────────────────
    {
        id: 'lp-57-sort-drag-001',
        ageBand: '5-7',
        difficulty: 'easy',
        interactionType: 'drag-sort',
        scenario: {
            setup: {
                en: 'Monkey has a 🍎 apple. Help Monkey put it in the right group!',
                hi: 'बंदर के पास एक 🍎 सेब है। बंदर को सही समूह में रखने में मदद करो!',
                es: '¡Mono tiene una 🍎 manzana. ¡Ayuda a Mono a ponerla en el grupo correcto!'
            },
            character: 'Monkey',
            visualAsset: 'fruit-toy-groups',
        },
        challenge: {
            en: 'Drag the apple — does it go with FOOD or TOYS?',
            hi: 'सेब को खींचो — क्या यह खाना है या खिलौना?',
            es: 'Arrastra la manzana — ¿va con COMIDA o JUGUETES?'
        },
        choices: [
            {
                id: 'food',
                text: { en: '🥗 Food', hi: '🥗 खाना', es: '🥗 Comida' },
                emoji: '🥗',
                qualityRank: 0,
                consequence: {
                    en: 'An apple is food — we eat it! It goes in the food group!',
                    hi: 'सेब खाना है! यह खाने के समूह में जाता है!',
                    es: '¡Una manzana es comida — la comemos! ¡Va en el grupo de comida!'
                },
            },
            {
                id: 'toys',
                text: { en: '🧸 Toys', hi: '🧸 खिलौने', es: '🧸 Juguetes' },
                emoji: '🧸',
                qualityRank: 3,
                consequence: {
                    en: 'We eat apples, we do not play with them! An apple is food, not a toy.',
                    hi: 'हम सेब खाते हैं, उनसे खेलते नहीं! सेब खाना है।',
                    es: '¡Comemos manzanas, no jugamos con ellas! Una manzana es comida.'
                },
            },
        ],
        feedback: {
            bestChoice: 'food',
            scaffoldHint: {
                en: 'Can we eat it? Then it is FOOD! Can we play with it? Then it is a TOY!',
                hi: 'क्या हम इसे खा सकते हैं? तो यह खाना है! क्या हम इससे खेल सकते हैं? तो यह खिलौना है!',
                es: '¿Podemos comerlo? ¡Entonces es COMIDA! ¿Podemos jugar con ello? ¡Entonces es un JUGUETE!'
            },
        },
        subSkill: 'LOGIC_SORTING',
        tags: ['food', 'toys', 'drag', 'sorting'],
        optimalTimeSeconds: 40,
    },
    // ── LOGIC_SORTING — drag-match ────────────────────────────────────────────────
    {
        id: 'lp-57-match-drag-001',
        ageBand: '5-7',
        difficulty: 'easy',
        interactionType: 'drag-match',
        scenario: {
            setup: {
                en: 'Baby Duck is looking for its mama! Match the baby to the right grown-up.',
                hi: 'बेबी डक अपनी माँ को ढूंढ रहा है! बच्चे को सही बड़े से मिलाओ।',
                es: '¡El patito está buscando a su mamá! Empareja al bebé con el adulto correcto.'
            },
            character: 'Baby Duck',
            visualAsset: 'baby-adult-animals',
        },
        challenge: {
            en: 'Drag Baby Duck to its mama!',
            hi: 'बेबी डक को उसकी माँ तक खींचो!',
            es: '¡Arrastra al patito hacia su mamá!'
        },
        choices: [
            {
                id: 'mama-duck',
                text: { en: '🦆 Mama Duck', hi: '🦆 माँ बतख', es: '🦆 Mamá Pato' },
                emoji: '🦆',
                qualityRank: 0,
                consequence: {
                    en: 'Baby Duck found its mama! Ducks match with ducks — great matching!',
                    hi: 'बेबी डक को अपनी माँ मिल गई! बतख बतख से मिलती है — शानदार!',
                    es: '¡El patito encontró a su mamá! Los patos van con los patos — ¡excelente!'
                },
            },
            {
                id: 'mama-cat',
                text: { en: '🐱 Mama Cat', hi: '🐱 माँ बिल्ली', es: '🐱 Mamá Gato' },
                emoji: '🐱',
                qualityRank: 3,
                consequence: {
                    en: 'A cat is not the mama of a duck! Look for who looks the same as Baby Duck.',
                    hi: 'बिल्ली बतख की माँ नहीं है! देखो कौन बेबी डक जैसा दिखता है।',
                    es: '¡Un gato no es la mamá de un pato! Busca quién se parece al patito.'
                },
            },
            {
                id: 'mama-dog',
                text: { en: '🐶 Mama Dog', hi: '🐶 माँ कुत्ता', es: '🐶 Mamá Perro' },
                emoji: '🐶',
                qualityRank: 3,
                consequence: {
                    en: 'A dog is not the mama of a duck! Animals have babies that look like them.',
                    hi: 'कुत्ता बतख की माँ नहीं है! जानवरों के बच्चे उनके जैसे दिखते हैं।',
                    es: '¡Un perro no es la mamá de un pato! Los animales tienen bebés que se parecen.'
                },
            },
        ],
        feedback: {
            bestChoice: 'mama-duck',
            scaffoldHint: {
                en: 'Baby Duck has feathers and a beak — which mama looks the same?',
                hi: 'बेबी डक के पंख और चोंच हैं — कौन सी माँ एक जैसी दिखती है?',
                es: 'El patito tiene plumas y pico — ¿qué mamá se parece?'
            },
        },
        subSkill: 'LOGIC_SORTING',
        tags: ['animals', 'matching', 'drag', 'families'],
        optimalTimeSeconds: 45,
    },
];

export const logicPuzzlesAge5to7 = applyPuzzleLocaleOverrides(
  baseLogicPuzzlesAge5to7,
  logicPuzzlesAge5to7LocaleOverrides,
);

export default logicPuzzlesAge5to7;
// REMOVED: old ScenarioQuestion content (was using wrong type + ageBand '8-12')
// ALL questions now use LogicPuzzleQuestion with ageBand '5-7' and qualityRank (not isCorrect).
/*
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
*/
