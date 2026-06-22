/**
 * Logic Detectives — LOGIC_SORTING Questions
 *
 * Grouping objects by ONE visible rule (colour, shape, size, type).
 * Entry-level skill — prerequisite for LOGIC_CLASSIFICATION.
 * Min age: 3 | Max age: 17 | Working Memory Load: 2 | Developmental Tier: 1
 *
 * MODULE_BIBLE compliance:
 * - qualityRank (never isCorrect) ✓
 * - LocalizedString { en, hi, es } for ALL user-facing text ✓
 * - Max 3 choices for ages 3-5 ✓
 * - No "Wrong" / "Incorrect" in feedback ✓
 * - Age-banded content ✓
 *
 * Source: LOGIC Pillar Full Detailed Specification v1.0 §1
 */
import type { LogicPuzzleQuestion } from '../types/core';
import { applyPuzzleLocaleOverrides } from './puzzleLocales';
import { logicSortingQuestionsLocaleOverrides } from './sortingQuestionsLocales';
const baseLogicSortingQuestions: LogicPuzzleQuestion[] = [
    // ── Ages 3-5 — tap-to-select, 2-3 choices, concrete visible rule ──────────
    {
        id: 'lp-sort-35-001',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'image-choice',
        scenario: {
            setup: {
                en: 'Bear is helping clean up the toy room. Some things are toys and some are food.',
                hi: 'भालू खिलौने के कमरे को साफ करने में मदद कर रहा है। कुछ चीजें खिलौने हैं और कुछ खाना।',
                es: 'El oso está ayudando a limpiar la sala de juguetes. Algunas cosas son juguetes y otras son comida.',



            },
            character: 'Bear',
            visualAsset: 'toy-room-cleanup',
        },
        challenge: {
            en: 'Which things are toys? Tap them all!',
            hi: 'कौन सी चीजें खिलौने हैं? उन सभी को टैप करो!',
            es: '¿Cuáles son juguetes? ¡Tócalos todos!',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Car and ball', hi: 'कार और गेंद', es: 'Coche y pelota' },
                emoji: '🚗⚽',
                qualityRank: 0,
                consequence: {
                    en: 'Yes! Cars and balls are toys. They go in the toy box!',
                    hi: 'हाँ! कारें और गेंदें खिलौने हैं। वे खिलौनों के डिब्बे में जाती हैं!',
                    es: '¡Sí! Los coches y las pelotas son juguetes. ¡Van en la caja de juguetes!',



                },
            },
            {
                id: 'b',
                text: { en: 'Apple', hi: 'सेब', es: 'Manzana' },
                emoji: '🍎',
                qualityRank: 3,
                consequence: {
                    en: 'Apples are food, not toys! We eat apples — we play with toys.',
                    hi: 'सेब खाना है, खिलौना नहीं! हम सेब खाते हैं — खिलौनों से खेलते हैं।',
                    es: '¡Las manzanas son comida, no juguetes! Comemos manzanas — jugamos con juguetes.',



                },
            },
            {
                id: 'c',
                text: { en: 'Everything', hi: 'सब कुछ', es: 'Todo' },
                emoji: '🚗⚽🍎',
                qualityRank: 2,
                consequence: {
                    en: "Almost! But the apple is food, not a toy. Look for things we play with.",
                    hi: 'लगभग! लेकिन सेब खाना है, खिलौना नहीं। उन चीजों को देखो जिनसे हम खेलते हैं।',
                    es: '¡Casi! Pero la manzana es comida, no un juguete. Busca cosas con las que jugamos.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'Ask yourself: do we play with it, or eat it?',
                hi: 'खुद से पूछो: क्या हम इससे खेलते हैं, या इसे खाते हैं?',
                es: 'Pregúntate: ¿jugamos con ello o lo comemos?',



            },
        },
        subSkill: 'LOGIC_SORTING',
        tags: ['sorting', 'concrete', 'food-vs-toys'],
        optimalTimeSeconds: 15,
    },
    {
        id: 'lp-sort-35-002',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'image-choice',
        scenario: {
            setup: {
                en: 'Lily wants to wear clothes to go outside. But some things on the floor are clothes and some are books.',
                hi: 'लिली बाहर जाने के लिए कपड़े पहनना चाहती है। लेकिन फर्श पर कुछ चीजें कपड़े हैं और कुछ किताबें।',
                es: 'Lily quiere ponerse ropa para salir. Pero algunas cosas del suelo son ropa y otras son libros.',



            },
            character: 'Lily',
            visualAsset: 'bedroom-floor',
        },
        challenge: {
            en: 'Which things can Lily wear?',
            hi: 'लिली कौन सी चीजें पहन सकती है?',
            es: '¿Qué cosas puede ponerse Lily?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Hat and shoes', hi: 'टोपी और जूते', es: 'Sombrero y zapatos' },
                emoji: '🎩👟',
                qualityRank: 0,
                consequence: {
                    en: 'Great sorting! Hats and shoes are clothes — Lily can wear them outside!',
                    hi: 'बढ़िया छँटाई! टोपी और जूते कपड़े हैं — लिली उन्हें बाहर पहन सकती है!',
                    es: '¡Gran clasificación! Los sombreros y los zapatos son ropa — ¡Lily puede ponérselos afuera!',



                },
            },
            {
                id: 'b',
                text: { en: 'Story book', hi: 'कहानी की किताब', es: 'Libro de cuentos' },
                emoji: '📖',
                qualityRank: 3,
                consequence: {
                    en: "We read story books — we don't wear them! Can you find things she can put on?",
                    hi: 'हम कहानी की किताबें पढ़ते हैं — उन्हें पहनते नहीं! क्या तुम ऐसी चीजें ढूंढ सकते हो जो वो पहन सकती है?',
                    es: '¡Leemos los libros de cuentos, no nos los ponemos! ¿Puedes encontrar cosas que pueda ponerse?',



                },
            },
            {
                id: 'c',
                text: { en: 'Hat, shoes, and book', hi: 'टोपी, जूते और किताब', es: 'Sombrero, zapatos y libro' },
                emoji: '🎩👟📖',
                qualityRank: 2,
                consequence: {
                    en: "Almost! The hat and shoes are clothes, but the book is for reading — not wearing.",
                    hi: 'लगभग! टोपी और जूते कपड़े हैं, लेकिन किताब पढ़ने के लिए है — पहनने के लिए नहीं।',
                    es: '¡Casi! El sombrero y los zapatos son ropa, pero el libro es para leer — no para ponérselo.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'Think: do we put this on our body?',
                hi: 'सोचो: क्या हम इसे अपने शरीर पर पहनते हैं?',
                es: 'Piensa: ¿nos ponemos esto en el cuerpo?',



            },
        },
        subSkill: 'LOGIC_SORTING',
        tags: ['sorting', 'concrete', 'clothes-vs-books'],
        optimalTimeSeconds: 15,
    },
    {
        id: 'lp-sort-35-003',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'image-choice',
        scenario: {
            setup: {
                en: 'Milo is sorting things on the table. Some are big and some are small.',
                hi: 'माइलो मेज़ पर चीजें छाँट रहा है। कुछ बड़ी हैं और कुछ छोटी।',
                es: 'Milo está clasificando cosas sobre la mesa. Algunas son grandes y otras son pequeñas.',



            },
            character: 'Milo',
            visualAsset: 'sorting-table',
        },
        challenge: {
            en: 'Which things are big?',
            hi: 'कौन सी चीजें बड़ी हैं?',
            es: '¿Cuáles son las cosas grandes?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Big drum', hi: 'बड़ा ढोल', es: 'Tambor grande' },
                emoji: '🥁',
                qualityRank: 0,
                consequence: {
                    en: 'The big drum is big! Well spotted — you found the right group!',
                    hi: 'बड़ा ढोल बड़ा है! बहुत अच्छा — तुमने सही समूह ढूंढा!',
                    es: '¡El tambor grande es grande! ¡Bien visto — encontraste el grupo correcto!',



                },
            },
            {
                id: 'b',
                text: { en: 'Tiny button', hi: 'छोटा बटन', es: 'Botón pequeño' },
                emoji: '🔘',
                qualityRank: 3,
                consequence: {
                    en: "That tiny button is very small! Look for something much bigger.",
                    hi: 'वह छोटा बटन बहुत छोटा है! कुछ बहुत बड़ा ढूंढो।',
                    es: '¡Ese botoncito es muy pequeño! Busca algo mucho más grande.',



                },
            },
            {
                id: 'c',
                text: { en: 'Small coin', hi: 'छोटा सिक्का', es: 'Moneda pequeña' },
                emoji: '🪙',
                qualityRank: 2,
                consequence: {
                    en: "A coin is small — not big. Try again: look for the BIG thing!",
                    hi: 'सिक्का छोटा है — बड़ा नहीं। फिर कोशिश करो: BIG चीज़ देखो!',
                    es: 'Una moneda es pequeña — no grande. ¡Inténtalo de nuevo: busca la cosa GRANDE!',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'Point to the biggest thing you can see!',
                hi: 'जो सबसे बड़ी चीज़ तुम देख सको उसे इंगित करो!',
                es: '¡Señala la cosa más grande que puedas ver!',



            },
        },
        subSkill: 'LOGIC_SORTING',
        tags: ['sorting', 'size', 'big-vs-small'],
        optimalTimeSeconds: 12,
    },
    // ── Ages 5-7 — drag-to-sort, 2 rules, land vs water animals ──────────────
    {
        id: 'lp-sort-57-001',
        ageBand: '5-7',
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: {
                en: 'Zara is making two groups: animals that live on land and animals that live in water. She has a dog, a fish, a frog, and a shark.',
                hi: 'ज़ारा दो समूह बना रही है: जमीन पर रहने वाले जानवर और पानी में रहने वाले। उसके पास एक कुत्ता, एक मछली, एक मेंढक और एक शार्क है।',
                es: 'Zara está haciendo dos grupos: animales que viven en tierra y animales que viven en el agua. Tiene un perro, un pez, una rana y un tiburón.',



            },
            character: 'Zara',
        },
        challenge: {
            en: 'The frog can live in both water AND on land. Which group should the frog go in?',
            hi: 'मेंढक पानी में और जमीन पर दोनों जगह रह सकता है। मेंढक किस समूह में जाना चाहिए?',
            es: 'La rana puede vivir tanto en el agua COMO en tierra. ¿En qué grupo debería ir la rana?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Both groups — frogs live in both places', hi: 'दोनों समूहों में — मेंढक दोनों जगह रहते हैं', es: 'Ambos grupos — las ranas viven en ambos lugares' },
                emoji: '🐸🌍💧',
                qualityRank: 0,
                consequence: {
                    en: 'Clever! Frogs are amphibians — they live both on land and in water. Some things can belong to two groups!',
                    hi: 'होशियार! मेंढक उभयचर हैं — वे जमीन और पानी दोनों में रहते हैं। कुछ चीजें दो समूहों में हो सकती हैं!',
                    es: '¡Inteligente! Las ranas son anfibios — viven tanto en tierra como en el agua. ¡Algunas cosas pueden pertenecer a dos grupos!',



                },
            },
            {
                id: 'b',
                text: { en: 'Land group only', hi: 'केवल जमीन समूह', es: 'Solo grupo de tierra' },
                emoji: '🐸🌍',
                qualityRank: 2,
                consequence: {
                    en: 'Frogs do live on land — but they also live in water! Think about where else frogs like to be.',
                    hi: 'मेंढक जमीन पर रहते हैं — लेकिन वे पानी में भी रहते हैं! सोचो मेंढक और कहाँ रहना पसंद करते हैं।',
                    es: 'Las ranas sí viven en tierra — ¡pero también viven en el agua! Piensa dónde más les gusta estar a las ranas.',



                },
            },
            {
                id: 'c',
                text: { en: 'Water group only', hi: 'केवल पानी समूह', es: 'Solo grupo de agua' },
                emoji: '🐸💧',
                qualityRank: 2,
                consequence: {
                    en: 'Frogs do swim in water — but they also hop on land! They belong in both groups.',
                    hi: 'मेंढक पानी में तैरते हैं — लेकिन वे जमीन पर भी उछलते हैं! वे दोनों समूहों में हैं।',
                    es: 'Las ranas sí nadan en el agua — ¡pero también saltan en tierra! Pertenecen a ambos grupos.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'Think about where you have seen frogs. In a pond? On grass? Both!',
                hi: 'सोचो तुमने मेंढक कहाँ देखे हैं। तालाब में? घास पर? दोनों!',
                es: '¡Piensa dónde has visto ranas. ¿En un estanque? ¿En la hierba? ¡En ambos!',



            },
        },
        subSkill: 'LOGIC_SORTING',
        tags: ['sorting', 'animals', 'land-water', 'exceptions'],
        optimalTimeSeconds: 20,
    },
    {
        id: "lp-sort-35-004",
        ageBand: "3-5",
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: { en: "A child hears a sorting group rule about sorting group practice. One fact is true and the child must choose the next step.", hi: "एक बच्चा sorting group practice के बारे में sorting group नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।", es: "Un niño escucha una regla de sorting group sobre sorting group practice. Un hecho es verdadero y debe elegir el siguiente paso." },
            character: "Bear",
            visualAsset: "bg/indoor/classroom/classroom_empty",
        },
        challenge: { en: "What should happen next?", hi: "अगला क्या होना चाहिए?", es: "¿Qué debe pasar después?" },
        choices: [
            {
                id: "a",
                text: { en: "Do the next logical step.", hi: "अगला तार्किक कदम करो।", es: "Haz el siguiente paso lógico." },
                emoji: "✅",
                qualityRank: 0,
                consequence: { en: "Yes — the rule says this is the next step for sorting group practice.", hi: "हाँ — नियम कहता है कि sorting group practice के लिए यह अगला कदम है।", es: "Sí — la regla dice que este es el siguiente paso para sorting group practice." },
            },
            {
                id: "b",
                text: { en: "Skip ahead too quickly.", hi: "बहुत जल्दी आगे बढ़ जाओ।", es: "Avanza demasiado rápido." },
                emoji: "⏳",
                qualityRank: 2,
                consequence: { en: "Skipping breaks the order the rule asked for.", hi: "कदम छोड़ने से नियम द्वारा माँगा गया क्रम टूट जाता है।", es: "Saltar pasos rompe el orden que pedía la regla." },
            },
            {
                id: "c",
                text: { en: "Choose a different action that does not match the rule.", hi: "ऐसी अलग क्रिया चुनो जो नियम से मेल नहीं खाती।", es: "Elige una acción diferente que no coincida con la regla." },
                emoji: "⚠️",
                qualityRank: 3,
                consequence: { en: "That answer ignores the rule and changes the result.", hi: "वह उत्तर नियम को नज़रअंदाज़ करता है और परिणाम बदल देता है।", es: "Esa respuesta ignora la regla y cambia el resultado." },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: { en: "Think about the rule in this sorting group question.", hi: "इस sorting group प्रश्न में नियम के बारे में सोचो।", es: "Piensa en la regla en esta pregunta de sorting group." },
        },
        subSkill: "LOGIC_SORTING",
        tags: ["sorting", "sorting-group"],
        optimalTimeSeconds: 15,
    },
    {
        id: "lp-sort-35-005",
        ageBand: "3-5",
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: { en: "A child hears a sorting group rule about sorting group practice. One fact is true and the child must choose the next step.", hi: "एक बच्चा sorting group practice के बारे में sorting group नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।", es: "Un niño escucha una regla de sorting group sobre sorting group practice. Un hecho es verdadero y debe elegir el siguiente paso." },
            character: "Bear",
            visualAsset: "bg/indoor/classroom/classroom_empty",
        },
        challenge: { en: "What should happen next?", hi: "अगला क्या होना चाहिए?", es: "¿Qué debe pasar después?" },
        choices: [
            {
                id: "a",
                text: { en: "Do the next logical step.", hi: "अगला तार्किक कदम करो।", es: "Haz el siguiente paso lógico." },
                emoji: "✅",
                qualityRank: 0,
                consequence: { en: "Yes — the rule says this is the next step for sorting group practice.", hi: "हाँ — नियम कहता है कि sorting group practice के लिए यह अगला कदम है।", es: "Sí — la regla dice que este es el siguiente paso para sorting group practice." },
            },
            {
                id: "b",
                text: { en: "Skip ahead too quickly.", hi: "बहुत जल्दी आगे बढ़ जाओ।", es: "Avanza demasiado rápido." },
                emoji: "⏳",
                qualityRank: 2,
                consequence: { en: "Skipping breaks the order the rule asked for.", hi: "कदम छोड़ने से नियम द्वारा माँगा गया क्रम टूट जाता है।", es: "Saltar pasos rompe el orden que pedía la regla." },
            },
            {
                id: "c",
                text: { en: "Choose a different action that does not match the rule.", hi: "ऐसी अलग क्रिया चुनो जो नियम से मेल नहीं खाती।", es: "Elige una acción diferente que no coincida con la regla." },
                emoji: "⚠️",
                qualityRank: 3,
                consequence: { en: "That answer ignores the rule and changes the result.", hi: "वह उत्तर नियम को नज़रअंदाज़ करता है और परिणाम बदल देता है।", es: "Esa respuesta ignora la regla y cambia el resultado." },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: { en: "Think about the rule in this sorting group question.", hi: "इस sorting group प्रश्न में नियम के बारे में सोचो।", es: "Piensa en la regla en esta pregunta de sorting group." },
        },
        subSkill: "LOGIC_SORTING",
        tags: ["sorting", "sorting-group"],
        optimalTimeSeconds: 15,
    },
];

export const logicSortingQuestions = applyPuzzleLocaleOverrides(
  baseLogicSortingQuestions,
  logicSortingQuestionsLocaleOverrides,
);

export default logicSortingQuestions;
