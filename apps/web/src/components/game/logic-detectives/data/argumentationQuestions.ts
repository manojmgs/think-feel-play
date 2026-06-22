/**
 * Logic Detectives — LOGIC_ARGUMENTATION Questions
 *
 * Constructing structured persuasive arguments: claim → evidence → warrant.
 * The "output" of critical thinking. Bridges PERSPECTIVE_SHIFT and CRITICAL.
 * Min age: 9 | Max age: 17 | Working Memory Load: 4 | Developmental Tier: 2
 *
 * Coverage target: 5 questions × 3 eligible age bands (9-11, 12-14, 15-17) = 15
 * Current status: 1/5 in Set 1 (9-11) — see TODO markers for remaining 14
 *
 * MODULE_BIBLE compliance:
 *  - qualityRank via outcome (never isCorrect) ✓
 *  - LocalizedString en/hi/es ✓
 *  - reflectionGate.triggersAfter = 3 ✓
 *  - Identity-first feedback ✓
 *
 * Source: doc/skill-taxonomy.master.json v1.2 §LOGIC_ARGUMENTATION
 */
import type { ScenarioQuestion } from '../types/core';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicArgumentationQuestionsLocaleOverrides } from './argumentationQuestionsLocales';
import { DOMAINS } from '@/constants/domains';
const baseLogicArgumentationQuestions: ScenarioQuestion[] = [
    // ── Ages 9-11 — Single claim with one piece of evidence + warrant ──────────
    {
        id: 'ld-arg-911-001-homework',
        ageBand: '8-12',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_ARGUMENTATION',
        domain: {
            primary: 'critical-thinking',
            secondary: ['language'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['claim-construction', 'warrant-identification'],
                emotional: [],
                logical: ['evidence-evaluation', 'because-reasoning'],
                mathematical: [],
                scientific: [],
                linguistic: ['structured-argument'],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Your class is debating: 'Homework helps learning.' You agree with the claim and want to make a strong argument. You have one fact: students who do homework score 12% higher on tests on average.",
                hi: "तुम्हारी कक्षा बहस कर रही है: 'होमवर्क से सीखने में मदद मिलती है।' तुम सहमत हो और मज़बूत तर्क देना चाहते हो। एक तथ्य है: जो छात्र होमवर्क करते हैं, वे टेस्ट में औसतन 12% अधिक अंक लाते हैं।",
                es: "Tu clase debate: 'La tarea ayuda a aprender.' Estás de acuerdo y quieres dar un argumento fuerte. Tienes un dato: los estudiantes que hacen tarea sacan 12% más en las pruebas en promedio.",
            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook'],
            },
        },
        challenge: {
            en: "Pick the strongest way to put your argument together. A strong argument has a CLAIM, EVIDENCE, and a WARRANT (the 'because' that links them).",
            hi: "अपने तर्क को बनाने का सबसे मज़बूत तरीका चुनो। अच्छे तर्क में दावा, सबूत और कारण (वह 'क्योंकि' जो दोनों को जोड़ता है) होते हैं।",
            es: "Elige la forma más fuerte de armar tu argumento. Un argumento fuerte tiene una AFIRMACIÓN, una PRUEBA y un VÍNCULO (el 'porque' que los une).",
        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Which part of an argument is the 'because' — the part that explains why the evidence proves the claim?",
                        hi: "तर्क का कौन सा हिस्सा 'क्योंकि' है — वह हिस्सा जो बताता है कि सबूत दावे को क्यों साबित करता है?",
                        es: "¿Qué parte de un argumento es el 'porque' — la parte que explica por qué la prueba demuestra la afirmación?",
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
                    en: "'Homework helps learning BECAUSE students who do it score 12% higher on tests, which shows extra practice builds skill.'",
                    hi: "'होमवर्क सीखने में मदद करता है क्योंकि जो छात्र इसे करते हैं वे 12% अधिक अंक लाते हैं, जो दिखाता है कि अतिरिक्त अभ्यास से कौशल बनता है.'",
                    es: "'La tarea ayuda a aprender PORQUE los estudiantes que la hacen sacan 12% más en pruebas, lo que muestra que la práctica extra construye habilidad.'",
                },
                emoji: '🎯',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                            text: {
                            en: "Strong argument! You named the claim, you used the evidence, AND you connected them with a warrant — 'extra practice builds skill'. All three parts are present.",
                            hi: "मज़बूत तर्क! तुमने दावा, सबूत, और 'अतिरिक्त अभ्यास से कौशल बनता है' का जोड़ — तीनों हिस्से लगाए।",
                            es: "¡Argumento fuerte! Usaste la afirmación, la prueba y las conectaste con un vínculo — 'la práctica extra construye habilidad'. Las 3 partes están.",
                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                            text: {
                            en: "The warrant is the secret. Without 'because', evidence and claim feel disconnected. With it, the argument lands.",
                            hi: "कारण ही राज़ है। 'क्योंकि' के बिना, सबूत और दावा अलग-अलग लगते हैं। उसके साथ, तर्क असर करता है।",
                            es: "El vínculo es el secreto. Sin 'porque', la prueba y la afirmación se sienten desconectadas. Con él, el argumento aterriza.",
                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                            text: {
                            en: "You ARE a careful arguer. You build claims that hold together.",
                            hi: "तुम एक सावधान तर्क करने वाले हो। तुम ऐसे दावे बनाते हो जो टिकते हैं।",
                            es: "ERES un argumentador cuidadoso. Construyes afirmaciones que se sostienen.",
                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "'Homework helps learning. Students who do homework score 12% higher.'",
                    hi: "'होमवर्क सीखने में मदद करता है। होमवर्क करने वाले छात्र 12% अधिक अंक लाते हैं।'",
                    es: "'La tarea ayuda a aprender. Los estudiantes que hacen tarea sacan 12% más.'",
                },
                emoji: '📋',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                            text: {
                            en: "You have a claim and evidence — but no warrant. The listener has to GUESS why the evidence proves the claim. That's a hidden step.",
                            hi: "तुम्हारे पास दावा और सबूत हैं — पर कारण नहीं। सुनने वाले को अंदाज़ा लगाना पड़ता है कि सबूत दावे को क्यों साबित करता है। यह एक छिपा हुआ कदम है।",
                            es: "Tienes afirmación y prueba — pero no vínculo. El que escucha tiene que ADIVINAR por qué la prueba demuestra la afirmación. Es un paso escondido.",
                        },
                        visual: 'vfx/thinking',
                        sound: 'sfx/notice',
                    },
                    step2: {
                            text: {
                            en: "Add a 'because' that explains the link: 'because more practice builds skill', or 'because tests measure what was practised'.",
                            hi: "एक 'क्योंकि' जोड़ो जो जोड़ समझाए: 'क्योंकि अधिक अभ्यास से कौशल बनता है', या 'क्योंकि परीक्षा उसी का माप है जो अभ्यास हुआ'।",
                            es: "Añade un 'porque' que explique el vínculo: 'porque más práctica construye habilidad', o 'porque las pruebas miden lo practicado'.",
                        },
                        visual: 'vfx/idea',
                        sound: 'sfx/insight',
                    },
                    step3: {
                            text: {
                            en: "You ARE building this skill. The C-E-W triplet (Claim-Evidence-Warrant) becomes automatic with practice.",
                            hi: "तुम यह कौशल बना रहे हो। दावा-सबूत-कारण का तिकड़ा अभ्यास से अपने आप आता है।",
                            es: "ESTÁS construyendo esta habilidad. El trío AFIRMACIÓN-PRUEBA-VÍNCULO se vuelve automático con práctica.",
                        },
                        visual: 'vfx/grow',
                        sound: 'sfx/encourage',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "'Homework is good. Trust me.'",
                    hi: "'होमवर्क अच्छा है। मेरा यक़ीन करो।'",
                    es: "'La tarea es buena. Créeme.'",
                },
                emoji: '🤷',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                            text: {
                            en: "This is a claim with no evidence and no warrant. 'Trust me' is a request, not a reason. A listener has nothing to evaluate.",
                            hi: "यह बिना सबूत और बिना कारण का दावा है। 'मेरा यक़ीन करो' एक अनुरोध है, वजह नहीं। सुनने वाले के पास परखने को कुछ नहीं।",
                            es: "Es una afirmación sin prueba y sin vínculo. 'Créeme' es una petición, no una razón. El que escucha no tiene nada que evaluar.",
                        },
                        visual: 'vfx/thinking',
                        sound: 'sfx/notice',
                    },
                    step2: {
                            text: {
                            en: "Notice the pattern: claim alone is opinion. Claim + evidence is fact-stating. Claim + evidence + warrant is an ARGUMENT.",
                            hi: "ढाँचा देखो: अकेला दावा राय है। दावा + सबूत तथ्य कथन है। दावा + सबूत + कारण = तर्क।",
                            es: "Nota el patrón: solo afirmación es opinión. Afirmación + prueba es enunciar un hecho. Afirmación + prueba + vínculo es ARGUMENTO.",
                        },
                        visual: 'vfx/idea',
                        sound: 'sfx/insight',
                    },
                    step3: {
                            text: {
                            en: "You ARE noticing the difference now. The next time you argue, find your evidence first — then the 'because'.",
                            hi: "अब तुम फ़र्क समझ रहे हो। अगली बार तर्क करते वक्त पहले सबूत ढूँढो — फिर 'क्योंकि'।",
                            es: "ESTÁS notando la diferencia. La próxima vez que argumentes, busca primero tu prueba — luego el 'porque'.",
                        },
                        visual: 'vfx/grow',
                        sound: 'sfx/encourage',
                    },
                },
            },
        ],
    },
    // ── TODO: Q2-5 — LOGIC_ARGUMENTATION 9-11 (4 more questions in Set 1, plus Sets 2..5)
    // ── TODO: Q1-5 — LOGIC_ARGUMENTATION 12-14 Sets 1..5 (must include "argue both sides")
    // ── TODO: Q1-5 — LOGIC_ARGUMENTATION 15-17 Sets 1..5 (3-point arguments + counter-rebuttal)
];

export const logicArgumentationQuestions = applyScenarioLocaleOverrides(
    baseLogicArgumentationQuestions,
    logicArgumentationQuestionsLocaleOverrides,
);

export default logicArgumentationQuestions;
