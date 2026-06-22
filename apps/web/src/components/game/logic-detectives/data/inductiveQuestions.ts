/**
 * Logic Detectives — LOGIC_INDUCTIVE Questions
 *
 * Drawing general conclusions from specific observations.
 * Core skill: pattern-based generalisation, recognising inductive limits.
 * Min age: 11 | Max age: 17 | Working Memory Load: 4 | Developmental Tier: 3
 *
 * Coverage target: 5 questions × 2 eligible age bands = 10 questions
 * Current status: 2/5 per band (skeleton — needs 3 more per band)
 *
 * MODULE_BIBLE compliance:
 * - outcome (never isCorrect) ✓
 * - LocalizedString { en, hi, es } for ALL user-facing text ✓
 * - Max 4 choices ✓ | No "Wrong" / "Incorrect" in feedback ✓
 */
import type { ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicInductiveQuestionsLocaleOverrides } from './inductiveQuestionsLocales';
const baseLogicInductiveQuestions: ScenarioQuestion[] = [
    // ── Ages 11-13 — Pattern generalisation, inductive limits ──────────────────
    // Q1/5 — LOGIC_INDUCTIVE 11-13
    {
        id: 'ld-ind-812-001',
        ageBand: '8-12',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_INDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['inductive-reasoning', 'generalisation'],
                emotional: [],
                logical: ['observation-to-conclusion', 'sample-bias'],
                mathematical: ['pattern-recognition'],
                scientific: ['empirical-observation'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Every Monday for the past 6 weeks, it has been sunny in your city. Your friend says: 'I conclude that Mondays are always sunny here.' Is this a strong inductive conclusion?",
                hi: "पिछले 6 हफ्तों से हर सोमवार को तुम्हारे शहर में धूप रही है। तुम्हारा दोस्त कहता है: 'मैं निष्कर्ष निकालता हूँ कि यहाँ सोमवार हमेशा धूप वाले होते हैं।' क्या यह एक मजबूत आगमनात्मक निष्कर्ष है?",
                es: "Durante las últimas 6 semanas, cada lunes ha sido soleado en tu ciudad. Tu amigo dice: 'Concluyo que los lunes siempre son soleados aquí.' ¿Es esta una conclusión inductiva sólida?",



            },
            visualAssets: {
                background: 'bg/outdoor/park_sunny',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "How strong is this inductive conclusion? What would make it stronger or weaker?",
            hi: "यह आगमनात्मक निष्कर्ष कितना मजबूत है? इसे और मजबूत या कमजोर क्या बनाएगा?",
            es: "¿Qué tan sólida es esta conclusión inductiva? ¿Qué la haría más fuerte o más débil?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What is the difference between 'always' and 'usually' in an inductive conclusion?",
                        hi: "'हमेशा' और 'आमतौर पर' में एक आगमनात्मक निष्कर्ष में क्या अंतर है?",
                        es: "¿Cuál es la diferencia entre 'siempre' y 'generalmente' en una conclusión inductiva?",



                    },
                    required: true,
                    minLength: 15,
                },
                {
                    text: {
                        en: "How many weeks of data would make the conclusion more reliable? Why?",
                        hi: "कितने हफ्तों का डेटा निष्कर्ष को अधिक विश्वसनीय बनाएगा? क्यों?",
                        es: "¿Cuántas semanas de datos harían la conclusión más confiable? ¿Por qué?",



                    },
                    required: true,
                    minLength: 15,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "Weak — 6 weeks is a small sample; the conclusion should say 'Mondays are usually sunny' not 'always'",
                    hi: "कमजोर — 6 हफ्ते छोटा नमूना है; निष्कर्ष 'हमेशा' नहीं बल्कि 'आमतौर पर' कहना चाहिए",
                    es: "Débil — 6 semanas es una muestra pequeña; la conclusión debería decir 'los lunes son generalmente soleados' no 'siempre'",



                },
                emoji: '🔍📊',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Excellent inductive thinking! 6 weeks is a useful starting point, but claiming 'always' from a small sample overreaches.",
                            hi: "बेहतरीन आगमनात्मक सोच! 6 हफ्ते एक उपयोगी शुरुआती बिंदु है, लेकिन छोटे नमूने से 'हमेशा' का दावा करना अतिरेक है।",
                            es: "¡Excelente pensamiento inductivo! 6 semanas es un punto de partida útil, pero afirmar 'siempre' de una muestra pequeña es exagerado.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Inductive conclusions are PROBABLE, not certain. More data = stronger conclusion. 'Always' requires far more evidence.",
                            hi: "आगमनात्मक निष्कर्ष संभव हैं, निश्चित नहीं। अधिक डेटा = मजबूत निष्कर्ष। 'हमेशा' के लिए कहीं अधिक सबूत चाहिए।",
                            es: "Las conclusiones inductivas son PROBABLES, no ciertas. Más datos = conclusión más sólida. 'Siempre' requiere mucha más evidencia.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "The problem of induction: no matter how many sunny Mondays we observe, ONE rainy Monday disproves 'always'.",
                            hi: "आगमन की समस्या: चाहे हम कितने धूप वाले सोमवार देखें, एक बरसाती सोमवार 'हमेशा' को गलत साबित करता है।",
                            es: "El problema de la inducción: no importa cuántos lunes soleados observemos, UN lunes lluvioso refuta 'siempre'.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Strong — 6 consistent observations is enough to conclude 'always'",
                    hi: "मजबूत — 6 लगातार अवलोकन 'हमेशा' निष्कर्ष के लिए काफी हैं",
                    es: "Sólida — 6 observaciones consistentes son suficientes para concluir 'siempre'",



                },
                emoji: '☀️✅',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Six is a useful start, but weather changes throughout the year. 6 weeks in summer vs. winter could give very different results.",
                            hi: "छह एक उपयोगी शुरुआत है, लेकिन मौसम पूरे साल बदलता रहता है। गर्मियों बनाम सर्दियों में 6 हफ्ते बहुत अलग परिणाम दे सकते हैं।",
                            es: "Seis es un buen comienzo, pero el clima cambia a lo largo del año. 6 semanas en verano vs. invierno podrían dar resultados muy diferentes.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Inductive reasoning never achieves 100% certainty. 'Strong induction' requires diverse, large samples.",
                            hi: "आगमनात्मक तर्क कभी 100% निश्चितता नहीं प्राप्त करता। 'मजबूत आगमन' के लिए विविध, बड़े नमूने चाहिए।",
                            es: "El razonamiento inductivo nunca alcanza el 100% de certeza. La 'inducción fuerte' requiere muestras diversas y grandes.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "A better claim: 'In the past 6 weeks, every Monday has been sunny. Mondays may tend to be sunny here.' More data needed for 'always'.",
                            hi: "बेहतर दावा: 'पिछले 6 हफ्तों में, हर सोमवार धूप वाला रहा है। यहाँ सोमवार धूप वाले हो सकते हैं।' 'हमेशा' के लिए अधिक डेटा चाहिए।",
                            es: "Una afirmación mejor: 'En las últimas 6 semanas, cada lunes ha sido soleado. Los lunes tienden a ser soleados aquí.' Se necesitan más datos para 'siempre'.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "We cannot draw any conclusion at all from 6 weeks of data",
                    hi: "हम 6 हफ्तों के डेटा से कोई निष्कर्ष नहीं निकाल सकते",
                    es: "No podemos sacar ninguna conclusión de 6 semanas de datos",



                },
                emoji: '🚫',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Actually, 6 weeks IS enough to form a tentative conclusion — just not an absolute one like 'always'.",
                            hi: "वास्तव में, 6 हफ्ते एक अनंतिम निष्कर्ष बनाने के लिए पर्याप्त हैं — बस 'हमेशा' जैसा निरपेक्ष नहीं।",
                            es: "En realidad, 6 semanas SÍ es suficiente para formar una conclusión tentativa — solo no una absoluta como 'siempre'.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Induction allows PROBABLE conclusions. 'Mondays seem sunny here' is a legitimate inductive claim from 6 weeks.",
                            hi: "आगमन संभावित निष्कर्षों की अनुमति देता है। 'यहाँ सोमवार धूप वाले लगते हैं' 6 हफ्तों से एक वैध आगमनात्मक दावा है।",
                            es: "La inducción permite conclusiones PROBABLES. 'Los lunes parecen soleados aquí' es una afirmación inductiva legítima de 6 semanas.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Science itself depends on induction! Without some provisional conclusions from data, we could never form hypotheses.",
                            hi: "विज्ञान स्वयं आगमन पर निर्भर करता है! डेटा से कुछ अस्थायी निष्कर्षों के बिना, हम कभी परिकल्पना नहीं बना सकते।",
                            es: "¡La propia ciencia depende de la inducción! Sin algunas conclusiones provisionales de los datos, nunca podríamos formar hipótesis.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "It depends on whether the weather was checked by a reliable source",
                    hi: "यह इस बात पर निर्भर करता है कि मौसम एक विश्वसनीय स्रोत द्वारा जाँचा गया था या नहीं",
                    es: "Depende de si el clima fue verificado por una fuente confiable",



                },
                emoji: '📰',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Source reliability matters — but the MAIN issue here is sample size and the word 'always' vs 'usually'.",
                            hi: "स्रोत विश्वसनीयता महत्वपूर्ण है — लेकिन यहाँ मुख्य मुद्दा नमूना आकार और 'हमेशा' बनाम 'आमतौर पर' शब्द है।",
                            es: "La confiabilidad de la fuente importa — pero el PROBLEMA PRINCIPAL aquí es el tamaño de la muestra y la palabra 'siempre' vs 'generalmente'.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Even with perfect data, 6 weeks still does not justify 'always'. This is the key insight about inductive limits.",
                            hi: "यहाँ तक कि सही डेटा के साथ भी, 6 हफ्ते अभी भी 'हमेशा' को उचित नहीं ठहराते। यह आगमनात्मक सीमाओं के बारे में मुख्य अंतर्दृष्टि है।",
                            es: "Incluso con datos perfectos, 6 semanas todavía no justifica 'siempre'. Este es el conocimiento clave sobre los límites inductivos.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Both source quality AND sample size matter in induction. This question primarily tests the sample size / 'always' issue.",
                            hi: "आगमन में स्रोत गुणवत्ता और नमूना आकार दोनों महत्वपूर्ण हैं। यह प्रश्न मुख्य रूप से नमूना आकार / 'हमेशा' मुद्दे को परखता है।",
                            es: "Tanto la calidad de la fuente COMO el tamaño de la muestra importan en la inducción. Esta pregunta prueba principalmente el problema del tamaño de la muestra / 'siempre'.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
        ],
    },
    // Q2/5 — LOGIC_INDUCTIVE 11-13
    {
        id: 'ld-ind-812-002',
        ageBand: '8-12',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_INDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: ['science'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['inductive-reasoning', 'hasty-generalisation'],
                emotional: [],
                logical: ['fallacy-detection', 'confirmation-bias'],
                mathematical: [],
                scientific: ['empirical-method'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Deepa visited three countries and found that all three had sunny weather. She concludes: 'Every country in the world has mostly sunny weather.' Her classmate, Ritu, says this is a hasty generalisation.",
                hi: "दीपा ने तीन देशों का दौरा किया और पाया कि तीनों में धूप का मौसम था। वह निष्कर्ष निकालती है: 'दुनिया के हर देश में ज्यादातर धूप का मौसम होता है।' उसकी सहपाठी रितु कहती है यह एक जल्दबाज़ी में सामान्यीकरण है।",
                es: "Deepa visitó tres países y encontró que los tres tenían clima soleado. Concluye: 'Cada país del mundo tiene principalmente clima soleado.' Su compañera Ritu dice que es una generalización apresurada.",



            },
            visualAssets: {
                background: 'bg/outdoor/world_map',
                characters: { main: 'char/humans/emotions/child_thinking', secondary: 'char/humans/emotions/child_frustrated' },
                objects: [],
            },
        },
        challenge: {
            en: "Who is right — Deepa or Ritu? What is the problem with Deepa's inductive reasoning?",
            hi: "कौन सही है — दीपा या रितु? दीपा के आगमनात्मक तर्क में क्या समस्या है?",
            es: "¿Quién tiene razón — Deepa o Ritu? ¿Cuál es el problema con el razonamiento inductivo de Deepa?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What makes a sample 'representative'? Why does it matter for inductive reasoning?",
                        hi: "एक नमूने को 'प्रतिनिधि' क्या बनाता है? आगमनात्मक तर्क के लिए यह क्यों महत्वपूर्ण है?",
                        es: "¿Qué hace que una muestra sea 'representativa'? ¿Por qué importa para el razonamiento inductivo?",



                    },
                    required: true,
                    minLength: 15,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "Ritu is right — 3 countries is a tiny, non-representative sample for a claim about all countries",
                    hi: "रितु सही है — 3 देश सभी देशों के बारे में दावे के लिए एक छोटा, प्रतिनिधि नहीं नमूना है",
                    es: "Ritu tiene razón — 3 países es una muestra pequeña y no representativa para una afirmación sobre todos los países",



                },
                emoji: '🌍❌',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Exactly right! 3 out of ~195 countries is less than 2% of the world. The sample is too small and possibly not diverse.",
                            hi: "बिल्कुल सही! ~195 देशों में से 3 दुनिया के 2% से कम है। नमूना बहुत छोटा है और संभवतः विविध नहीं है।",
                            es: "¡Exactamente correcto! 3 de ~195 países es menos del 2% del mundo. La muestra es demasiado pequeña y posiblemente no diversa.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "A 'hasty generalisation' fallacy: drawing broad conclusions from a too-small or unrepresentative sample.",
                            hi: "'जल्दबाज़ी में सामान्यीकरण' भ्रांति: बहुत छोटे या गैर-प्रतिनिधि नमूने से व्यापक निष्कर्ष निकालना।",
                            es: "Falacia de 'generalización apresurada': sacar conclusiones amplias de una muestra demasiado pequeña o no representativa.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Also, Deepa may have visited only sunny countries (confirmation bias). A fair sample needs countries from different climates.",
                            hi: "साथ ही, दीपा ने केवल धूप वाले देशों का दौरा किया होगा (पुष्टि पूर्वाग्रह)। एक उचित नमूने के लिए विभिन्न जलवायु के देश चाहिए।",
                            es: "Además, Deepa puede haber visitado solo países soleados (sesgo de confirmación). Una muestra justa necesita países de diferentes climas.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Deepa is right — if three different countries have sunny weather, others probably do too",
                    hi: "दीपा सही है — अगर तीन अलग-अलग देशों में धूप का मौसम है, तो दूसरों में भी होगा",
                    es: "Deepa tiene razón — si tres países diferentes tienen clima soleado, otros probablemente también",



                },
                emoji: '☀️✅',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This reasoning has a flaw. Countries in very different parts of the world (e.g., Iceland, Antarctica) have very little sun.",
                            hi: "इस तर्क में एक खामी है। दुनिया के बहुत अलग-अलग हिस्सों (जैसे, आइसलैंड, अंटार्कटिका) के देशों में बहुत कम धूप होती है।",
                            es: "Este razonamiento tiene una falla. Países en partes muy diferentes del mundo (ej: Islandia, Antártida) tienen muy poco sol.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The quality of induction depends on sample SIZE (enough data) and sample DIVERSITY (covers different cases).",
                            hi: "आगमन की गुणवत्ता नमूना आकार (पर्याप्त डेटा) और नमूना विविधता (विभिन्न मामलों को कवर करता है) पर निर्भर करती है।",
                            es: "La calidad de la inducción depende del TAMAÑO de la muestra (suficientes datos) y la DIVERSIDAD de la muestra (cubre diferentes casos).",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Deepa visited 3 countries. To claim ALL countries are sunny, she would need a huge, geographically diverse sample.",
                            hi: "दीपा ने 3 देशों का दौरा किया। सभी देशों के धूप वाले होने का दावा करने के लिए, उसे एक बड़े, भौगोलिक रूप से विविध नमूने की आवश्यकता होगी।",
                            es: "Deepa visitó 3 países. Para afirmar que TODOS los países son soleados, necesitaría una muestra enorme y geográficamente diversa.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "Both are partly right — 3 countries is small but it is a starting point for a hypothesis",
                    hi: "दोनों आंशिक रूप से सही हैं — 3 देश कम हैं लेकिन यह एक परिकल्पना के लिए शुरुआती बिंदु है",
                    es: "Ambas tienen parcialmente razón — 3 países es poco pero es un punto de partida para una hipótesis",



                },
                emoji: '🤝',
                outcome: 'good',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Thoughtful! 3 countries could be the START of a hypothesis ('maybe many countries are sunny') but NOT enough for 'every country'.",
                            hi: "विचारशील! 3 देश एक परिकल्पना की शुरुआत हो सकते हैं ('शायद कई देश धूप वाले हैं') लेकिन 'हर देश' के लिए पर्याप्त नहीं।",
                            es: "¡Reflexivo! 3 países podrían ser el INICIO de una hipótesis ('quizás muchos países son soleados') pero NO suficiente para 'cada país'.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The problem is specifically Deepa's claim of 'EVERY country'. That universal claim needs universal (or near-universal) evidence.",
                            hi: "समस्या विशेष रूप से दीपा का 'हर देश' का दावा है। उस सार्वभौमिक दावे के लिए सार्वभौमिक (या लगभग सार्वभौमिक) सबूत चाहिए।",
                            es: "El problema es específicamente la afirmación de Deepa sobre 'CADA país'. Esa afirmación universal necesita evidencia universal (o casi universal).",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Ritu is more right here: the reasoning commits the hasty generalisation fallacy. But you are right that 3 can start an inquiry.",
                            hi: "रितु यहाँ अधिक सही है: तर्क जल्दबाज़ी में सामान्यीकरण की भ्रांति करता है। लेकिन तुम सही हो कि 3 एक जाँच शुरू कर सकते हैं।",
                            es: "Ritu tiene más razón aquí: el razonamiento comete la falacia de la generalización apresurada. Pero tienes razón en que 3 pueden iniciar una investigación.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
        ],
    },
    {
        id: "ld-ind-812-003",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_INDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["pattern-recognition"],
                emotional: [],
                logical: ["generalization"],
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
            text: { en: "A child is working on scientific experiment observations. The rule is clear and one clue is true.", hi: "एक बच्चा scientific experiment observations पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en scientific experiment observations. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does pattern evidence help you choose the answer?", hi: "pattern evidence तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda pattern evidence a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this pattern evidence question.", hi: "पहले, इस pattern evidence प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de pattern evidence." },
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
                        text: { en: "That gives the most reasonable answer for scientific experiment observations.", hi: "यही scientific experiment observations के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para scientific experiment observations." },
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
                        text: { en: "That gives the most reasonable answer for scientific experiment observations.", hi: "यही scientific experiment observations के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para scientific experiment observations." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ind-812-004",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_INDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["pattern-recognition"],
                emotional: [],
                logical: ["generalization"],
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
            text: { en: "A child is working on historical patterns, predicting trends. The rule is clear and one clue is true.", hi: "एक बच्चा historical patterns, predicting trends पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en historical patterns, predicting trends. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does pattern evidence help you choose the answer?", hi: "pattern evidence तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda pattern evidence a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this pattern evidence question.", hi: "पहले, इस pattern evidence प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de pattern evidence." },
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
                        text: { en: "That gives the most reasonable answer for historical patterns, predicting trends.", hi: "यही historical patterns, predicting trends के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para historical patterns, predicting trends." },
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
                        text: { en: "That gives the most reasonable answer for historical patterns, predicting trends.", hi: "यही historical patterns, predicting trends के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para historical patterns, predicting trends." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ind-812-005",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_INDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["pattern-recognition"],
                emotional: [],
                logical: ["generalization"],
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
            text: { en: "A child is working on social phenomena, sampling diversity. The rule is clear and one clue is true.", hi: "एक बच्चा social phenomena, sampling diversity पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en social phenomena, sampling diversity. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does pattern evidence help you choose the answer?", hi: "pattern evidence तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda pattern evidence a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this pattern evidence question.", hi: "पहले, इस pattern evidence प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de pattern evidence." },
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
                        text: { en: "That gives the most reasonable answer for social phenomena, sampling diversity.", hi: "यही social phenomena, sampling diversity के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para social phenomena, sampling diversity." },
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
                        text: { en: "That gives the most reasonable answer for social phenomena, sampling diversity.", hi: "यही social phenomena, sampling diversity के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para social phenomena, sampling diversity." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // ── Ages 14-17 — Statistical reasoning, inductive fallacies, causal inference ─
    // Q1/5 — LOGIC_INDUCTIVE 14-17
    {
        id: 'ld-ind-1215-001',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_INDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: ['science'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['causal-inference', 'correlation-vs-causation'],
                emotional: [],
                logical: ['inductive-fallacies', 'false-cause'],
                mathematical: ['statistics-basic'],
                scientific: ['controlled-experiment'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "A study finds: 'Cities with more ice cream shops have higher crime rates.' A journalist writes: 'Ice cream causes crime.' A statistician disagrees.",
                hi: "एक अध्ययन में पाया गया: 'जिन शहरों में अधिक आइसक्रीम की दुकानें हैं, उनमें अपराध दर अधिक है।' एक पत्रकार लिखता है: 'आइसक्रीम अपराध का कारण बनती है।' एक सांख्यिकीविद् असहमत है।",
                es: "Un estudio encuentra: 'Las ciudades con más heladerías tienen tasas de criminalidad más altas.' Un periodista escribe: 'Los helados causan crimen.' Un estadístico no está de acuerdo.",



            },
            visualAssets: {
                background: 'bg/outdoor/city_street',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "Why does the statistician disagree? What logical error did the journalist make?",
            hi: "सांख्यिकीविद् क्यों असहमत है? पत्रकार ने क्या तार्किक गलती की?",
            es: "¿Por qué no está de acuerdo el estadístico? ¿Qué error lógico cometió el periodista?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Can you think of a 'third variable' that might explain BOTH the ice cream shops AND the higher crime?",
                        hi: "क्या तुम एक 'तीसरे चर' के बारे में सोच सकते हो जो आइसक्रीम की दुकानों और अधिक अपराध दोनों को समझा सकता है?",
                        es: "¿Puedes pensar en una 'tercera variable' que podría explicar TANTO las heladerías COMO el mayor crimen?",



                    },
                    required: true,
                    minLength: 20,
                },
                {
                    text: {
                        en: "What type of study would be needed to establish that ice cream actually CAUSES crime?",
                        hi: "यह स्थापित करने के लिए कि आइसक्रीम वास्तव में अपराध का कारण बनती है, किस प्रकार का अध्ययन आवश्यक होगा?",
                        es: "¿Qué tipo de estudio se necesitaría para establecer que los helados REALMENTE causan crimen?",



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
                    en: "Correlation ≠ causation. A third variable (e.g., hot weather or city size) likely explains both patterns",
                    hi: "सहसंबंध ≠ कारणता। एक तीसरा चर (जैसे, गर्म मौसम या शहर का आकार) संभवतः दोनों पैटर्न की व्याख्या करता है",
                    es: "Correlación ≠ causalidad. Una tercera variable (ej: clima cálido o tamaño de ciudad) probablemente explica ambos patrones",



                },
                emoji: '📊🔍',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Sharp! Hot weather → more people outside → more ice cream AND more opportunity for crime. Neither causes the other.",
                            hi: "तेज़! गर्म मौसम → अधिक लोग बाहर → अधिक आइसक्रीम और अपराध के अधिक अवसर। कोई भी दूसरे का कारण नहीं है।",
                            es: "¡Agudo! Clima cálido → más gente afuera → más helado Y más oportunidad de crimen. Ninguno causa al otro.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "This is called a 'confounding variable' — a hidden third factor that causes BOTH correlated things.",
                            hi: "इसे 'भ्रमित करने वाला चर' कहते हैं — एक छिपा हुआ तीसरा कारक जो सहसंबद्ध दोनों चीजों का कारण बनता है।",
                            es: "Esto se llama una 'variable de confusión' — un tercer factor oculto que causa AMBAS cosas correlacionadas.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "This is why science uses CONTROLLED EXPERIMENTS — to isolate variables and test true causation, not just correlation.",
                            hi: "इसीलिए विज्ञान नियंत्रित प्रयोगों का उपयोग करता है — चरों को अलग करने और वास्तविक कारणता परखने के लिए, न केवल सहसंबंध।",
                            es: "Por eso la ciencia usa EXPERIMENTOS CONTROLADOS — para aislar variables y probar la causalidad real, no solo la correlación.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "The journalist is right — the data clearly shows ice cream shops are linked to crime",
                    hi: "पत्रकार सही है — डेटा स्पष्ट रूप से दिखाता है कि आइसक्रीम की दुकानें अपराध से जुड़ी हैं",
                    es: "El periodista tiene razón — los datos muestran claramente que las heladerías están vinculadas al crimen",



                },
                emoji: '🍦⚠️',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "'Linked to' (correlated) is NOT the same as 'causes'. Two things can correlate without either causing the other.",
                            hi: "'जुड़ा हुआ' (सहसंबद्ध) 'कारण बनता है' के समान नहीं है। दो चीजें बिना एक दूसरे का कारण बने सहसंबद्ध हो सकती हैं।",
                            es: "'Vinculado a' (correlacionado) NO es lo mismo que 'causa'. Dos cosas pueden correlacionarse sin que ninguna cause a la otra.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Classic example: shoe size correlates with reading ability in children. But big shoes don't cause reading skills — age does both!",
                            hi: "क्लासिक उदाहरण: बच्चों में जूते का आकार पढ़ने की क्षमता से सहसंबद्ध है। लेकिन बड़े जूते पढ़ने के कौशल का कारण नहीं बनते — उम्र दोनों करती है!",
                            es: "Ejemplo clásico: el tamaño del zapato se correlaciona con la habilidad lectora en niños. ¡Pero los zapatos grandes no causan habilidades de lectura — la edad causa ambas!",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "The 'False Cause' fallacy (post hoc): assuming correlation = causation without ruling out confounders.",
                            hi: "'झूठे कारण' की भ्रांति (post hoc): भ्रमित करने वाले चरों को खारिज किए बिना सहसंबंध = कारणता मान लेना।",
                            es: "La falacia de la 'Causa Falsa' (post hoc): asumir correlación = causalidad sin descartar variables de confusión.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q2/5 — LOGIC_INDUCTIVE 14-17
    {
        id: 'ld-ind-1215-002',
        ageBand: '12-15',
        difficulty: 'expert',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_INDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: ['science'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['problem-of-induction', 'falsifiability'],
                emotional: [],
                logical: ['humes-problem', 'popper-falsifiability'],
                mathematical: [],
                scientific: ['scientific-method', 'empirical-limits'],
                linguistic: ['philosophical-reasoning'],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "For 300 years, scientists observed only white swans. They concluded: 'All swans are white.' In 1697, European explorers arrived in Australia and discovered black swans. The philosopher Karl Popper argued this is why scientific theories can never be proven — only DISPROVEN.",
                hi: "300 साल तक, वैज्ञानिकों ने केवल सफेद हंस देखे। उन्होंने निष्कर्ष निकाला: 'सभी हंस सफेद हैं।' 1697 में, यूरोपीय खोजकर्ता ऑस्ट्रेलिया पहुँचे और काले हंस खोजे। दार्शनिक कार्ल पॉपर ने तर्क दिया कि इसीलिए वैज्ञानिक सिद्धांत कभी सिद्ध नहीं किए जा सकते — केवल गलत साबित किए जा सकते हैं।",
                es: "Durante 300 años, los científicos observaron solo cisnes blancos. Concluyeron: 'Todos los cisnes son blancos.' En 1697, exploradores europeos llegaron a Australia y descubrieron cisnes negros. El filósofo Karl Popper argumentó que por eso las teorías científicas nunca pueden PROBARSE — solo REFUTARSE.",



            },
            visualAssets: {
                background: 'bg/outdoor/lake_swans',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "What does the black swan discovery tell us about the limits of inductive reasoning in science?",
            hi: "काले हंस की खोज विज्ञान में आगमनात्मक तर्क की सीमाओं के बारे में हमें क्या बताती है?",
            es: "¿Qué nos dice el descubrimiento del cisne negro sobre los límites del razonamiento inductivo en la ciencia?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Why does Popper say theories can be FALSIFIED but never VERIFIED? Do you agree or disagree?",
                        hi: "पॉपर क्यों कहते हैं कि सिद्धांतों को गलत साबित किया जा सकता है लेकिन कभी सत्यापित नहीं? क्या तुम सहमत या असहमत हो?",
                        es: "¿Por qué dice Popper que las teorías pueden FALSIFICARSE pero nunca VERIFICARSE? ¿Estás de acuerdo o en desacuerdo?",



                    },
                    required: true,
                    minLength: 30,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "No matter how many white swans we see, ONE black swan disproves the universal claim — induction can never guarantee certainty",
                    hi: "चाहे हम कितने सफेद हंस देखें, एक काला हंस सार्वभौमिक दावे को गलत साबित करता है — आगमन कभी निश्चितता की गारंटी नहीं दे सकता",
                    es: "No importa cuántos cisnes blancos veamos, UN cisne negro refuta la afirmación universal — la inducción nunca puede garantizar certeza",



                },
                emoji: '🦢⚫',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This is Popper's Falsificationism. Scientific knowledge is PROVISIONAL — always open to revision by new evidence.",
                            hi: "यह पॉपर का मिथ्याकरणवाद है। वैज्ञानिक ज्ञान अनंतिम है — नए सबूत द्वारा संशोधन के लिए हमेशा खुला है।",
                            es: "Este es el Falsacionismo de Popper. El conocimiento científico es PROVISIONAL — siempre abierto a revisión por nueva evidencia.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "This is actually a STRENGTH of science: it updates its conclusions when new evidence arrives, rather than clinging to old beliefs.",
                            hi: "यह वास्तव में विज्ञान की एक ताकत है: यह नए सबूत आने पर अपने निष्कर्षों को अपडेट करता है, बजाय पुराने विश्वासों से चिपके रहने के।",
                            es: "En realidad, esta es una FORTALEZA de la ciencia: actualiza sus conclusiones cuando llega nueva evidencia, en lugar de aferrarse a viejas creencias.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Inductive knowledge is the best we have — but always remember: our strongest conclusions are 'highly supported', not 'proven forever'.",
                            hi: "आगमनात्मक ज्ञान सबसे अच्छा है जो हमारे पास है — लेकिन हमेशा याद रखो: हमारे सबसे मजबूत निष्कर्ष 'अत्यधिक समर्थित' हैं, 'हमेशा के लिए सिद्ध' नहीं।",
                            es: "El conocimiento inductivo es lo mejor que tenemos — pero siempre recuerda: nuestras conclusiones más sólidas están 'muy respaldadas', no 'probadas para siempre'.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Scientists should have gathered more data before concluding — the mistake was not induction itself",
                    hi: "वैज्ञानिकों को निष्कर्ष निकालने से पहले अधिक डेटा एकत्र करना चाहिए था — गलती आगमन ही नहीं था",
                    es: "Los científicos deberían haber recopilado más datos antes de concluir — el error no fue la inducción en sí",



                },
                emoji: '📊',
                outcome: 'good',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Good practical thinking — but Popper's point is deeper: no amount of positive examples can PROVE a universal claim.",
                            hi: "अच्छी व्यावहारिक सोच — लेकिन पॉपर का बिंदु गहरा है: कोई भी सकारात्मक उदाहरण एक सार्वभौमिक दावे को सिद्ध नहीं कर सकते।",
                            es: "Buen pensamiento práctico — pero el punto de Popper es más profundo: ninguna cantidad de ejemplos positivos puede PROBAR una afirmación universal.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Even if scientists checked 1 million swans, they still could not PROVE all swans are white — they can only fail to disprove it.",
                            hi: "यहाँ तक कि अगर वैज्ञानिकों ने 1 मिलियन हंस जाँचे, तो भी वे यह सिद्ध नहीं कर सकते थे कि सभी हंस सफेद हैं — वे केवल इसे गलत साबित करने में विफल हो सकते हैं।",
                            es: "Incluso si los científicos revisaron 1 millón de cisnes, todavía no podrían PROBAR que todos los cisnes son blancos — solo pueden fallar en refutarlo.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "This asymmetry is key: 1 black swan DISPROVES 'all white', but 1,000,000 white swans still don't PROVE 'all white'.",
                            hi: "यह असमानता महत्वपूर्ण है: 1 काला हंस 'सभी सफेद' को गलत साबित करता है, लेकिन 1,000,000 सफेद हंस अभी भी 'सभी सफेद' को सिद्ध नहीं करते।",
                            es: "Esta asimetría es clave: 1 cisne negro REFUTA 'todos blancos', pero 1.000.000 cisnes blancos todavía no PRUEBAN 'todos blancos'.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-ind-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_INDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["pattern-recognition"],
                emotional: [],
                logical: ["generalization"],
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
            text: { en: "A child is working on AI training data bias and inductive learning. The rule is clear and one clue is true.", hi: "एक बच्चा AI training data bias and inductive learning पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en AI training data bias and inductive learning. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does pattern evidence help you choose the answer?", hi: "pattern evidence तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda pattern evidence a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this pattern evidence question.", hi: "पहले, इस pattern evidence प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de pattern evidence." },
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
                        text: { en: "That gives the most reasonable answer for AI training data bias and inductive learning.", hi: "यही AI training data bias and inductive learning के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para AI training data bias and inductive learning." },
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
                        text: { en: "That gives the most reasonable answer for AI training data bias and inductive learning.", hi: "यही AI training data bias and inductive learning के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para AI training data bias and inductive learning." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ind-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_INDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["pattern-recognition"],
                emotional: [],
                logical: ["generalization"],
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
            text: { en: "A child is working on medical trials and statistical induction. The rule is clear and one clue is true.", hi: "एक बच्चा medical trials and statistical induction पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en medical trials and statistical induction. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does pattern evidence help you choose the answer?", hi: "pattern evidence तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda pattern evidence a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this pattern evidence question.", hi: "पहले, इस pattern evidence प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de pattern evidence." },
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
                        text: { en: "That gives the most reasonable answer for medical trials and statistical induction.", hi: "यही medical trials and statistical induction के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para medical trials and statistical induction." },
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
                        text: { en: "That gives the most reasonable answer for medical trials and statistical induction.", hi: "यही medical trials and statistical induction के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para medical trials and statistical induction." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ind-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_INDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["pattern-recognition"],
                emotional: [],
                logical: ["generalization"],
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
            text: { en: "A child is working on climate science and inductive predictions. The rule is clear and one clue is true.", hi: "एक बच्चा climate science and inductive predictions पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en climate science and inductive predictions. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does pattern evidence help you choose the answer?", hi: "pattern evidence तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda pattern evidence a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this pattern evidence question.", hi: "पहले, इस pattern evidence प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de pattern evidence." },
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
                        text: { en: "That gives the most reasonable answer for climate science and inductive predictions.", hi: "यही climate science and inductive predictions के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para climate science and inductive predictions." },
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
                        text: { en: "That gives the most reasonable answer for climate science and inductive predictions.", hi: "यही climate science and inductive predictions के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para climate science and inductive predictions." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];

export const logicInductiveQuestions = applyScenarioLocaleOverrides(
  baseLogicInductiveQuestions,
  logicInductiveQuestionsLocaleOverrides,
);

export default logicInductiveQuestions;
