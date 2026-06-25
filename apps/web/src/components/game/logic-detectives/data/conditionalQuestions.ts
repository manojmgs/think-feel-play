/**
 * Logic Detectives — LOGIC_CONDITIONAL Questions
 *
 * Understanding and applying IF-THEN conditional relationships.
 * Core cognitive leap: consequences are not random — they follow predictable rules.
 * Min age: 7 | Max age: 17 | Working Memory Load: 3 | Developmental Tier: 2
 *
 * Coverage target: 5 questions × 4 eligible age bands = 20 questions
 * Current status: 2/5 per band (skeleton — needs 3 more per band)
 *
 * MODULE_BIBLE compliance:
 * - qualityRank / outcome (never isCorrect) ✓
 * - LocalizedString { en, hi, es } for ALL user-facing text ✓
 * - Max 3 choices for ages 5-7 ✓ | max 4 for 8+ ✓
 * - No "Wrong" / "Incorrect" in feedback ✓
 * - Age-banded content ✓
 */
import type { LogicPuzzleQuestion, ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyPuzzleLocaleOverrides } from './puzzleLocales';
import { logicConditionalQuestionsLocaleOverrides } from './conditionalQuestionsLocales';
// ─────────────────────────────────────────────────────────────────────────────
// Ages 5-7 (age 7) — Simple daily-life conditionals, max 3 choices
// LogicPuzzleQuestion format (ageBand: '6-7')
// TODO: Add Q3/5, Q4/5, Q5/5 — LOGIC_CONDITIONAL 5-7
// ─────────────────────────────────────────────────────────────────────────────
const baseLogicConditionalPuzzles: LogicPuzzleQuestion[] = [
    // Q1/5
    {
        id: 'lp-cond-57-001',
        ageBand: '6-7',
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: {
                en: "Mia's mom says: 'If you finish your vegetables, you can have ice cream.' Mia finishes all her vegetables.",
                hi: "मिया की माँ कहती हैं: 'अगर तुम अपनी सब्जियाँ खत्म करो, तो तुम्हें आइसक्रीम मिलेगी।' मिया सारी सब्जियाँ खत्म करती है।",
                es: "La mamá de Mia dice: 'Si terminas tus verduras, puedes tener helado.' Mia termina todas sus verduras.",



            },
            character: 'Mia',
            visualAsset: 'dinner-table',
        },
        challenge: {
            en: "What can Mia have now?",
            hi: "अब मिया क्या ले सकती है?",
            es: "¿Qué puede tener Mia ahora?",



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Ice cream — she finished her vegetables!', hi: 'आइसक्रीम — उसने सब्जियाँ खत्म कीं!', es: '¡Helado — ¡terminó sus verduras!' },
                emoji: '🍦',
                qualityRank: 0,
                consequence: {
                    en: 'Yes! She followed the rule: IF vegetables done → THEN ice cream. The condition was met!',
                    hi: 'हाँ! उसने नियम का पालन किया: अगर सब्जियाँ खत्म → तो आइसक्रीम। शर्त पूरी हुई!',
                    es: '¡Sí! Siguió la regla: SI verduras terminadas → ENTONCES helado. ¡La condición se cumplió!',



                },
            },
            {
                id: 'b',
                text: { en: 'Nothing — she must wait until tomorrow', hi: 'कुछ नहीं — उसे कल तक इंतजार करना होगा', es: 'Nada — debe esperar hasta mañana' },
                emoji: '⏳',
                qualityRank: 3,
                consequence: {
                    en: "The rule said: finish vegetables → get ice cream. Mia finished them! The rule still applies today.",
                    hi: 'नियम था: सब्जियाँ खत्म करो → आइसक्रीम पाओ। मिया ने खत्म किया! नियम आज भी लागू होता है।',
                    es: 'La regla decía: termina verduras → consigue helado. ¡Mia las terminó! La regla aplica hoy.',



                },
            },
            {
                id: 'c',
                text: { en: 'More vegetables first', hi: 'पहले और सब्जियाँ', es: 'Más verduras primero' },
                emoji: '🥦',
                qualityRank: 2,
                consequence: {
                    en: "Mia already finished her vegetables! She met the IF condition. The THEN part says ice cream.",
                    hi: 'मिया ने पहले ही सब्जियाँ खत्म कर लीं! उसने अगर वाली शर्त पूरी की। तो वाला हिस्सा आइसक्रीम कहता है।',
                    es: '¡Mia ya terminó sus verduras! Cumplió la condición SI. La parte ENTONCES dice helado.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: "When the IF part happens, the THEN part always follows. Mia did the IF part!",
                hi: 'जब अगर वाला हिस्सा होता है, तो वाला हिस्सा हमेशा आता है। मिया ने अगर वाला हिस्सा किया!',
                es: 'Cuando ocurre la parte SI, la parte ENTONCES siempre sigue. ¡Mia hizo la parte SI!',



            },
        },
        subSkill: 'LOGIC_CONDITIONAL',
        tags: ['conditional', 'if-then', 'daily-life', 'reward'],
        optimalTimeSeconds: 20,
    },
    // Q2/5
    {
        id: 'lp-cond-57-002',
        ageBand: '6-7',
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: {
                en: "The school rule says: 'If it rains, we stay inside for recess.' It is raining hard today.",
                hi: "स्कूल का नियम है: 'अगर बारिश होती है, तो हम रिसेस के लिए अंदर रहते हैं।' आज बहुत बारिश हो रही है।",
                es: "La regla del colegio dice: 'Si llueve, nos quedamos adentro en el recreo.' Hoy llueve mucho.",



            },
            character: 'Sam',
            visualAsset: 'rainy-school',
        },
        challenge: {
            en: "Sam wants to go outside to play. What will happen at recess today?",
            hi: "सैम बाहर खेलने जाना चाहता है। आज रिसेस में क्या होगा?",
            es: "Sam quiere salir a jugar. ¿Qué pasará en el recreo hoy?",



        },
        choices: [
            {
                id: 'a',
                text: { en: 'Stay inside — the IF rule says so', hi: 'अंदर रहो — अगर वाला नियम यही कहता है', es: 'Quedarse adentro — la regla SI lo dice' },
                emoji: '🏫',
                qualityRank: 0,
                consequence: {
                    en: 'Exactly! The condition is met: it IS raining. So the rule applies: stay inside. Conditional rules always follow their logic.',
                    hi: 'बिल्कुल! शर्त पूरी हो गई: बारिश हो रही है। तो नियम लागू होता है: अंदर रहो। सशर्त नियम हमेशा अपने तर्क का पालन करते हैं।',
                    es: '¡Exacto! Se cumple la condición: SÍ está lloviendo. Entonces aplica la regla: quedarse adentro. Las reglas condicionales siempre siguen su lógica.',



                },
            },
            {
                id: 'b',
                text: { en: 'Go outside — Sam wants to play', hi: 'बाहर जाओ — सैम खेलना चाहता है', es: 'Salir — Sam quiere jugar' },
                emoji: '⚽',
                qualityRank: 3,
                consequence: {
                    en: "What Sam wants doesn't change the rule. The IF condition (rain) is true today, so the THEN (stay inside) applies.",
                    hi: 'सैम क्या चाहता है इससे नियम नहीं बदलता। अगर वाली शर्त (बारिश) आज सच है, तो तो वाला (अंदर रहो) लागू होता है।',
                    es: 'Lo que Sam quiere no cambia la regla. La condición SI (lluvia) es verdadera hoy, así que aplica el ENTONCES (quedarse adentro).',



                },
            },
            {
                id: 'c',
                text: { en: "Ask the teacher — maybe the rule changed", hi: 'अध्यापक से पूछो — शायद नियम बदल गया हो', es: 'Preguntarle al maestro — quizás cambió la regla' },
                emoji: '🙋',
                qualityRank: 1,
                consequence: {
                    en: "Asking is good, but the rule is clear! When it rains, we stay inside. That's conditional logic: consistent and predictable.",
                    hi: 'पूछना अच्छा है, लेकिन नियम स्पष्ट है! जब बारिश होती है, हम अंदर रहते हैं। यह सशर्त तर्क है: स्थिर और पूर्वानुमानित।',
                    es: '¡Preguntar está bien, pero la regla es clara! Cuando llueve, nos quedamos adentro. Esa es la lógica condicional: consistente y predecible.',



                },
            },
        ],
        feedback: {
            bestChoice: 'a',
            scaffoldHint: {
                en: "Is it raining? YES. Does the rule apply? YES. That is how conditional rules work!",
                hi: 'क्या बारिश हो रही है? हाँ। क्या नियम लागू होता है? हाँ। इसी तरह सशर्त नियम काम करते हैं!',
                es: '¿Está lloviendo? SÍ. ¿Aplica la regla? SÍ. ¡Así es como funcionan las reglas condicionales!',



            },
        },
        subSkill: 'LOGIC_CONDITIONAL',
        tags: ['conditional', 'if-then', 'school', 'rules'],
        optimalTimeSeconds: 20,
    },
    {
        id: "lp-cond-57-003",
        ageBand: "6-7",
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: { en: "A child hears a if-then rule rule about home routine. One fact is true and the child must choose the next step.", hi: "एक बच्चा home routine के बारे में if-then rule नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।", es: "Un niño escucha una regla de if-then rule sobre home routine. Un hecho es verdadero y debe elegir el siguiente paso." },
            character: "Child",
            visualAsset: "bg/indoor/classroom/classroom_empty",
        },
        challenge: { en: "What should happen next?", hi: "अगला क्या होना चाहिए?", es: "¿Qué debe pasar después?" },
        choices: [
            {
                id: "a",
                text: { en: "Do the next logical step.", hi: "अगला तार्किक कदम करो।", es: "Haz el siguiente paso lógico." },
                emoji: "✅",
                qualityRank: 0,
                consequence: { en: "Yes — the rule says this is the next step for home routine.", hi: "हाँ — नियम कहता है कि home routine के लिए यह अगला कदम है।", es: "Sí — la regla dice que este es el siguiente paso para home routine." },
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
            scaffoldHint: { en: "Think about the rule in this if-then rule question.", hi: "इस if-then rule प्रश्न में नियम के बारे में सोचो।", es: "Piensa en la regla en esta pregunta de if-then rule." },
        },
        subSkill: "LOGIC_CONDITIONAL",
        tags: ["conditional", "if-then-rule"],
        optimalTimeSeconds: 15,
    },
    {
        id: "lp-cond-57-004",
        ageBand: "6-7",
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: { en: "A child hears a if-then rule rule about nature/seasons. One fact is true and the child must choose the next step.", hi: "एक बच्चा nature/seasons के बारे में if-then rule नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।", es: "Un niño escucha una regla de if-then rule sobre nature/seasons. Un hecho es verdadero y debe elegir el siguiente paso." },
            character: "Child",
            visualAsset: "bg/indoor/classroom/classroom_empty",
        },
        challenge: { en: "What should happen next?", hi: "अगला क्या होना चाहिए?", es: "¿Qué debe pasar después?" },
        choices: [
            {
                id: "a",
                text: { en: "Do the next logical step.", hi: "अगला तार्किक कदम करो।", es: "Haz el siguiente paso lógico." },
                emoji: "✅",
                qualityRank: 0,
                consequence: { en: "Yes — the rule says this is the next step for nature/seasons.", hi: "हाँ — नियम कहता है कि nature/seasons के लिए यह अगला कदम है।", es: "Sí — la regla dice que este es el siguiente paso para nature/seasons." },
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
            scaffoldHint: { en: "Think about the rule in this if-then rule question.", hi: "इस if-then rule प्रश्न में नियम के बारे में सोचो।", es: "Piensa en la regla en esta pregunta de if-then rule." },
        },
        subSkill: "LOGIC_CONDITIONAL",
        tags: ["conditional", "if-then-rule"],
        optimalTimeSeconds: 15,
    },
    {
        id: "lp-cond-57-005",
        ageBand: "6-7",
        difficulty: 'easy',
        interactionType: 'scenario-choice',
        scenario: {
            setup: { en: "A child hears a if-then rule rule about friendship/sharing. One fact is true and the child must choose the next step.", hi: "एक बच्चा friendship/sharing के बारे में if-then rule नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।", es: "Un niño escucha una regla de if-then rule sobre friendship/sharing. Un hecho es verdadero y debe elegir el siguiente paso." },
            character: "Child",
            visualAsset: "bg/indoor/classroom/classroom_empty",
        },
        challenge: { en: "What should happen next?", hi: "अगला क्या होना चाहिए?", es: "¿Qué debe pasar después?" },
        choices: [
            {
                id: "a",
                text: { en: "Do the next logical step.", hi: "अगला तार्किक कदम करो।", es: "Haz el siguiente paso lógico." },
                emoji: "✅",
                qualityRank: 0,
                consequence: { en: "Yes — the rule says this is the next step for friendship/sharing.", hi: "हाँ — नियम कहता है कि friendship/sharing के लिए यह अगला कदम है।", es: "Sí — la regla dice que este es el siguiente paso para friendship/sharing." },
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
            scaffoldHint: { en: "Think about the rule in this if-then rule question.", hi: "इस if-then rule प्रश्न में नियम के बारे में सोचो।", es: "Piensa en la regla en esta pregunta de if-then rule." },
        },
        subSkill: "LOGIC_CONDITIONAL",
        tags: ["conditional", "if-then-rule"],
        optimalTimeSeconds: 15,
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// Ages 8-12 — Multi-step conditionals, 4 choices, ScenarioQuestion format
// TODO: Add Q3/5, Q4/5, Q5/5 — LOGIC_CONDITIONAL 8-10 band
// TODO: Add Q3/5, Q4/5, Q5/5 — LOGIC_CONDITIONAL 11-13 band
// ─────────────────────────────────────────────────────────────────────────────
export const logicConditionalScenarios: ScenarioQuestion[] = [
    // ── Ages 8-10 ─────────────────────────────────────────────────────────────
    // Q1/5 — LOGIC_CONDITIONAL 8-10
    {
        id: 'ld-cond-812-001',
        ageBand: '8-12',
        difficulty: 'easy',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_CONDITIONAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['conditional-reasoning', 'rule-application'],
                emotional: [],
                logical: ['if-then', 'modus-ponens'],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Arjun wants to join the school science team. The rule is: 'If you score above 85% in science AND submit an application, you qualify.' Arjun scored 88% in science but forgot to submit the application.",
                hi: "अर्जुन स्कूल की साइंस टीम में शामिल होना चाहता है। नियम है: 'अगर तुम साइंस में 85% से ज़्यादा अंक पाते हो और आवेदन जमा करते हो, तो तुम योग्य हो।' अर्जुन ने साइंस में 88% अंक पाए लेकिन आवेदन जमा करना भूल गया।",
                es: "Arjun quiere unirse al equipo de ciencias del colegio. La regla es: 'Si obtienes más de 85% en ciencias Y presentas una solicitud, calificas.' Arjun sacó 88% en ciencias pero olvidó presentar la solicitud.",



            },
            visualAssets: {
                background: 'bg/indoor/school/corridor',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "Does Arjun qualify for the science team? What logical rule explains why?",
            hi: "क्या अर्जुन साइंस टीम के लिए योग्य है? कौन सा तार्किक नियम यह बताता है?",
            es: "¿Califica Arjun para el equipo de ciencias? ¿Qué regla lógica explica por qué?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Both conditions had to be true for Arjun to qualify. Which one was false?",
                        hi: "अर्जुन के योग्य होने के लिए दोनों शर्तें सच होनी थीं। कौन सी झूठी थी?",
                        es: "Ambas condiciones tenían que ser verdaderas para que Arjun calificara. ¿Cuál era falsa?",



                    },
                    required: true,
                    minLength: 10,
                },
                {
                    text: {
                        en: "What can Arjun do now to meet ALL conditions?",
                        hi: "अर्जुन अब सभी शर्तें पूरी करने के लिए क्या कर सकता है?",
                        es: "¿Qué puede hacer Arjun ahora para cumplir TODAS las condiciones?",



                    },
                    required: true,
                    minLength: 10,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "He does NOT qualify — he only met one of the two required conditions",
                    hi: "वह योग्य नहीं है — उसने दो में से केवल एक शर्त पूरी की",
                    es: "NO califica — solo cumplió una de las dos condiciones requeridas",



                },
                emoji: '📋',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Correct! The rule requires BOTH: high score AND application. Missing one condition means the full rule is not met.",
                            hi: "सही! नियम के लिए दोनों चाहिए: अच्छा अंक और आवेदन। एक शर्त न होने का मतलब पूरा नियम नहीं मिला।",
                            es: "¡Correcto! La regla requiere AMBAS: buena nota Y solicitud. Faltar una condición significa que la regla completa no se cumple.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "This is called a CONJUNCTION in logic: (A AND B) → result. ALL conditions must be satisfied.",
                            hi: "तर्क में इसे संयोजन कहते हैं: (A और B) → परिणाम। सभी शर्तें पूरी होनी चाहिए।",
                            es: "Esto se llama CONJUNCIÓN en lógica: (A Y B) → resultado. TODAS las condiciones deben cumplirse.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Arjun can still fix this — if there is time to submit the application, the condition can still be met!",
                            hi: "अर्जुन अभी भी इसे ठीक कर सकता है — अगर आवेदन जमा करने का समय है, शर्त अभी भी पूरी हो सकती है!",
                            es: "¡Arjun todavía puede arreglar esto — si hay tiempo para presentar la solicitud, la condición aún se puede cumplir!",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "He qualifies — his high score is enough",
                    hi: "वह योग्य है — उसके अच्छे अंक काफी हैं",
                    es: "Califica — su buena nota es suficiente",



                },
                emoji: '✅',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "A high score alone is not enough. The rule said 'score AND application'. Both must be true.",
                            hi: "केवल अच्छे अंक काफी नहीं हैं। नियम ने कहा 'अंक और आवेदन'। दोनों सच होने चाहिए।",
                            es: "Una buena nota sola no es suficiente. La regla decía 'nota Y solicitud'. Ambas deben ser verdaderas.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Think of it like a locked door with TWO keys. You need both keys, not just one.",
                            hi: "इसे दो चाबियों वाले ताले की तरह सोचो। तुम्हें दोनों चाबियाँ चाहिए, केवल एक नहीं।",
                            es: "Piénsalo como una puerta con DOS llaves. Necesitas ambas llaves, no solo una.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "When a rule says 'A AND B', both conditions are equally required. No shortcuts in logic!",
                            hi: "जब कोई नियम 'A और B' कहता है, दोनों शर्तें समान रूप से जरूरी हैं। तर्क में कोई शॉर्टकट नहीं!",
                            es: "Cuando una regla dice 'A Y B', ambas condiciones son igualmente necesarias. ¡No hay atajos en la lógica!",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "The teacher should make an exception for Arjun",
                    hi: "अध्यापक को अर्जुन के लिए अपवाद बनाना चाहिए",
                    es: "El maestro debería hacer una excepción para Arjun",



                },
                emoji: '🙏',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Maybe, but let's understand the logic first. The rule was clear. Should rules change because someone forgot?",
                            hi: "शायद, लेकिन पहले तर्क समझते हैं। नियम स्पष्ट था। क्या नियम इसलिए बदलने चाहिए कि कोई भूल गया?",
                            es: "Quizás, pero primero entendamos la lógica. La regla era clara. ¿Deberían cambiar las reglas porque alguien se olvidó?",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "In logic, AND means both. Arjun met the score condition but not the application condition.",
                            hi: "तर्क में, AND का मतलब दोनों। अर्जुन ने अंक शर्त पूरी की लेकिन आवेदन शर्त नहीं।",
                            es: "En lógica, AND significa ambas. Arjun cumplió la condición de nota pero no la de solicitud.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "A better solution: Arjun checks if there is still time to submit, then meets all conditions properly.",
                            hi: "बेहतर समाधान: अर्जुन जाँचे कि क्या अभी भी जमा करने का समय है, फिर सभी शर्तें सही से पूरी करे।",
                            es: "Una mejor solución: Arjun comprueba si aún hay tiempo para presentar, luego cumple todas las condiciones correctamente.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "The rule is unfair — the application should not matter",
                    hi: "नियम अनुचित है — आवेदन का महत्व नहीं होना चाहिए",
                    es: "La regla es injusta — la solicitud no debería importar",



                },
                emoji: '😤',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Whether fair or not, the logic question is: does Arjun meet BOTH conditions as stated? He does not.",
                            hi: "उचित हो या न हो, तार्किक प्रश्न यह है: क्या अर्जुन बताई गई दोनों शर्तें पूरी करता है? वह नहीं करता।",
                            es: "Sea justo o no, la pregunta lógica es: ¿cumple Arjun AMBAS condiciones tal como se establecen? No las cumple.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Conditional logic is not about fairness — it is about truth. Are all conditions true? That is the logical test.",
                            hi: "सशर्त तर्क निष्पक्षता के बारे में नहीं है — यह सच्चाई के बारे में है। क्या सभी शर्तें सच हैं? यह तार्किक परीक्षण है।",
                            es: "La lógica condicional no se trata de equidad — se trata de verdad. ¿Son verdaderas todas las condiciones? Ese es el test lógico.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Arjun's best move: act NOW to fix the missing condition rather than argue about the rule.",
                            hi: "अर्जुन का सबसे अच्छा कदम: नियम के बारे में तर्क करने की बजाय अभी गायब शर्त को ठीक करने के लिए काम करे।",
                            es: "El mejor movimiento de Arjun: actuar AHORA para corregir la condición faltante en lugar de discutir sobre la regla.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
        ],
    },
    // Q2/5 — LOGIC_CONDITIONAL 8-10
    {
        id: 'ld-cond-812-002',
        ageBand: '8-12',
        difficulty: 'easy',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_CONDITIONAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['conditional-reasoning', 'negation'],
                emotional: [],
                logical: ['if-then', 'modus-tollens'],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Library rule: 'If you return a book late, you cannot borrow another book until you pay the fine.' Priya returned her book 3 days late but has NOT paid the fine yet.",
                hi: "पुस्तकालय का नियम: 'अगर तुम कोई किताब देर से वापस करते हो, तो जुर्माना भरने तक तुम कोई और किताब नहीं ले सकते।' प्रिया ने अपनी किताब 3 दिन देर से वापस की लेकिन अभी जुर्माना नहीं भरा।",
                es: "Regla de la biblioteca: 'Si devuelves un libro tarde, no puedes pedir prestado otro hasta que pagues la multa.' Priya devolvió su libro 3 días tarde pero AÚN NO ha pagado la multa.",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "Can Priya borrow a new book today? What logical reasoning explains the answer?",
            hi: "क्या प्रिया आज एक नई किताब ले सकती है? कौन सा तार्किक तर्क उत्तर बताता है?",
            es: "¿Puede Priya pedir prestado un libro nuevo hoy? ¿Qué razonamiento lógico explica la respuesta?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What needs to happen FIRST before the consequence (not being able to borrow) is lifted?",
                        hi: "परिणाम (उधार न ले पाना) हटने से पहले पहले क्या होना चाहिए?",
                        es: "¿Qué necesita pasar PRIMERO antes de que se levante la consecuencia (no poder pedir prestado)?",



                    },
                    required: true,
                    minLength: 10,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "No — the late return condition was met, so the consequence still applies until fine is paid",
                    hi: "नहीं — देर से वापसी की शर्त पूरी हुई, इसलिए जुर्माना भरने तक परिणाम लागू रहता है",
                    es: "No — la condición de devolución tardía se cumplió, así que la consecuencia sigue aplicando hasta que se pague la multa",



                },
                emoji: '📚❌',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Correct! The first condition (late return) was TRUE. So the consequence (no borrowing until fine paid) is active.",
                            hi: "सही! पहली शर्त (देर से वापसी) सच थी। तो परिणाम (जुर्माना भरने तक उधार नहीं) सक्रिय है।",
                            es: "¡Correcto! La primera condición (devolución tardía) era VERDADERA. Así que la consecuencia (no prestar hasta pagar multa) está activa.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The IF part was true → the THEN part now applies. Priya must pay the fine FIRST, then borrow again.",
                            hi: "अगर वाला हिस्सा सच था → तो वाला हिस्सा अब लागू होता है। प्रिया को पहले जुर्माना भरना होगा, फिर दोबारा उधार लेना होगा।",
                            es: "La parte SI fue verdadera → la parte ENTONCES ahora aplica. Priya debe pagar la multa PRIMERO, luego volver a pedir prestado.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Conditional logic predicts consequences. Understanding it helps Priya know exactly what to do next.",
                            hi: "सशर्त तर्क परिणामों का अनुमान लगाता है। इसे समझने से प्रिया को पता चलता है कि अगला क्या करना है।",
                            es: "La lógica condicional predice consecuencias. Entenderla ayuda a Priya a saber exactamente qué hacer después.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Yes — she already returned the book so she is fine now",
                    hi: "हाँ — उसने किताब वापस कर दी है इसलिए अब सब ठीक है",
                    es: "Sí — ya devolvió el libro así que ya está bien",



                },
                emoji: '✅',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Returning the book is good, but the rule has TWO parts: late return → cannot borrow UNTIL fine is paid. The fine part is still pending.",
                            hi: "किताब वापस करना अच्छा है, लेकिन नियम के दो हिस्से हैं: देर से वापसी → जुर्माना भरने तक उधार नहीं ले सकते। जुर्माने वाला हिस्सा अभी बाकी है।",
                            es: "Devolver el libro está bien, pero la regla tiene DOS partes: devolución tardía → no puede pedir prestado HASTA que se pague la multa. La parte de la multa sigue pendiente.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The conditional rule contains a specific unlock condition: PAY THE FINE. That condition has not been met yet.",
                            hi: "सशर्त नियम में एक विशिष्ट अनलॉक शर्त है: जुर्माना भरो। वह शर्त अभी तक पूरी नहीं हुई है।",
                            es: "La regla condicional contiene una condición de desbloqueo específica: PAGAR LA MULTA. Esa condición aún no se ha cumplido.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Priya's path: pay fine → condition cleared → free to borrow again. Logic follows the chain of conditions.",
                            hi: "प्रिया का रास्ता: जुर्माना भरो → शर्त साफ → दोबारा उधार लेने की आज़ादी। तर्क शर्तों की श्रृंखला का पालन करता है।",
                            es: "El camino de Priya: pagar multa → condición cumplida → libre de pedir prestado de nuevo. La lógica sigue la cadena de condiciones.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "It depends on the librarian's mood",
                    hi: "यह पुस्तकालयाध्यक्ष के मूड पर निर्भर करता है",
                    es: "Depende del humor del bibliotecario",



                },
                emoji: '🤷',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "In real life, moods can vary. But in logical reasoning, rules are objective: they apply consistently.",
                            hi: "वास्तविक जीवन में, मूड बदल सकता है। लेकिन तार्किक तर्क में, नियम वस्तुनिष्ठ होते हैं: वे लगातार लागू होते हैं।",
                            es: "En la vida real, los ánimos pueden variar. Pero en el razonamiento lógico, las reglas son objetivas: se aplican de manera consistente.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The logical answer: condition met (late return) → rule applies (no borrowing until fine paid). Moods don't change logic.",
                            hi: "तार्किक उत्तर: शर्त पूरी (देर से वापसी) → नियम लागू (जुर्माना भरने तक उधार नहीं)। मूड तर्क नहीं बदलते।",
                            es: "La respuesta lógica: condición cumplida (devolución tardía) → regla aplica (no prestar hasta pagar multa). Los ánimos no cambian la lógica.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Logical thinking gives us power: we can predict outcomes by tracing conditions, not guessing about moods.",
                            hi: "तार्किक सोच हमें शक्ति देती है: हम मूड का अनुमान लगाने की बजाय शर्तों का पता लगाकर परिणामों का अनुमान लगा सकते हैं।",
                            es: "El pensamiento lógico nos da poder: podemos predecir resultados rastreando condiciones, no adivinando sobre ánimos.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "Priya should argue the rule is not fair and borrow anyway",
                    hi: "प्रिया को तर्क करना चाहिए कि नियम उचित नहीं है और फिर भी उधार लेना चाहिए",
                    es: "Priya debería argumentar que la regla no es justa y pedir prestado de todos modos",



                },
                emoji: '😤',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Arguing about fairness is a different topic from understanding the logic. Logically, the rule applies.",
                            hi: "निष्पक्षता के बारे में तर्क करना तर्क को समझने से अलग विषय है। तार्किक रूप से, नियम लागू होता है।",
                            es: "Argumentar sobre equidad es un tema diferente a entender la lógica. Lógicamente, la regla aplica.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Borrowing without paying could create more problems and break trust. The better path is to fix the condition: pay the fine.",
                            hi: "बिना भुगतान के उधार लेने से अधिक समस्याएं हो सकती हैं और विश्वास टूट सकता है। बेहतर रास्ता शर्त ठीक करना है: जुर्माना भरो।",
                            es: "Pedir prestado sin pagar podría crear más problemas y romper la confianza. El camino mejor es corregir la condición: pagar la multa.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Conditional logic teaches us to meet conditions to get outcomes — not to bypass the conditions.",
                            hi: "सशर्त तर्क हमें सिखाता है कि परिणाम पाने के लिए शर्तें पूरी करें — शर्तों को दरकिनार न करें।",
                            es: "La lógica condicional nos enseña a cumplir condiciones para obtener resultados — no a saltarse las condiciones.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-cond-812-003",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CONDITIONAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["conditional-reasoning"],
                emotional: [],
                logical: ["if-then", "rule-application"],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: { en: "A child is working on weather planning. The rule is clear and one clue is true.", hi: "एक बच्चा weather planning पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en weather planning. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/classroom/classroom_empty",
                characters: { main: "char/humans/emotions/child_thinking" },
                objects: [],
            },
        },
        challenge: { en: "What is the best logical choice?", hi: "सबसे अच्छा तार्किक विकल्प कौन सा है?", es: "¿Cuál es la mejor opción lógica?" },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: { en: "How does if-then rule help you choose the answer?", hi: "if-then rule तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda if-then rule a elegir la respuesta?" },
                    required: true,
                    minLength: 12,
                },
            ],
        },
        choices: [
            {
                id: "a",
                action: { en: "Use the rule and the true clue to reach the conclusion.", hi: "नियम और सच संकेत का उपयोग करके निष्कर्ष तक पहुँचो।", es: "Usa la regla y la pista verdadera para llegar a la conclusión." },
                emoji: "✅",
                outcome: "optimal",
                attemptResult: {
                    step1: {
                        text: { en: "A good choice follows the rule and the clue together.", hi: "अच्छा विकल्प नियम और संकेत दोनों का पालन करता है।", es: "Una buena elección sigue juntos la regla y la pista." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "The rule and clue fit together, so the conclusion follows.", hi: "नियम और संकेत साथ मिलते हैं, इसलिए निष्कर्ष अनुसरण करता है।", es: "La regla y la pista encajan, así que la conclusión sigue." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "First, notice the rule in this if-then rule question.", hi: "पहले, इस if-then rule प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de if-then rule." },
                        visual: "vfx/think",
                        sound: "sfx/think",
                    },
                },
            },
            {
                id: "b",
                action: { en: "Pick the answer that feels easiest.", hi: "वह उत्तर चुनो जो सबसे आसान लगे।", es: "Elige la respuesta que se sienta más fácil." },
                emoji: "🤔",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Easy is not always logical. Check the rule first.", hi: "आसान हमेशा तार्किक नहीं होता। पहले नियम जाँचो।", es: "Lo fácil no siempre es lógico. Revisa primero la regla." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "Then match the true clue to that rule.", hi: "फिर उस नियम के साथ सच संकेत को मिलाओ।", es: "Luego, relaciona la pista verdadera con esa regla." },
                        visual: "vfx/lightbulb",
                        sound: "sfx/insight",
                    },
                },
            },
            {
                id: "c",
                action: { en: "Guess without checking the clue.", hi: "संकेत को जाँचे बिना अनुमान लगाओ।", es: "Adivina sin revisar la pista." },
                emoji: "🟡",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Guessing skips the reasoning step.", hi: "अनुमान लगाने से तर्क का कदम छूट जाता है।", es: "Adivinar omite el paso de razonamiento." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for weather planning.", hi: "यही weather planning के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para weather planning." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
            {
                id: "d",
                action: { en: "Ignore the rule and choose a different path.", hi: "नियम को नज़रअंदाज़ करके दूसरा रास्ता चुनो।", es: "Ignora la regla y elige otro camino." },
                emoji: "⚠️",
                outcome: "risky",
                attemptResult: {
                    step1: {
                        text: { en: "Ignoring the rule changes the logic of the answer.", hi: "नियम को नज़रअंदाज़ करने से उत्तर का तर्क बदल जाता है।", es: "Ignorar la regla cambia la lógica de la respuesta." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "A different path can change the meaning of the answer.", hi: "अलग रास्ता उत्तर के अर्थ को बदल सकता है।", es: "Otro camino puede cambiar el significado de la respuesta." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for weather planning.", hi: "यही weather planning के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para weather planning." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-cond-812-004",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CONDITIONAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["conditional-reasoning"],
                emotional: [],
                logical: ["if-then", "rule-application"],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: { en: "A child is working on sports team tryouts. The rule is clear and one clue is true.", hi: "एक बच्चा sports team tryouts पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en sports team tryouts. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/classroom/classroom_empty",
                characters: { main: "char/humans/emotions/child_thinking" },
                objects: [],
            },
        },
        challenge: { en: "What is the best logical choice?", hi: "सबसे अच्छा तार्किक विकल्प कौन सा है?", es: "¿Cuál es la mejor opción lógica?" },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: { en: "How does if-then rule help you choose the answer?", hi: "if-then rule तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda if-then rule a elegir la respuesta?" },
                    required: true,
                    minLength: 12,
                },
            ],
        },
        choices: [
            {
                id: "a",
                action: { en: "Use the rule and the true clue to reach the conclusion.", hi: "नियम और सच संकेत का उपयोग करके निष्कर्ष तक पहुँचो।", es: "Usa la regla y la pista verdadera para llegar a la conclusión." },
                emoji: "✅",
                outcome: "optimal",
                attemptResult: {
                    step1: {
                        text: { en: "A good choice follows the rule and the clue together.", hi: "अच्छा विकल्प नियम और संकेत दोनों का पालन करता है।", es: "Una buena elección sigue juntos la regla y la pista." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "The rule and clue fit together, so the conclusion follows.", hi: "नियम और संकेत साथ मिलते हैं, इसलिए निष्कर्ष अनुसरण करता है।", es: "La regla y la pista encajan, así que la conclusión sigue." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "First, notice the rule in this if-then rule question.", hi: "पहले, इस if-then rule प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de if-then rule." },
                        visual: "vfx/think",
                        sound: "sfx/think",
                    },
                },
            },
            {
                id: "b",
                action: { en: "Pick the answer that feels easiest.", hi: "वह उत्तर चुनो जो सबसे आसान लगे।", es: "Elige la respuesta que se sienta más fácil." },
                emoji: "🤔",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Easy is not always logical. Check the rule first.", hi: "आसान हमेशा तार्किक नहीं होता। पहले नियम जाँचो।", es: "Lo fácil no siempre es lógico. Revisa primero la regla." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "Then match the true clue to that rule.", hi: "फिर उस नियम के साथ सच संकेत को मिलाओ।", es: "Luego, relaciona la pista verdadera con esa regla." },
                        visual: "vfx/lightbulb",
                        sound: "sfx/insight",
                    },
                },
            },
            {
                id: "c",
                action: { en: "Guess without checking the clue.", hi: "संकेत को जाँचे बिना अनुमान लगाओ।", es: "Adivina sin revisar la pista." },
                emoji: "🟡",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Guessing skips the reasoning step.", hi: "अनुमान लगाने से तर्क का कदम छूट जाता है।", es: "Adivinar omite el paso de razonamiento." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for sports team tryouts.", hi: "यही sports team tryouts के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para sports team tryouts." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
            {
                id: "d",
                action: { en: "Ignore the rule and choose a different path.", hi: "नियम को नज़रअंदाज़ करके दूसरा रास्ता चुनो।", es: "Ignora la regla y elige otro camino." },
                emoji: "⚠️",
                outcome: "risky",
                attemptResult: {
                    step1: {
                        text: { en: "Ignoring the rule changes the logic of the answer.", hi: "नियम को नज़रअंदाज़ करने से उत्तर का तर्क बदल जाता है।", es: "Ignorar la regla cambia la lógica de la respuesta." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "A different path can change the meaning of the answer.", hi: "अलग रास्ता उत्तर के अर्थ को बदल सकता है।", es: "Otro camino puede cambiar el significado de la respuesta." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for sports team tryouts.", hi: "यही sports team tryouts के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para sports team tryouts." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-cond-812-005",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CONDITIONAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["conditional-reasoning"],
                emotional: [],
                logical: ["if-then", "rule-application"],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: { en: "A child is working on cooking / science experiment. The rule is clear and one clue is true.", hi: "एक बच्चा cooking / science experiment पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en cooking / science experiment. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/classroom/classroom_empty",
                characters: { main: "char/humans/emotions/child_thinking" },
                objects: [],
            },
        },
        challenge: { en: "What is the best logical choice?", hi: "सबसे अच्छा तार्किक विकल्प कौन सा है?", es: "¿Cuál es la mejor opción lógica?" },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: { en: "How does if-then rule help you choose the answer?", hi: "if-then rule तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda if-then rule a elegir la respuesta?" },
                    required: true,
                    minLength: 12,
                },
            ],
        },
        choices: [
            {
                id: "a",
                action: { en: "Use the rule and the true clue to reach the conclusion.", hi: "नियम और सच संकेत का उपयोग करके निष्कर्ष तक पहुँचो।", es: "Usa la regla y la pista verdadera para llegar a la conclusión." },
                emoji: "✅",
                outcome: "optimal",
                attemptResult: {
                    step1: {
                        text: { en: "A good choice follows the rule and the clue together.", hi: "अच्छा विकल्प नियम और संकेत दोनों का पालन करता है।", es: "Una buena elección sigue juntos la regla y la pista." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "The rule and clue fit together, so the conclusion follows.", hi: "नियम और संकेत साथ मिलते हैं, इसलिए निष्कर्ष अनुसरण करता है।", es: "La regla y la pista encajan, así que la conclusión sigue." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "First, notice the rule in this if-then rule question.", hi: "पहले, इस if-then rule प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de if-then rule." },
                        visual: "vfx/think",
                        sound: "sfx/think",
                    },
                },
            },
            {
                id: "b",
                action: { en: "Pick the answer that feels easiest.", hi: "वह उत्तर चुनो जो सबसे आसान लगे।", es: "Elige la respuesta que se sienta más fácil." },
                emoji: "🤔",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Easy is not always logical. Check the rule first.", hi: "आसान हमेशा तार्किक नहीं होता। पहले नियम जाँचो।", es: "Lo fácil no siempre es lógico. Revisa primero la regla." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "Then match the true clue to that rule.", hi: "फिर उस नियम के साथ सच संकेत को मिलाओ।", es: "Luego, relaciona la pista verdadera con esa regla." },
                        visual: "vfx/lightbulb",
                        sound: "sfx/insight",
                    },
                },
            },
            {
                id: "c",
                action: { en: "Guess without checking the clue.", hi: "संकेत को जाँचे बिना अनुमान लगाओ।", es: "Adivina sin revisar la pista." },
                emoji: "🟡",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Guessing skips the reasoning step.", hi: "अनुमान लगाने से तर्क का कदम छूट जाता है।", es: "Adivinar omite el paso de razonamiento." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for cooking / science experiment.", hi: "यही cooking / science experiment के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para cooking / science experiment." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
            {
                id: "d",
                action: { en: "Ignore the rule and choose a different path.", hi: "नियम को नज़रअंदाज़ करके दूसरा रास्ता चुनो।", es: "Ignora la regla y elige otro camino." },
                emoji: "⚠️",
                outcome: "risky",
                attemptResult: {
                    step1: {
                        text: { en: "Ignoring the rule changes the logic of the answer.", hi: "नियम को नज़रअंदाज़ करने से उत्तर का तर्क बदल जाता है।", es: "Ignorar la regla cambia la lógica de la respuesta." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "A different path can change the meaning of the answer.", hi: "अलग रास्ता उत्तर के अर्थ को बदल सकता है।", es: "Otro camino puede cambiar el significado de la respuesta." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for cooking / science experiment.", hi: "यही cooking / science experiment के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para cooking / science experiment." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // ── Ages 12-15 — Formal conditionals, logical fallacies ───────────────────
    // Q1/5 — LOGIC_CONDITIONAL 12-15
    {
        id: 'ld-cond-1215-001',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_CONDITIONAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['formal-logic', 'fallacy-detection'],
                emotional: [],
                logical: ['modus-ponens', 'modus-tollens', 'denying-antecedent'],
                mathematical: [],
                scientific: [],
                linguistic: ['argumentation'],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "A student argues: 'Our school rule says: if you cheat on a test, you fail. Maya did NOT cheat on the test. Therefore, Maya did NOT fail the test.' Is this reasoning valid?",
                hi: "एक छात्र तर्क करता है: 'हमारे स्कूल का नियम है: अगर तुम परीक्षा में नकल करते हो, तो तुम फेल होते हो। माया ने परीक्षा में नकल नहीं की। इसलिए, माया परीक्षा में फेल नहीं हुई।' क्या यह तर्क वैध है?",
                es: "Un estudiante argumenta: 'La regla de nuestro colegio dice: si haces trampa en un examen, suspendes. Maya NO hizo trampa en el examen. Por lo tanto, Maya NO suspendió el examen.' ¿Es válido este razonamiento?",



            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "Is the student's conclusion logically valid? What logical principle applies?",
            hi: "क्या छात्र का निष्कर्ष तार्किक रूप से वैध है? कौन सा तार्किक सिद्धांत लागू होता है?",
            es: "¿Es lógicamente válida la conclusión del estudiante? ¿Qué principio lógico aplica?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Can you give an example where 'If P then Q' is true but 'If not P then not Q' is false?",
                        hi: "क्या तुम एक उदाहरण दे सकते हो जहाँ 'अगर P तो Q' सच हो लेकिन 'अगर न P तो न Q' झूठ हो?",
                        es: "¿Puedes dar un ejemplo donde 'Si P entonces Q' es verdadero pero 'Si no P entonces no Q' es falso?",



                    },
                    required: true,
                    minLength: 20,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "The reasoning is INVALID — this is the 'Denying the Antecedent' fallacy",
                    hi: "तर्क अवैध है — यह 'पूर्व-वाक्य का खंडन' की भ्रांति है",
                    es: "El razonamiento es INVÁLIDO — esta es la falacia 'Negar el Antecedente'",



                },
                emoji: '🔍',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Excellent! 'If P then Q' does NOT mean 'If not P then not Q'. Maya could fail for other reasons (e.g., not studying).",
                            hi: "बेहतरीन! 'अगर P तो Q' का मतलब 'अगर न P तो न Q' नहीं है। माया अन्य कारणों से भी फेल हो सकती है (जैसे, पढ़ाई न करना)।",
                            es: "¡Excelente! 'Si P entonces Q' NO significa 'Si no P entonces no Q'. Maya podría suspender por otras razones (ej: no estudiar).",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The rule only tells us what CHEATING leads to. It says nothing about what NOT cheating leads to.",
                            hi: "नियम केवल हमें बताता है कि नकल से क्या होता है। यह नहीं बताता कि नकल न करने से क्या होता है।",
                            es: "La regla solo nos dice a qué conduce HACER TRAMPA. No dice nada sobre a qué conduce NO hacer trampa.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Spotting this fallacy is a critical thinking superpower. Many bad arguments use exactly this error!",
                            hi: "इस भ्रांति को पहचानना एक महत्वपूर्ण सोच की महाशक्ति है। कई बुरे तर्क ठीक इसी गलती का उपयोग करते हैं!",
                            es: "¡Detectar esta falacia es un superpoder del pensamiento crítico. ¡Muchos malos argumentos usan exactamente este error!",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "The reasoning is VALID — if cheating causes failure, not cheating prevents failure",
                    hi: "तर्क वैध है — अगर नकल से फेलियर होती है, तो नकल न करने से फेलियर नहीं होती",
                    es: "El razonamiento es VÁLIDO — si hacer trampa causa suspenso, no hacer trampa previene el suspenso",



                },
                emoji: '✅',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This feels intuitive but it is a logical fallacy! Many things can cause failure besides cheating.",
                            hi: "यह सहज लगता है लेकिन यह एक तार्किक भ्रांति है! नकल के अलावा कई चीजें फेलियर का कारण बन सकती हैं।",
                            es: "Esto se siente intuitivo pero ¡es una falacia lógica! Muchas cosas pueden causar suspenso además de hacer trampa.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Consider: 'If it is raining, the ground is wet. It is NOT raining. Therefore the ground is NOT wet.' — But someone might have watered the garden!",
                            hi: "सोचो: 'अगर बारिश हो रही है, जमीन गीली है। बारिश नहीं हो रही। इसलिए जमीन गीली नहीं है।' — लेकिन किसी ने बगीचे में पानी दिया होगा!",
                            es: "Considera: 'Si está lloviendo, el suelo está mojado. NO está lloviendo. Por lo tanto el suelo NO está mojado.' — ¡Pero alguien podría haber regado el jardín!",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "In logic, P → Q does NOT imply ¬P → ¬Q. This is called 'Denying the Antecedent' — a famous fallacy.",
                            hi: "तर्क में, P → Q का मतलब ¬P → ¬Q नहीं है। इसे 'पूर्व-वाक्य का खंडन' कहते हैं — एक प्रसिद्ध भ्रांति।",
                            es: "En lógica, P → Q NO implica ¬P → ¬Q. Esto se llama 'Negar el Antecedente' — una famosa falacia.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "More information is needed to decide",
                    hi: "फैसला करने के लिए अधिक जानकारी चाहिए",
                    es: "Se necesita más información para decidir",



                },
                emoji: '🤔',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Actually, the logical problem does not require more information. The reasoning structure itself is flawed.",
                            hi: "वास्तव में, तार्किक समस्या के लिए अधिक जानकारी की आवश्यकता नहीं है। तर्क संरचना ही दोषपूर्ण है।",
                            es: "En realidad, el problema lógico no requiere más información. La propia estructura del razonamiento es defectuosa.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "We can tell from the form alone: 'If P then Q. Not P. Therefore not Q.' — this pattern is logically invalid regardless of the topic.",
                            hi: "हम केवल रूप से बता सकते हैं: 'अगर P तो Q। न P। इसलिए न Q।' — यह पैटर्न विषय की परवाह किए बिना तार्किक रूप से अवैध है।",
                            es: "Podemos decirlo solo por la forma: 'Si P entonces Q. No P. Por lo tanto no Q.' — este patrón es lógicamente inválido independientemente del tema.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Formal logic trains us to evaluate STRUCTURE, not just content. The form here is a known fallacy.",
                            hi: "औपचारिक तर्क हमें केवल सामग्री नहीं, संरचना का मूल्यांकन करने का प्रशिक्षण देता है। यहाँ रूप एक ज्ञात भ्रांति है।",
                            es: "La lógica formal nos entrena para evaluar la ESTRUCTURA, no solo el contenido. La forma aquí es una falacia conocida.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
        ],
    },
    // Q2/5 — LOGIC_CONDITIONAL 12-15
    {
        id: 'ld-cond-1215-002',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_CONDITIONAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['biconditional', 'necessary-sufficient'],
                emotional: [],
                logical: ['if-and-only-if', 'necessary-condition', 'sufficient-condition'],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "A scholarship rule states: 'You qualify IF AND ONLY IF your GPA is above 3.8.' Rehan has a GPA of 3.9. Does he qualify? And if someone DOES qualify, what can you conclude about their GPA?",
                hi: "एक छात्रवृत्ति नियम कहता है: 'तुम योग्य हो अगर और केवल अगर तुम्हारा GPA 3.8 से ऊपर है।' रेहान का GPA 3.9 है। क्या वह योग्य है? और अगर कोई योग्य है, तो उनके GPA के बारे में क्या निष्कर्ष निकाल सकते हो?",
                es: "Una regla de beca establece: 'Calificas SI Y SOLO SI tu GPA es mayor a 3.8.' Rehan tiene un GPA de 3.9. ¿Califica? Y si alguien SÍ califica, ¿qué puedes concluir sobre su GPA?",



            },
            visualAssets: {
                background: 'bg/indoor/school/corridor',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "Does Rehan qualify? And what is special about 'if and only if' compared to a regular 'if-then' rule?",
            hi: "क्या रेहान योग्य है? और नियमित 'if-then' नियम की तुलना में 'if and only if' में क्या विशेष है?",
            es: "¿Califica Rehan? ¿Y qué tiene de especial el 'si y solo si' comparado con una regla regular 'si-entonces'?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What is the difference between 'necessary condition' and 'sufficient condition'?",
                        hi: "'आवश्यक शर्त' और 'पर्याप्त शर्त' में क्या अंतर है?",
                        es: "¿Cuál es la diferencia entre 'condición necesaria' y 'condición suficiente'?",



                    },
                    required: true,
                    minLength: 20,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "Yes, Rehan qualifies. 'If and only if' means: qualifying requires GPA > 3.8, AND having GPA > 3.8 is enough to qualify",
                    hi: "हाँ, रेहान योग्य है। 'अगर और केवल अगर' का मतलब है: योग्यता के लिए GPA > 3.8 चाहिए, और GPA > 3.8 होना योग्यता के लिए काफी है",
                    es: "Sí, Rehan califica. 'Si y solo si' significa: calificar requiere GPA > 3.8, Y tener GPA > 3.8 es suficiente para calificar",



                },
                emoji: '🏅',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Perfect! 'If and only if' (biconditional) works in BOTH directions: high GPA → qualifies, AND qualifies → high GPA.",
                            hi: "एकदम सही! 'अगर और केवल अगर' (द्विशर्त) दोनों दिशाओं में काम करता है: उच्च GPA → योग्य, और योग्य → उच्च GPA।",
                            es: "¡Perfecto! 'Si y solo si' (bicondicional) funciona en AMBAS direcciones: GPA alto → califica, Y califica → GPA alto.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Regular 'if-then': P→Q (one direction only). Biconditional 'if and only if': P↔Q (both directions).",
                            hi: "नियमित 'if-then': P→Q (केवल एक दिशा)। द्विशर्त 'अगर और केवल अगर': P↔Q (दोनों दिशाएं)।",
                            es: "Regular 'si-entonces': P→Q (solo una dirección). Bicondicional 'si y solo si': P↔Q (ambas direcciones).",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "This makes GPA > 3.8 both NECESSARY (without it, no scholarship) AND SUFFICIENT (with it, scholarship guaranteed).",
                            hi: "यह GPA > 3.8 को आवश्यक (इसके बिना, कोई छात्रवृत्ति नहीं) और पर्याप्त (इसके साथ, छात्रवृत्ति गारंटीड) दोनों बनाता है।",
                            es: "Esto hace que GPA > 3.8 sea tanto NECESARIO (sin él, no hay beca) como SUFICIENTE (con él, beca garantizada).",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Yes, Rehan qualifies. 'If and only if' means the same as regular 'if-then'",
                    hi: "हाँ, रेहान योग्य है। 'अगर और केवल अगर' का मतलब नियमित 'if-then' जैसा ही है",
                    es: "Sí, Rehan califica. 'Si y solo si' significa lo mismo que el regular 'si-entonces'",



                },
                emoji: '❓',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "The first part is right — Rehan qualifies. But 'if and only if' is stronger than regular 'if-then'.",
                            hi: "पहला हिस्सा सही है — रेहान योग्य है। लेकिन 'अगर और केवल अगर' नियमित 'if-then' से मजबूत है।",
                            es: "La primera parte es correcta — Rehan califica. Pero 'si y solo si' es más fuerte que el regular 'si-entonces'.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Regular 'if-then' only goes one way. 'If and only if' goes BOTH ways. The difference matters in mathematics and law.",
                            hi: "नियमित 'if-then' केवल एक तरफ जाता है। 'अगर और केवल अगर' दोनों तरफ जाता है। गणित और कानून में अंतर महत्वपूर्ण है।",
                            es: "El regular 'si-entonces' solo va en un sentido. 'Si y solo si' va en AMBOS sentidos. La diferencia importa en matemáticas y derecho.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Example: 'If you are in Paris, you are in France' is NOT 'if and only if' — you can be in France without being in Paris!",
                            hi: "उदाहरण: 'अगर तुम पेरिस में हो, तो तुम फ्रांस में हो' 'अगर और केवल अगर' नहीं है — तुम पेरिस के बिना भी फ्रांस में हो सकते हो!",
                            es: "Ejemplo: 'Si estás en París, estás en Francia' NO es 'si y solo si' — ¡puedes estar en Francia sin estar en París!",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-cond-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CONDITIONAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["conditional-reasoning"],
                emotional: [],
                logical: ["if-then", "rule-application"],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: { en: "A child is working on scientific hypothesis testing. The rule is clear and one clue is true.", hi: "एक बच्चा scientific hypothesis testing पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en scientific hypothesis testing. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/classroom/classroom_empty",
                characters: { main: "char/humans/emotions/child_thinking" },
                objects: [],
            },
        },
        challenge: { en: "What is the best logical choice?", hi: "सबसे अच्छा तार्किक विकल्प कौन सा है?", es: "¿Cuál es la mejor opción lógica?" },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: { en: "How does if-then rule help you choose the answer?", hi: "if-then rule तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda if-then rule a elegir la respuesta?" },
                    required: true,
                    minLength: 12,
                },
            ],
        },
        choices: [
            {
                id: "a",
                action: { en: "Use the rule and the true clue to reach the conclusion.", hi: "नियम और सच संकेत का उपयोग करके निष्कर्ष तक पहुँचो।", es: "Usa la regla y la pista verdadera para llegar a la conclusión." },
                emoji: "✅",
                outcome: "optimal",
                attemptResult: {
                    step1: {
                        text: { en: "A good choice follows the rule and the clue together.", hi: "अच्छा विकल्प नियम और संकेत दोनों का पालन करता है।", es: "Una buena elección sigue juntos la regla y la pista." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "The rule and clue fit together, so the conclusion follows.", hi: "नियम और संकेत साथ मिलते हैं, इसलिए निष्कर्ष अनुसरण करता है।", es: "La regla y la pista encajan, así que la conclusión sigue." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "First, notice the rule in this if-then rule question.", hi: "पहले, इस if-then rule प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de if-then rule." },
                        visual: "vfx/think",
                        sound: "sfx/think",
                    },
                },
            },
            {
                id: "b",
                action: { en: "Pick the answer that feels easiest.", hi: "वह उत्तर चुनो जो सबसे आसान लगे।", es: "Elige la respuesta que se sienta más fácil." },
                emoji: "🤔",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Easy is not always logical. Check the rule first.", hi: "आसान हमेशा तार्किक नहीं होता। पहले नियम जाँचो।", es: "Lo fácil no siempre es lógico. Revisa primero la regla." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "Then match the true clue to that rule.", hi: "फिर उस नियम के साथ सच संकेत को मिलाओ।", es: "Luego, relaciona la pista verdadera con esa regla." },
                        visual: "vfx/lightbulb",
                        sound: "sfx/insight",
                    },
                },
            },
            {
                id: "c",
                action: { en: "Guess without checking the clue.", hi: "संकेत को जाँचे बिना अनुमान लगाओ।", es: "Adivina sin revisar la pista." },
                emoji: "🟡",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Guessing skips the reasoning step.", hi: "अनुमान लगाने से तर्क का कदम छूट जाता है।", es: "Adivinar omite el paso de razonamiento." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for scientific hypothesis testing.", hi: "यही scientific hypothesis testing के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para scientific hypothesis testing." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
            {
                id: "d",
                action: { en: "Ignore the rule and choose a different path.", hi: "नियम को नज़रअंदाज़ करके दूसरा रास्ता चुनो।", es: "Ignora la regla y elige otro camino." },
                emoji: "⚠️",
                outcome: "risky",
                attemptResult: {
                    step1: {
                        text: { en: "Ignoring the rule changes the logic of the answer.", hi: "नियम को नज़रअंदाज़ करने से उत्तर का तर्क बदल जाता है।", es: "Ignorar la regla cambia la lógica de la respuesta." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "A different path can change the meaning of the answer.", hi: "अलग रास्ता उत्तर के अर्थ को बदल सकता है।", es: "Otro camino puede cambiar el significado de la respuesta." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for scientific hypothesis testing.", hi: "यही scientific hypothesis testing के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para scientific hypothesis testing." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-cond-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CONDITIONAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["conditional-reasoning"],
                emotional: [],
                logical: ["if-then", "rule-application"],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: { en: "A child is working on legal reasoning. The rule is clear and one clue is true.", hi: "एक बच्चा legal reasoning पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en legal reasoning. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/classroom/classroom_empty",
                characters: { main: "char/humans/emotions/child_thinking" },
                objects: [],
            },
        },
        challenge: { en: "What is the best logical choice?", hi: "सबसे अच्छा तार्किक विकल्प कौन सा है?", es: "¿Cuál es la mejor opción lógica?" },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: { en: "How does if-then rule help you choose the answer?", hi: "if-then rule तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda if-then rule a elegir la respuesta?" },
                    required: true,
                    minLength: 12,
                },
            ],
        },
        choices: [
            {
                id: "a",
                action: { en: "Use the rule and the true clue to reach the conclusion.", hi: "नियम और सच संकेत का उपयोग करके निष्कर्ष तक पहुँचो।", es: "Usa la regla y la pista verdadera para llegar a la conclusión." },
                emoji: "✅",
                outcome: "optimal",
                attemptResult: {
                    step1: {
                        text: { en: "A good choice follows the rule and the clue together.", hi: "अच्छा विकल्प नियम और संकेत दोनों का पालन करता है।", es: "Una buena elección sigue juntos la regla y la pista." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "The rule and clue fit together, so the conclusion follows.", hi: "नियम और संकेत साथ मिलते हैं, इसलिए निष्कर्ष अनुसरण करता है।", es: "La regla y la pista encajan, así que la conclusión sigue." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "First, notice the rule in this if-then rule question.", hi: "पहले, इस if-then rule प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de if-then rule." },
                        visual: "vfx/think",
                        sound: "sfx/think",
                    },
                },
            },
            {
                id: "b",
                action: { en: "Pick the answer that feels easiest.", hi: "वह उत्तर चुनो जो सबसे आसान लगे।", es: "Elige la respuesta que se sienta más fácil." },
                emoji: "🤔",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Easy is not always logical. Check the rule first.", hi: "आसान हमेशा तार्किक नहीं होता। पहले नियम जाँचो।", es: "Lo fácil no siempre es lógico. Revisa primero la regla." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "Then match the true clue to that rule.", hi: "फिर उस नियम के साथ सच संकेत को मिलाओ।", es: "Luego, relaciona la pista verdadera con esa regla." },
                        visual: "vfx/lightbulb",
                        sound: "sfx/insight",
                    },
                },
            },
            {
                id: "c",
                action: { en: "Guess without checking the clue.", hi: "संकेत को जाँचे बिना अनुमान लगाओ।", es: "Adivina sin revisar la pista." },
                emoji: "🟡",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Guessing skips the reasoning step.", hi: "अनुमान लगाने से तर्क का कदम छूट जाता है।", es: "Adivinar omite el paso de razonamiento." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for legal reasoning.", hi: "यही legal reasoning के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para legal reasoning." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
            {
                id: "d",
                action: { en: "Ignore the rule and choose a different path.", hi: "नियम को नज़रअंदाज़ करके दूसरा रास्ता चुनो।", es: "Ignora la regla y elige otro camino." },
                emoji: "⚠️",
                outcome: "risky",
                attemptResult: {
                    step1: {
                        text: { en: "Ignoring the rule changes the logic of the answer.", hi: "नियम को नज़रअंदाज़ करने से उत्तर का तर्क बदल जाता है।", es: "Ignorar la regla cambia la lógica de la respuesta." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "A different path can change the meaning of the answer.", hi: "अलग रास्ता उत्तर के अर्थ को बदल सकता है।", es: "Otro camino puede cambiar el significado de la respuesta." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for legal reasoning.", hi: "यही legal reasoning के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para legal reasoning." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-cond-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CONDITIONAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["conditional-reasoning"],
                emotional: [],
                logical: ["if-then", "rule-application"],
                mathematical: [],
                scientific: [],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: { en: "A child is working on algorithm / decision tree. The rule is clear and one clue is true.", hi: "एक बच्चा algorithm / decision tree पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en algorithm / decision tree. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/classroom/classroom_empty",
                characters: { main: "char/humans/emotions/child_thinking" },
                objects: [],
            },
        },
        challenge: { en: "What is the best logical choice?", hi: "सबसे अच्छा तार्किक विकल्प कौन सा है?", es: "¿Cuál es la mejor opción lógica?" },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: { en: "How does if-then rule help you choose the answer?", hi: "if-then rule तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda if-then rule a elegir la respuesta?" },
                    required: true,
                    minLength: 12,
                },
            ],
        },
        choices: [
            {
                id: "a",
                action: { en: "Use the rule and the true clue to reach the conclusion.", hi: "नियम और सच संकेत का उपयोग करके निष्कर्ष तक पहुँचो।", es: "Usa la regla y la pista verdadera para llegar a la conclusión." },
                emoji: "✅",
                outcome: "optimal",
                attemptResult: {
                    step1: {
                        text: { en: "A good choice follows the rule and the clue together.", hi: "अच्छा विकल्प नियम और संकेत दोनों का पालन करता है।", es: "Una buena elección sigue juntos la regla y la pista." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "The rule and clue fit together, so the conclusion follows.", hi: "नियम और संकेत साथ मिलते हैं, इसलिए निष्कर्ष अनुसरण करता है।", es: "La regla y la pista encajan, así que la conclusión sigue." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "First, notice the rule in this if-then rule question.", hi: "पहले, इस if-then rule प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de if-then rule." },
                        visual: "vfx/think",
                        sound: "sfx/think",
                    },
                },
            },
            {
                id: "b",
                action: { en: "Pick the answer that feels easiest.", hi: "वह उत्तर चुनो जो सबसे आसान लगे।", es: "Elige la respuesta que se sienta más fácil." },
                emoji: "🤔",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Easy is not always logical. Check the rule first.", hi: "आसान हमेशा तार्किक नहीं होता। पहले नियम जाँचो।", es: "Lo fácil no siempre es lógico. Revisa primero la regla." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "Then match the true clue to that rule.", hi: "फिर उस नियम के साथ सच संकेत को मिलाओ।", es: "Luego, relaciona la pista verdadera con esa regla." },
                        visual: "vfx/lightbulb",
                        sound: "sfx/insight",
                    },
                },
            },
            {
                id: "c",
                action: { en: "Guess without checking the clue.", hi: "संकेत को जाँचे बिना अनुमान लगाओ।", es: "Adivina sin revisar la pista." },
                emoji: "🟡",
                outcome: "suboptimal",
                attemptResult: {
                    step1: {
                        text: { en: "Guessing skips the reasoning step.", hi: "अनुमान लगाने से तर्क का कदम छूट जाता है।", es: "Adivinar omite el paso de razonamiento." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "Check the rule before you choose; logic needs evidence.", hi: "चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।", es: "Revisa la regla antes de elegir; la lógica necesita evidencia." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for algorithm / decision tree.", hi: "यही algorithm / decision tree के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para algorithm / decision tree." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
            {
                id: "d",
                action: { en: "Ignore the rule and choose a different path.", hi: "नियम को नज़रअंदाज़ करके दूसरा रास्ता चुनो।", es: "Ignora la regla y elige otro camino." },
                emoji: "⚠️",
                outcome: "risky",
                attemptResult: {
                    step1: {
                        text: { en: "Ignoring the rule changes the logic of the answer.", hi: "नियम को नज़रअंदाज़ करने से उत्तर का तर्क बदल जाता है।", es: "Ignorar la regla cambia la lógica de la respuesta." },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: { en: "A different path can change the meaning of the answer.", hi: "अलग रास्ता उत्तर के अर्थ को बदल सकता है।", es: "Otro camino puede cambiar el significado de la respuesta." },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: { en: "That gives the most reasonable answer for algorithm / decision tree.", hi: "यही algorithm / decision tree के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para algorithm / decision tree." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];

export const logicConditionalPuzzles = applyPuzzleLocaleOverrides(
  baseLogicConditionalPuzzles,
  logicConditionalQuestionsLocaleOverrides,
);

export default logicConditionalPuzzles;
