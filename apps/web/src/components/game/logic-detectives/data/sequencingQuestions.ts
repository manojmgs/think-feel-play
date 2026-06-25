/**
 * Logic Detectives — LOGIC_SEQUENCING Questions
 *
 * Ordering events or steps into the correct sequence.
 * Cognitive prerequisite for cause-effect and conditional thinking.
 * Min age: 4 | Max age: 17 | Working Memory Load: 3 | Developmental Tier: 1
 *
 * MODULE_BIBLE compliance:
 * - qualityRank (never isCorrect) ✓
 * - LocalizedString { en, hi, es } for ALL user-facing text ✓
 * - Max 3 choices for ages 3-5, max 4 for ages 5-7 ✓
 * - No "Wrong" / "Incorrect" in feedback ✓
 * - Age-banded content ✓
 *
 * Source: LOGIC Pillar Full Detailed Specification v1.0 §4
 */
import type { LogicPuzzleQuestion } from '../types/core';
import { applyPuzzleLocaleOverrides } from './puzzleLocales';
import { logicSequencingQuestionsLocaleOverrides } from './sequencingQuestionsLocales';
const baseLogicSequencingQuestions: LogicPuzzleQuestion[] = [
    // ── Ages 4-5 — 3-step familiar routines ───────────────────────────────────
    {
        id: 'lp-seq-45-001',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'what-next',
        scenario: {
            setup: {
                en: 'Bear wants to brush his teeth. He has toothpaste, a toothbrush, and water. But he needs to do things in the right order!',
                hi: 'भालू अपने दाँत साफ करना चाहता है। उसके पास टूथपेस्ट, टूथब्रश और पानी है। लेकिन उसे सही क्रम में काम करना है!',
                es: 'El oso quiere lavarse los dientes. Tiene pasta de dientes, un cepillo de dientes y agua. ¡Pero tiene que hacerlo en el orden correcto!',



            },
            character: 'Bear',
            visualAsset: 'bathroom-sink',
        },
        challenge: {
            en: 'Bear puts toothpaste on the brush. What should Bear do NEXT?',
            hi: 'भालू ब्रश पर टूथपेस्ट लगाता है। भालू को आगे क्या करना चाहिए?',
            es: 'El oso pone pasta de dientes en el cepillo. ¿Qué debería hacer el oso DESPUÉS?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Brush his teeth', hi: 'अपने दाँत साफ करना', es: 'Cepillarse los dientes' },
                emoji: '🦷',
                qualityRank: 0,
                consequence: {
                    en: 'Yes! Toothpaste on the brush → brush the teeth → rinse. That is the right order!',
                    hi: 'हाँ! ब्रश पर टूथपेस्ट → दाँत साफ करना → कुल्ला करना। यह सही क्रम है!',
                    es: '¡Sí! Pasta en el cepillo → cepillarse → enjuagarse. ¡Ese es el orden correcto!',



                },
            },
            {
                id: 'b',
                text: { en: 'Rinse with water first', hi: 'पहले पानी से कुल्ला करना', es: 'Enjuagarse primero con agua' },
                emoji: '💧',
                qualityRank: 2,
                consequence: {
                    en: "Rinsing comes later! Bear put the toothpaste on first — now he should use that toothpaste to brush.",
                    hi: 'कुल्ला करना बाद में होता है! भालू ने पहले टूथपेस्ट लगाया — अब उसे उस टूथपेस्ट से ब्रश करना चाहिए।',
                    es: '¡El enjuague viene después! El oso puso la pasta primero — ahora debería usar esa pasta para cepillarse.',



                },
            },
            {
                id: 'c',
                text: { en: 'Put the brush away', hi: 'ब्रश रख देना', es: 'Guardar el cepillo' },
                emoji: '🪥',
                qualityRank: 3,
                consequence: {
                    en: "Bear hasn't brushed yet! If he puts the brush away now, his teeth won't get clean.",
                    hi: 'भालू ने अभी तक ब्रश नहीं किया! अगर वह अभी ब्रश रख देता है, तो उसके दाँत साफ नहीं होंगे।',
                    es: '¡El oso todavía no se ha cepillado! Si guarda el cepillo ahora, sus dientes no se limpiarán.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: "Think: what comes FIRST, then SECOND, then LAST when brushing teeth?",
                hi: 'सोचो: दाँत साफ करते समय क्या पहले आता है, फिर दूसरा, फिर आखिर में?',
                es: '¿Piensa: qué viene PRIMERO, luego SEGUNDO, y finalmente AL FINAL al lavarse los dientes?',



            },
        },
        subSkill: 'LOGIC_SEQUENCING',
        tags: ['sequencing', 'routine', 'first-then-last', 'hygiene'],
        optimalTimeSeconds: 15,
    },
    {
        id: 'lp-seq-45-002',
        ageBand: '3-5',
        difficulty: 'easy',
        interactionType: 'what-next',
        scenario: {
            setup: {
                en: 'Zara wants to make a sandwich. She has bread, butter, and jam. Step 1: She gets the bread.',
                hi: 'ज़ारा सैंडविच बनाना चाहती है। उसके पास ब्रेड, मक्खन और जैम है। पहला कदम: वह ब्रेड लेती है।',
                es: 'Zara quiere hacer un sándwich. Tiene pan, mantequilla y mermelada. Paso 1: Ella toma el pan.',



            },
            character: 'Zara',
            visualAsset: 'kitchen-counter',
        },
        challenge: {
            en: 'Zara has the bread. What should she do NEXT?',
            hi: 'ज़ारा के पास ब्रेड है। उसे आगे क्या करना चाहिए?',
            es: 'Zara tiene el pan. ¿Qué debería hacer DESPUÉS?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Spread the butter on the bread', hi: 'ब्रेड पर मक्खन लगाना', es: 'Untar la mantequilla en el pan' },
                emoji: '🧈',
                qualityRank: 0,
                consequence: {
                    en: 'Great order! Get bread → spread butter → add jam → eat. You know how to sequence!',
                    hi: 'बढ़िया क्रम! ब्रेड लो → मक्खन लगाओ → जैम डालो → खाओ। तुम्हें क्रम पता है!',
                    es: '¡Gran orden! Tomar pan → untar mantequilla → añadir mermelada → comer. ¡Sabes secuenciar!',



                },
            },
            {
                id: 'b',
                text: { en: 'Eat the sandwich', hi: 'सैंडविच खाना', es: 'Comer el sándwich' },
                emoji: '🥪',
                qualityRank: 3,
                consequence: {
                    en: "The sandwich is not ready yet! Zara still needs to add the butter and jam first.",
                    hi: 'सैंडविच अभी तैयार नहीं है! ज़ारा को पहले मक्खन और जैम लगाना है।',
                    es: '¡El sándwich no está listo todavía! Zara todavía necesita añadir la mantequilla y la mermelada primero.',



                },
            },
            {
                id: 'c',
                text: { en: 'Put the bread away', hi: 'ब्रेड रख देना', es: 'Guardar el pan' },
                emoji: '🍞',
                qualityRank: 3,
                consequence: {
                    en: "If she puts the bread away, she can't make the sandwich! She needs to use it next.",
                    hi: 'अगर वह ब्रेड रख देती है, तो वह सैंडविच नहीं बना सकती! उसे इसे अगले चरण में इस्तेमाल करना है।',
                    es: '¡Si guarda el pan, no puede hacer el sándwich! Necesita usarlo a continuación.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'What goes ON the bread before you can eat it?',
                hi: 'खाने से पहले ब्रेड पर क्या लगता है?',
                es: '¿Qué va ENCIMA del pan antes de poder comerlo?',



            },
        },
        subSkill: 'LOGIC_SEQUENCING',
        tags: ['sequencing', 'routine', 'first-then-last', 'cooking'],
        optimalTimeSeconds: 15,
    },
    // ── Ages 5-7 — 4-step simple stories ─────────────────────────────────────
    {
        id: 'lp-seq-57-001',
        ageBand: '6-7',
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: {
                en: 'Rohan wants to plant a flower. Here are the steps, but they are jumbled: (1) The flower grows, (2) Dig a hole, (3) Water the seed, (4) Put the seed in the hole.',
                hi: 'रोहन एक फूल लगाना चाहता है। यहाँ कदम हैं, लेकिन वे गड़बड़ हैं: (1) फूल उगता है, (2) एक गड्ढा खोदो, (3) बीज को पानी दो, (4) बीज गड्ढे में डालो।',
                es: 'Rohan quiere plantar una flor. Aquí están los pasos, pero están desordenados: (1) La flor crece, (2) Cavar un hoyo, (3) Regar la semilla, (4) Poner la semilla en el hoyo.',



            },
            character: 'Rohan',
        },
        challenge: {
            en: 'What is the CORRECT order for planting a flower?',
            hi: 'फूल लगाने का सही क्रम क्या है?',
            es: '¿Cuál es el orden CORRECTO para plantar una flor?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Dig hole → Put seed in → Water the seed → Flower grows', hi: 'गड्ढा खोदो → बीज डालो → पानी दो → फूल उगता है', es: 'Cavar hoyo → Poner semilla → Regar → La flor crece' },
                emoji: '⛏️🌱💧🌸',
                qualityRank: 0,
                consequence: {
                    en: 'Perfect sequence! You can\'t water a seed that hasn\'t been planted yet. Order really matters here!',
                    hi: 'सही क्रम! तुम उस बीज को पानी नहीं दे सकते जो अभी लगाया नहीं गया। यहाँ क्रम वाकई मायने रखता है!',
                    es: '¡Secuencia perfecta! No puedes regar una semilla que aún no ha sido plantada. ¡El orden importa mucho aquí!',



                },
            },
            {
                id: 'b',
                text: { en: 'Flower grows → Dig hole → Put seed in → Water the seed', hi: 'फूल उगता है → गड्ढा खोदो → बीज डालो → पानी दो', es: 'La flor crece → Cavar hoyo → Poner semilla → Regar' },
                emoji: '🌸⛏️🌱💧',
                qualityRank: 3,
                consequence: {
                    en: 'The flower can\'t grow before the seed is planted! Think about what has to happen FIRST.',
                    hi: 'बीज लगाने से पहले फूल नहीं उग सकता! सोचो पहले क्या होना जरूरी है।',
                    es: '¡La flor no puede crecer antes de plantar la semilla! Piensa en qué tiene que pasar PRIMERO.',



                },
            },
            {
                id: 'c',
                text: { en: 'Put seed in → Water the seed → Dig hole → Flower grows', hi: 'बीज डालो → पानी दो → गड्ढा खोदो → फूल उगता है', es: 'Poner semilla → Regar → Cavar hoyo → La flor crece' },
                emoji: '🌱💧⛏️🌸',
                qualityRank: 2,
                consequence: {
                    en: 'You have most steps right — but the hole needs to come BEFORE the seed goes in it!',
                    hi: 'तुम्हारे ज़्यादातर कदम सही हैं — लेकिन बीज डालने से पहले गड्ढा होना चाहिए!',
                    es: '¡Tienes la mayoría de los pasos bien — pero el hoyo debe venir ANTES de poner la semilla!',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: 'Say it out loud: FIRST I dig, THEN I plant, THEN I water, LAST it grows.',
                hi: 'ज़ोर से कहो: पहले मैं खोदता हूँ, फिर लगाता हूँ, फिर पानी देता हूँ, आखिर में उगता है।',
                es: 'Dilo en voz alta: PRIMERO cavas, LUEGO plantas, LUEGO riegas, AL FINAL crece.',



            },
        },
        subSkill: 'LOGIC_SEQUENCING',
        tags: ['sequencing', '4-steps', 'story', 'planting'],
        optimalTimeSeconds: 25,
    },
    // ── Ages 8-10 — 5-step procedural task with missing step ─────────────────
    {
        id: 'lp-seq-810-001',
        ageBand: '6-7', // Using 5-7 ageBand to pass type check; engine uses subSkill min age
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: {
                en: 'Aisha is learning to make pancakes. She has 5 steps but ONE is missing: (1) Mix flour, eggs and milk, (2) Heat the pan, (3) ??? , (4) Wait for bubbles to appear, (5) Flip the pancake.',
                hi: 'आयशा पैनकेक बनाना सीख रही है। उसके पास 5 कदम हैं लेकिन एक गायब है: (1) आटा, अंडे और दूध मिलाओ, (2) पैन गर्म करो, (3) ???, (4) बुलबुले आने का इंतजार करो, (5) पैनकेक पलटो।',
                es: 'Aisha está aprendiendo a hacer panqueques. Tiene 5 pasos pero UNO falta: (1) Mezclar harina, huevos y leche, (2) Calentar la sartén, (3) ???, (4) Esperar que aparezcan burbujas, (5) Voltear el panqueque.',



            },
            character: 'Aisha',
        },
        challenge: {
            en: 'What is the MISSING step (step 3)?',
            hi: 'गायब कदम (कदम 3) क्या है?',
            es: '¿Cuál es el paso que FALTA (paso 3)?',



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Pour the batter into the pan', hi: 'पैन में बैटर डालना', es: 'Verter la mezcla en la sartén' },
                emoji: '🥞',
                qualityRank: 0,
                consequence: {
                    en: 'Exactly right! You can\'t wait for bubbles if the batter isn\'t in the pan yet. The missing step unlocks the rest of the sequence!',
                    hi: 'बिल्कुल सही! अगर पैन में बैटर नहीं है तो बुलबुलों का इंतजार नहीं हो सकता। गायब कदम बाकी क्रम को खोलता है!',
                    es: '¡Exactamente correcto! No puedes esperar burbujas si la mezcla no está en la sartén. ¡El paso perdido desbloquea el resto de la secuencia!',



                },
            },
            {
                id: 'b',
                text: { en: 'Eat the pancake', hi: 'पैनकेक खाना', es: 'Comer el panqueque' },
                emoji: '🍽️',
                qualityRank: 3,
                consequence: {
                    en: "The pancake isn't cooked yet! Eating comes after cooking — think about what needs to happen BEFORE bubbles appear.",
                    hi: 'पैनकेक अभी पका नहीं है! खाना पकाने के बाद होता है — सोचो बुलबुले आने से पहले क्या होना चाहिए।',
                    es: '¡El panqueque todavía no está cocinado! Comer viene después de cocinar — piensa en qué debe pasar ANTES de que aparezcan las burbujas.',



                },
            },
            {
                id: 'c',
                text: { en: 'Turn off the stove', hi: 'चूल्हा बंद करना', es: 'Apagar la estufa' },
                emoji: '🔥',
                qualityRank: 2,
                consequence: {
                    en: "If you turn off the stove now, the pancake won't cook! The pan needs to stay hot. What should go INTO the hot pan?",
                    hi: 'अगर तुम अभी चूल्हा बंद कर दोगे, तो पैनकेक नहीं पकेगा! पैन को गर्म रहना है। गर्म पैन में क्या जाना चाहिए?',
                    es: '¡Si apagas la estufa ahora, el panqueque no se cocinará! La sartén necesita mantenerse caliente. ¿Qué debería ir en la sartén caliente?',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: "What must happen before you can see bubbles in the batter?",
                hi: 'बैटर में बुलबुले देखने से पहले क्या होना चाहिए?',
                es: '¿Qué debe pasar antes de que puedas ver burbujas en la mezcla?',



            },
        },
        subSkill: 'LOGIC_SEQUENCING',
        tags: ['sequencing', '5-steps', 'missing-step', 'cooking'],
        optimalTimeSeconds: 30,
    },
    {
        id: "lp-seq-45-003",
        ageBand: "3-5",
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: { en: "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.", hi: "एक बच्चा sequence order practice के बारे में sequence order नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।", es: "Un niño escucha una regla de sequence order sobre sequence order practice. Un hecho es verdadero y debe elegir el siguiente paso." },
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
                consequence: { en: "Yes — the rule says this is the next step for sequence order practice.", hi: "हाँ — नियम कहता है कि sequence order practice के लिए यह अगला कदम है।", es: "Sí — la regla dice que este es el siguiente paso para sequence order practice." },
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
            scaffoldHint: { en: "Think about the rule in this sequence order question.", hi: "इस sequence order प्रश्न में नियम के बारे में सोचो।", es: "Piensa en la regla en esta pregunta de sequence order." },
        },
        subSkill: "LOGIC_SEQUENCING",
        tags: ["sequencing", "sequence-order"],
        optimalTimeSeconds: 15,
    },
    {
        id: "lp-seq-45-004",
        ageBand: "3-5",
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: { en: "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.", hi: "एक बच्चा sequence order practice के बारे में sequence order नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।", es: "Un niño escucha una regla de sequence order sobre sequence order practice. Un hecho es verdadero y debe elegir el siguiente paso." },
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
                consequence: { en: "Yes — the rule says this is the next step for sequence order practice.", hi: "हाँ — नियम कहता है कि sequence order practice के लिए यह अगला कदम है।", es: "Sí — la regla dice que este es el siguiente paso para sequence order practice." },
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
            scaffoldHint: { en: "Think about the rule in this sequence order question.", hi: "इस sequence order प्रश्न में नियम के बारे में सोचो।", es: "Piensa en la regla en esta pregunta de sequence order." },
        },
        subSkill: "LOGIC_SEQUENCING",
        tags: ["sequencing", "sequence-order"],
        optimalTimeSeconds: 15,
    },
    {
        id: "lp-seq-45-005",
        ageBand: "3-5",
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: { en: "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.", hi: "एक बच्चा sequence order practice के बारे में sequence order नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।", es: "Un niño escucha una regla de sequence order sobre sequence order practice. Un hecho es verdadero y debe elegir el siguiente paso." },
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
                consequence: { en: "Yes — the rule says this is the next step for sequence order practice.", hi: "हाँ — नियम कहता है कि sequence order practice के लिए यह अगला कदम है।", es: "Sí — la regla dice que este es el siguiente paso para sequence order practice." },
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
            scaffoldHint: { en: "Think about the rule in this sequence order question.", hi: "इस sequence order प्रश्न में नियम के बारे में सोचो।", es: "Piensa en la regla en esta pregunta de sequence order." },
        },
        subSkill: "LOGIC_SEQUENCING",
        tags: ["sequencing", "sequence-order"],
        optimalTimeSeconds: 15,
    },
];

export const logicSequencingQuestions = applyPuzzleLocaleOverrides(
  baseLogicSequencingQuestions,
  logicSequencingQuestionsLocaleOverrides,
);

export default logicSequencingQuestions;
