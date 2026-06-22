/**
 * Logic Detectives — Puzzle Questions for Ages 3-5 (Tiny Explorers)
 *
 * Per AGE_COGNITIVE_PROFILES.md for ages 3-5:
 * - Maximum 3 choices (MODULE_BIBLE Commandment #5)
 * - Simple cause → effect
 * - Character-driven, concrete scenarios
 * - Audio-first (TTS auto-play)
 * - qualityRank instead of isCorrect (MODULE_BIBLE Commandment #1)
 *
 * i18n: ALL user-facing text is LocalizedString { en, hi, es } (MODULE_BIBLE §13.2)
 * Skills: LOGIC_CLASSIFICATION, LOGIC_PATTERNS, LOGIC_COMPARING
 */
import type { LogicPuzzleQuestion } from '../types/core';
import { applyPuzzleLocaleOverrides } from './puzzleLocales';
import { logicPuzzlesAge3to5LocaleOverrides } from './puzzlesAge3to5Locales';
const baseLogicPuzzlesAge3to5: LogicPuzzleQuestion[] = [
    // ── LOGIC_CLASSIFICATION ─────────────────────────────────────────────────
    {
        id: 'lp-35-cls-001',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'image-choice',
        scenario: {
            setup: {
                en: 'Bunny has apples, bananas, and a toy car. She wants to put food in the basket.',
                hi: 'बनी के पास सेब, केले और एक खिलौना कार है। वह टोकरी में खाना रखना चाहती है।',
                es: 'Conejita tiene manzanas, plátanos y un coche de juguete. Quiere poner comida en la cesta.',



            },
            character: 'Bunny',
            visualAsset: 'fruit-basket',
        },
        challenge: {
            en: 'Which things are food?',
            hi: 'कौन सी चीजें खाना हैं?',
            es: '¿Cuáles son alimentos?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Apple and banana', hi: 'सेब और केला', es: 'Manzana y plátano' },
                emoji: '🍎🍌',
                qualityRank: 0,
                consequence: {
                    en: 'Yes! Apples and bananas are food. They go in the basket!',
                    hi: 'हाँ! सेब और केले खाना हैं। वे टोकरी में जाते हैं!',
                    es: '¡Sí! Las manzanas y los plátanos son comida. ¡Van en la cesta!',



                },
            },
            {
                id: 'b',
                text: { en: 'The toy car', hi: 'खिलौना कार', es: 'El coche de juguete' },
                emoji: '🚗',
                qualityRank: 3,
                consequence: {
                    en: 'A toy car is not food! We play with cars, not eat them.',
                    hi: 'खिलौना कार खाना नहीं है! हम कारों से खेलते हैं, उन्हें खाते नहीं।',
                    es: '¡Un coche de juguete no es comida! Jugamos con los coches, no los comemos.',



                },
            },
            {
                id: 'c',
                text: { en: 'All three', hi: 'तीनों', es: 'Los tres' },
                emoji: '🍎🍌🚗',
                qualityRank: 2,
                consequence: {
                    en: 'Almost! The fruits are food, but the toy car is not food.',
                    hi: 'लगभग! फल खाना हैं, लेकिन खिलौना कार खाना नहीं है।',
                    es: '¡Casi! Las frutas son comida, pero el coche de juguete no lo es.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'Think: can we eat it? If yes, it is food!',
                hi: 'सोचो: क्या हम इसे खा सकते हैं? अगर हाँ, तो यह खाना है!',
                es: 'Piensa: ¿podemos comerlo? ¡Si es así, es comida!',



            },
        },
        subSkill: 'LOGIC_CLASSIFICATION',
        tags: ['food', 'sorting', 'groups'],
        optimalTimeSeconds: 45,
    },
    {
        id: 'lp-35-cls-002',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'image-choice',
        scenario: {
            setup: {
                en: 'Puppy wants to find all the animals in the picture.',
                hi: 'पिल्ला तस्वीर में सभी जानवर ढूंढना चाहता है।',
                es: 'El cachorro quiere encontrar todos los animales del dibujo.',



            },
            character: 'Puppy',
            visualAsset: 'animals-objects',
        },
        challenge: {
            en: 'Which one is NOT an animal?',
            hi: 'कौन सा जानवर नहीं है?',
            es: '¿Cuál NO es un animal?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'The bird', hi: 'पक्षी', es: 'El pájaro' },
                emoji: '🐦',
                qualityRank: 2,
                consequence: {
                    en: 'A bird is an animal! It has wings and feathers.',
                    hi: 'पक्षी एक जानवर है! इसके पंख और पर होते हैं।',
                    es: '¡Un pájaro es un animal! Tiene alas y plumas.',



                },
            },
            {
                id: 'b',
                text: { en: 'The flower', hi: 'फूल', es: 'La flor' },
                emoji: '🌸',
                qualityRank: 0,
                consequence: {
                    en: 'Right! A flower is a plant, not an animal.',
                    hi: 'सही! फूल एक पौधा है, जानवर नहीं।',
                    es: '¡Correcto! Una flor es una planta, no un animal.',



                },
            },
            {
                id: 'c',
                text: { en: 'The cat', hi: 'बिल्ली', es: 'El gato' },
                emoji: '🐱',
                qualityRank: 3,
                consequence: {
                    en: 'A cat is an animal! It has four legs and fur.',
                    hi: 'बिल्ली एक जानवर है! इसके चार पैर और फर होते हैं।',
                    es: '¡Un gato es un animal! Tiene cuatro patas y pelo.',



                },
            },
        ],
        feedback: {
            bestChoice: 'b',
            scaffoldHint: {
                en: 'Animals can move on their own. Does it move by itself?',
                hi: 'जानवर खुद चल सकते हैं। क्या यह खुद चलता है?',
                es: 'Los animales pueden moverse solos. ¿Se mueve por sí mismo?',



            },
        },
        subSkill: 'LOGIC_CLASSIFICATION',
        tags: ['animals', 'plants', 'groups'],
        optimalTimeSeconds: 45,
    },
    // ── LOGIC_PATTERNS ───────────────────────────────────────────────────────
    {
        id: 'lp-35-pat-001',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'pattern-completion',
        scenario: {
            setup: {
                en: 'Lion is making a necklace: red bead, blue bead, red bead, blue bead...',
                hi: 'शेर एक हार बना रहा है: लाल मनका, नीला मनका, लाल मनका, नीला मनका...',
                es: 'El león hace un collar: cuenta roja, cuenta azul, cuenta roja, cuenta azul...',



            },
            character: 'Lion',
            visualAsset: 'beads-pattern',
        },
        challenge: {
            en: 'What color bead comes next?',
            hi: 'अगला मनका किस रंग का होगा?',
            es: '¿De qué color es la siguiente cuenta?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Red', hi: 'लाल', es: 'Rojo' },
                emoji: '🔴',
                qualityRank: 0,
                consequence: {
                    en: 'Yes! Red comes next — the pattern is red, blue, red, blue!',
                    hi: 'हाँ! अगला लाल है — पैटर्न है लाल, नीला, लाल, नीला!',
                    es: '¡Sí! El siguiente es rojo — ¡el patrón es rojo, azul, rojo, azul!',



                },
            },
            {
                id: 'b',
                text: { en: 'Blue', hi: 'नीला', es: 'Azul' },
                emoji: '🔵',
                qualityRank: 2,
                consequence: {
                    en: 'Hmm, look again at the pattern. It goes red, then blue, then...',
                    hi: 'हम्म, पैटर्न फिर से देखो। यह जाता है लाल, फिर नीला, फिर...',
                    es: 'Hmm, mira el patrón de nuevo. Va rojo, luego azul, luego...',



                },
            },
            {
                id: 'c',
                text: { en: 'Yellow', hi: 'पीला', es: 'Amarillo' },
                emoji: '🟡',
                qualityRank: 3,
                consequence: {
                    en: 'Yellow is not in this pattern! Look at what colors are already there.',
                    hi: 'पीला इस पैटर्न में नहीं है! देखो कि पहले से कौन से रंग हैं।',
                    es: '¡El amarillo no está en este patrón! Mira qué colores ya están.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'Start from the beginning: red, blue, red, blue... what is next?',
                hi: 'शुरू से शुरू करो: लाल, नीला, लाल, नीला... अगला क्या है?',
                es: 'Empieza desde el principio: rojo, azul, rojo, azul... ¿qué sigue?',



            },
        },
        subSkill: 'LOGIC_PATTERNS',
        tags: ['colors', 'sequences', 'prediction'],
        optimalTimeSeconds: 45,
    },
    // ── LOGIC_COMPARING ──────────────────────────────────────────────────────
    {
        id: 'lp-35-cmp-001',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'image-choice',
        scenario: {
            setup: {
                en: 'Elephant wants the BIGGEST piece of watermelon.',
                hi: 'हाथी तरबूज का सबसे बड़ा टुकड़ा चाहता है।',
                es: 'El elefante quiere el trozo MÁS GRANDE de sandía.',



            },
            character: 'Elephant',
            visualAsset: 'watermelon-pieces',
        },
        challenge: {
            en: 'Which piece should Elephant choose?',
            hi: 'हाथी को कौन सा टुकड़ा चुनना चाहिए?',
            es: '¿Qué trozo debe elegir el elefante?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'The tiny slice', hi: 'छोटा टुकड़ा', es: 'El trozo pequeño' },
                emoji: '🍉',
                qualityRank: 3,
                consequence: {
                    en: 'That tiny slice is the smallest! Elephant would still be hungry.',
                    hi: 'वह छोटा टुकड़ा सबसे छोटा है! हाथी फिर भी भूखा रहेगा।',
                    es: '¡Ese trozo pequeño es el más pequeño! El elefante seguiría teniendo hambre.',



                },
            },
            {
                id: 'b',
                text: { en: 'The medium slice', hi: 'मध्यम टुकड़ा', es: 'El trozo mediano' },
                emoji: '🍉🍉',
                qualityRank: 2,
                consequence: {
                    en: 'That is medium-sized. But there is an even bigger piece!',
                    hi: 'वह मध्यम आकार का है। लेकिन एक और भी बड़ा टुकड़ा है!',
                    es: 'Ese es de tamaño mediano. ¡Pero hay un trozo aún más grande!',



                },
            },
            {
                id: 'c',
                text: { en: 'The huge slice', hi: 'बड़ा टुकड़ा', es: 'El trozo enorme' },
                emoji: '🍉🍉🍉',
                qualityRank: 0,
                consequence: {
                    en: 'Yes! That is the biggest slice — perfect for a big Elephant!',
                    hi: 'हाँ! वह सबसे बड़ा टुकड़ा है — एक बड़े हाथी के लिए एकदम सही!',
                    es: '¡Sí! Ese es el trozo más grande — ¡perfecto para un gran elefante!',



                },
            },
        ],
        feedback: {
            bestChoice: 'c',
            scaffoldHint: {
                en: 'Compare them: which one looks the biggest?',
                hi: 'उनकी तुलना करो: कौन सा सबसे बड़ा दिखता है?',
                es: 'Compáralos: ¿cuál parece el más grande?',



            },
        },
        subSkill: 'LOGIC_COMPARING',
        tags: ['size', 'biggest', 'comparing'],
        optimalTimeSeconds: 45,
    },
    // ── LOGIC_CAUSE_EFFECT (early intro) ────────────────────────────────────
    {
        id: 'lp-35-ce-001',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'what-next',
        scenario: {
            setup: {
                en: 'Kitten knocks over a glass of water.',
                hi: 'बिल्ली का बच्चा पानी का गिलास गिरा देता है।',
                es: 'El gatito tira un vaso de agua.',



            },
            character: 'Kitten',
            visualAsset: 'water-glass',
        },
        challenge: {
            en: 'What happens next?',
            hi: 'आगे क्या होता है?',
            es: '¿Qué pasa después?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'The floor gets wet', hi: 'फर्श गीला हो जाता है', es: 'El suelo se moja' },
                emoji: '💧',
                qualityRank: 0,
                consequence: {
                    en: 'Yes! When water spills, the floor gets wet!',
                    hi: 'हाँ! जब पानी गिरता है, फर्श गीला हो जाता है!',
                    es: '¡Sí! Cuando se derrama el agua, ¡el suelo se moja!',



                },
            },
            {
                id: 'b',
                text: { en: 'It starts raining', hi: 'बारिश शुरू हो जाती है', es: 'Empieza a llover' },
                emoji: '🌧️',
                qualityRank: 3,
                consequence: {
                    en: "Rain comes from clouds, not from a glass! Let's think about what the spilled water does.",
                    hi: 'बारिश बादलों से आती है, गिलास से नहीं! सोचो कि गिरा हुआ पानी क्या करता है।',
                    es: '¡La lluvia viene de las nubes, no de un vaso! Pensemos qué hace el agua derramada.',



                },
            },
            {
                id: 'c',
                text: { en: 'Nothing happens', hi: 'कुछ नहीं होता', es: 'No pasa nada' },
                emoji: '🤷',
                qualityRank: 2,
                consequence: {
                    en: 'Hmm, something always happens when water spills! Look at the floor.',
                    hi: 'हम्म, जब पानी गिरता है तो हमेशा कुछ होता है! फर्श देखो।',
                    es: '¡Hmm, siempre pasa algo cuando se derrama el agua! Mira el suelo.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'When water spills from a glass, where does it go?',
                hi: 'जब गिलास से पानी गिरता है, वह कहाँ जाता है?',
                es: 'Cuando el agua se derrama de un vaso, ¿adónde va?',



            },
        },
        subSkill: 'LOGIC_CAUSE_EFFECT',
        tags: ['cause-effect', 'water', 'prediction'],
        optimalTimeSeconds: 45,
    },
];
export const logicPuzzlesAge3to5 = applyPuzzleLocaleOverrides(
    baseLogicPuzzlesAge3to5,
    logicPuzzlesAge3to5LocaleOverrides,
);

export default logicPuzzlesAge3to5;
