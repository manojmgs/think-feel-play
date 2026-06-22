/**
 * Logic Detectives — LOGIC_FORMAL Questions
 *
 * Formal symbolic logic: syllogisms, propositional logic operators (AND/OR/NOT),
 * valid vs. sound arguments, truth tables, logical equivalence.
 * Min age: 13 | Max age: 17 | Working Memory Load: 5 | Developmental Tier: 3
 *
 * Coverage target: 5 questions × 2 eligible age bands = 10 questions
 * (Both 11-13 and 14-17 bands, but only age 13+ within 11-13)
 * Current status: 2/5 per band (skeleton — needs 3 more per band)
 *
 * MODULE_BIBLE compliance: outcome ✓ | LocalizedString ✓ | No "Wrong" ✓
 */
import type { ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicFormalLogicQuestionsLocaleOverrides } from './formalLogicQuestionsLocales';
const baseLogicFormalLogicQuestions: ScenarioQuestion[] = [
    // ── Ages 13 (in 11-13 band) — Syllogisms, valid/sound arguments ──────────
    // Q1/5 — LOGIC_FORMAL 11-13 (age 13+)
    {
        id: 'ld-form-812-001',
        ageBand: '8-12',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_FORMAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['syllogistic-reasoning', 'deductive-validity'],
                emotional: [],
                logical: ['syllogism', 'valid-argument', 'sound-argument'],
                mathematical: [],
                scientific: [],
                linguistic: ['formal-reasoning'],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Consider this argument: (1) All mammals breathe air. (2) Dolphins are mammals. (3) Therefore, dolphins breathe air. Is this argument VALID? Is it SOUND?",
                hi: "इस तर्क पर विचार करो: (1) सभी स्तनपायी हवा में साँस लेते हैं। (2) डॉल्फ़िन स्तनपायी हैं। (3) इसलिए, डॉल्फ़िन हवा में साँस लेती हैं। क्या यह तर्क वैध है? क्या यह सुदृढ़ है?",
                es: "Considera este argumento: (1) Todos los mamíferos respiran aire. (2) Los delfines son mamíferos. (3) Por lo tanto, los delfines respiran aire. ¿Es este argumento VÁLIDO? ¿Es SÓLIDO?",



            },
            visualAssets: {
                background: 'bg/outdoor/ocean',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "Is this argument VALID (correct logical structure)? Is it SOUND (valid + true premises)?",
            hi: "क्या यह तर्क वैध है (सही तार्किक संरचना)? क्या यह सुदृढ़ है (वैध + सच्ची परिसर)?",
            es: "¿Es este argumento VÁLIDO (estructura lógica correcta)? ¿Es SÓLIDO (válido + premisas verdaderas)?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Can an argument be VALID but NOT SOUND? Create an example with a false premise that leads to a logically valid conclusion.",
                        hi: "क्या कोई तर्क वैध हो सकता है लेकिन सुदृढ़ नहीं? एक गलत परिसर वाला उदाहरण बनाओ जो तार्किक रूप से वैध निष्कर्ष की ओर ले जाए।",
                        es: "¿Puede un argumento ser VÁLIDO pero NO SÓLIDO? Crea un ejemplo con una premisa falsa que lleve a una conclusión lógicamente válida.",



                    },
                    required: true,
                    minLength: 25,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "VALID (the conclusion follows logically from the premises) AND SOUND (all premises are true)",
                    hi: "वैध (निष्कर्ष तार्किक रूप से परिसर से अनुसरण करता है) और सुदृढ़ (सभी परिसर सच हैं)",
                    es: "VÁLIDO (la conclusión se sigue lógicamente de las premisas) Y SÓLIDO (todas las premisas son verdaderas)",



                },
                emoji: '✅✅',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Correct! Valid = the conclusion must follow IF premises are true. Sound = valid + all premises ARE true. This argument is both.",
                            hi: "सही! वैध = निष्कर्ष अवश्य अनुसरण करना चाहिए अगर परिसर सच हों। सुदृढ़ = वैध + सभी परिसर सच हैं। यह तर्क दोनों है।",
                            es: "¡Correcto! Válido = la conclusión debe seguirse SI las premisas son verdaderas. Sólido = válido + todas las premisas SON verdaderas. Este argumento es ambos.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The structure is a classic syllogism: All A are B. C is A. Therefore C is B. This is MODUS PONENS applied to sets.",
                            hi: "संरचना एक क्लासिक सिलोजिज्म है: सभी A, B हैं। C, A है। इसलिए C, B है। यह सेटों पर लागू MODUS PONENS है।",
                            es: "La estructura es un silogismo clásico: Todos los A son B. C es A. Por lo tanto C es B. Este es MODUS PONENS aplicado a conjuntos.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Notice: even if the argument were about something false ('All X are Y, Z is X, so Z is Y'), it would still be VALID — just not sound.",
                            hi: "ध्यान दो: भले ही तर्क किसी गलत के बारे में हो ('सभी X, Y हैं, Z, X है, इसलिए Z, Y है'), यह अभी भी वैध होगा — बस सुदृढ़ नहीं।",
                            es: "Nota: incluso si el argumento fuera sobre algo falso ('Todos los X son Y, Z es X, entonces Z es Y'), seguiría siendo VÁLIDO — solo que no sólido.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "VALID but NOT SOUND — because dolphins live in water, not air",
                    hi: "वैध लेकिन सुदृढ़ नहीं — क्योंकि डॉल्फ़िन पानी में रहती हैं, हवा में नहीं",
                    es: "VÁLIDO pero NO SÓLIDO — porque los delfines viven en el agua, no en el aire",



                },
                emoji: '✅❌',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Actually, dolphins DO breathe air — they surface to breathe through their blowholes. The premises are both true.",
                            hi: "वास्तव में, डॉल्फ़िन हवा में साँस लेती हैं — वे अपने ब्लोहोल के माध्यम से साँस लेने के लिए सतह पर आती हैं। परिसर दोनों सच हैं।",
                            es: "En realidad, los delfines SÍ respiran aire — salen a la superficie para respirar a través de su espiráculo. Las premisas son ambas verdaderas.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Good conceptual understanding of validity vs. soundness though! If the premise 'dolphins are mammals' were false, the argument would be valid but unsound.",
                            hi: "वैधता बनाम सुद्धता की अच्छी वैचारिक समझ! अगर परिसर 'डॉल्फ़िन स्तनपायी हैं' गलत होता, तो तर्क वैध लेकिन अनुचित होता।",
                            es: "¡Buena comprensión conceptual de la validez vs. solidez! Si la premisa 'los delfines son mamíferos' fuera falsa, el argumento sería válido pero no sólido.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "This argument IS sound because both premises are factually true AND the logical structure is valid.",
                            hi: "यह तर्क सुदृढ़ है क्योंकि दोनों परिसर तथ्यात्मक रूप से सच हैं और तार्किक संरचना वैध है।",
                            es: "Este argumento ES sólido porque ambas premisas son factualmente verdaderas Y la estructura lógica es válida.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "SOUND but NOT VALID — the conclusion is true but doesn't follow from the premises",
                    hi: "सुदृढ़ लेकिन वैध नहीं — निष्कर्ष सच है लेकिन परिसर से अनुसरण नहीं करता",
                    es: "SÓLIDO pero NO VÁLIDO — la conclusión es verdadera pero no se sigue de las premisas",



                },
                emoji: '❓',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Sound requires valid as a condition — you cannot have soundness without validity. If something is sound, it must also be valid.",
                            hi: "सुदृढ़ता के लिए वैधता एक शर्त है — तुम वैधता के बिना सुद्धता नहीं रख सकते। अगर कुछ सुदृढ़ है, तो वह वैध भी होना चाहिए।",
                            es: "La solidez requiere la validez como condición — no puedes tener solidez sin validez. Si algo es sólido, también debe ser válido.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Remember: VALID = logical structure is correct (if premises true, conclusion must follow). SOUND = valid + all premises actually true.",
                            hi: "याद रखो: वैध = तार्किक संरचना सही है (अगर परिसर सच हों, निष्कर्ष अवश्य अनुसरण करे)। सुदृढ़ = वैध + सभी परिसर वास्तव में सच।",
                            es: "Recuerda: VÁLIDO = la estructura lógica es correcta (si las premisas son verdaderas, la conclusión debe seguirse). SÓLIDO = válido + todas las premisas realmente verdaderas.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "This argument's structure is: All M breathe air. D is M. Therefore D breathes air. Valid by modus ponens. And both premises are true. So: sound.",
                            hi: "इस तर्क की संरचना है: सभी M हवा में साँस लेते हैं। D, M है। इसलिए D हवा में साँस लेता है। मोडस पोनेंस द्वारा वैध। और दोनों परिसर सच हैं। तो: सुदृढ़।",
                            es: "La estructura de este argumento es: Todos los M respiran aire. D es M. Por lo tanto D respira aire. Válido por modus ponens. Y ambas premisas son verdaderas. Por tanto: sólido.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q2/5 — LOGIC_FORMAL 11-13
    {
        id: 'ld-form-812-002',
        ageBand: '8-12',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_FORMAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['propositional-logic', 'truth-conditions'],
                emotional: [],
                logical: ['and-or-not', 'truth-table'],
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
                en: "Two friends are choosing a film. Rule: 'We watch a film IF it is funny OR it has good reviews.' There are 4 films: (A) funny but bad reviews, (B) not funny but great reviews, (C) not funny and bad reviews, (D) funny and great reviews.",
                hi: "दो दोस्त एक फिल्म चुन रहे हैं। नियम: 'हम एक फिल्म देखते हैं अगर यह मजेदार है या इसकी अच्छी समीक्षाएं हैं।' 4 फिल्में हैं: (A) मजेदार लेकिन खराब समीक्षाएं, (B) मजेदार नहीं लेकिन शानदार समीक्षाएं, (C) मजेदार नहीं और खराब समीक्षाएं, (D) मजेदार और शानदार समीक्षाएं।",
                es: "Dos amigos están eligiendo una película. Regla: 'Vemos una película SI es graciosa O tiene buenas críticas.' Hay 4 películas: (A) graciosa pero malas críticas, (B) no graciosa pero excelentes críticas, (C) no graciosa y malas críticas, (D) graciosa y excelentes críticas.",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "Using the OR rule, which films would they watch and which would they skip?",
            hi: "OR नियम का उपयोग करते हुए, वे कौन सी फिल्में देखेंगे और कौन सी छोड़ेंगे?",
            es: "Usando la regla OR, ¿qué películas verían y cuáles omitirían?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "How is the logical OR different from everyday usage of 'or' (e.g., 'You can have cake OR pie' usually means one, not both)?",
                        hi: "तार्किक OR 'या' के रोजमर्रा के उपयोग से कैसे अलग है (जैसे, 'तुम केक या पाई ले सकते हो' आमतौर पर एक का मतलब होता है, दोनों नहीं)?",
                        es: "¿En qué se diferencia el OR lógico del uso cotidiano de 'o' (ej: 'Puedes tener pastel O tarta' generalmente significa uno, no ambos)?",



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
                    en: "Watch A, B, D — skip C. OR means 'at least one condition is true'",
                    hi: "A, B, D देखो — C छोड़ो। OR का मतलब है 'कम से कम एक शर्त सच है'",
                    es: "Ver A, B, D — saltar C. OR significa 'al menos una condición es verdadera'",



                },
                emoji: '🎬✅A✅B❌C✅D',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Perfect! Logical OR is TRUE when AT LEAST ONE condition is satisfied. C fails both — so skip it.",
                            hi: "सही! तार्किक OR तब सच होता है जब कम से कम एक शर्त पूरी होती है। C दोनों में विफल होता है — इसलिए इसे छोड़ो।",
                            es: "¡Perfecto! El OR lógico es VERDADERO cuando AL MENOS UNA condición se cumple. C falla en ambas — así que omítela.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Truth table for OR: T OR T = T, T OR F = T, F OR T = T, F OR F = F. Only BOTH false makes OR false.",
                            hi: "OR के लिए सत्य तालिका: T OR T = T, T OR F = T, F OR T = T, F OR F = F। केवल दोनों गलत होने पर OR गलत होता है।",
                            es: "Tabla de verdad para OR: V OR V = V, V OR F = V, F OR V = V, F OR F = F. Solo AMBAS falsas hace OR falso.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Contrast with AND: 'Watch only if funny AND good reviews' would mean only film D qualifies (both conditions must be true).",
                            hi: "AND से तुलना करें: 'केवल तभी देखो जब मजेदार और अच्छी समीक्षाएं हों' का मतलब होगा केवल फिल्म D योग्य है (दोनों शर्तें सच होनी चाहिए)।",
                            es: "Contrasta con AND: 'Ver solo si es graciosa Y tiene buenas críticas' significaría que solo la película D califica (ambas condiciones deben ser verdaderas).",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Watch only D — it is the only film that is BOTH funny and has good reviews",
                    hi: "केवल D देखो — यह एकमात्र फिल्म है जो मजेदार और अच्छी समीक्षाएं दोनों है",
                    es: "Ver solo D — es la única película que es TANTO graciosa como tiene buenas críticas",



                },
                emoji: '🎬✅D',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "You applied AND logic, not OR logic. OR means 'at least one'. Only BOTH conditions being false makes OR fail.",
                            hi: "तुमने AND तर्क लागू किया, OR तर्क नहीं। OR का मतलब है 'कम से कम एक'। केवल दोनों शर्तें गलत होने पर OR विफल होता है।",
                            es: "Aplicaste la lógica AND, no la lógica OR. OR significa 'al menos uno'. Solo AMBAS condiciones siendo falsas hace que OR falle.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "OR vs AND is a critical distinction in logic. A (funny = true) qualifies. B (good reviews = true) qualifies. C (both false) does not.",
                            hi: "OR बनाम AND तर्क में एक महत्वपूर्ण अंतर है। A (मजेदार = सच) योग्य है। B (अच्छी समीक्षाएं = सच) योग्य है। C (दोनों गलत) योग्य नहीं है।",
                            es: "OR vs AND es una distinción crítica en lógica. A (graciosa = verdadero) califica. B (buenas críticas = verdadero) califica. C (ambas falsas) no califica.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Formal logic: P OR Q is false ONLY when both P and Q are false. In all other cases (P true, Q true, or both true), OR is true.",
                            hi: "औपचारिक तर्क: P OR Q केवल तभी गलत होता है जब P और Q दोनों गलत हों। अन्य सभी मामलों में (P सच, Q सच, या दोनों सच), OR सच है।",
                            es: "Lógica formal: P OR Q es falso SOLO cuando tanto P como Q son falsos. En todos los demás casos (P verdadero, Q verdadero, o ambos verdaderos), OR es verdadero.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // TODO: Q3/5 — LOGIC_FORMAL 11-13 (theme: De Morgan's laws — NOT(A AND B) = NOT-A OR NOT-B)
    {
        id: "ld-form-812-004",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_FORMAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["symbolic-reasoning"],
                emotional: [],
                logical: ["validity-checking"],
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
            text: { en: "A child is working on spotting a circular argument / begging the question. The rule is clear and one clue is true.", hi: "एक बच्चा spotting a circular argument / begging the question पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en spotting a circular argument / begging the question. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does logic form help you choose the answer?", hi: "logic form तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda logic form a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this logic form question.", hi: "पहले, इस logic form प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de logic form." },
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
                        text: { en: "That gives the most reasonable answer for spotting a circular argument / begging the question.", hi: "यही spotting a circular argument / begging the question के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para spotting a circular argument / begging the question." },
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
                        text: { en: "That gives the most reasonable answer for spotting a circular argument / begging the question.", hi: "यही spotting a circular argument / begging the question के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para spotting a circular argument / begging the question." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-form-812-005",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_FORMAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["symbolic-reasoning"],
                emotional: [],
                logical: ["validity-checking"],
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
            text: { en: "A child is working on formal syllogism with set notation. The rule is clear and one clue is true.", hi: "एक बच्चा formal syllogism with set notation पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en formal syllogism with set notation. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does logic form help you choose the answer?", hi: "logic form तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda logic form a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this logic form question.", hi: "पहले, इस logic form प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de logic form." },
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
                        text: { en: "That gives the most reasonable answer for formal syllogism with set notation.", hi: "यही formal syllogism with set notation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para formal syllogism with set notation." },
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
                        text: { en: "That gives the most reasonable answer for formal syllogism with set notation.", hi: "यही formal syllogism with set notation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para formal syllogism with set notation." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // ── Ages 14-17 — Propositional logic, formal fallacies, truth tables ──────
    // Q1/5 — LOGIC_FORMAL 14-17
    {
        id: 'ld-form-1215-001',
        ageBand: '12-15',
        difficulty: 'expert',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_FORMAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['propositional-logic', 'biconditional', 'contrapositive'],
                emotional: [],
                logical: ['contrapositive', 'logical-equivalence', 'converse-fallacy'],
                mathematical: ['discrete-math'],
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
                en: "Given: 'If it snows, then school is cancelled.' (P → Q). Which of the following statements is LOGICALLY EQUIVALENT to this (always true at the same time)?",
                hi: "दिया गया: 'अगर बर्फ पड़ती है, तो स्कूल रद्द हो जाता है।' (P → Q)। निम्नलिखित में से कौन सा कथन इसके साथ तार्किक रूप से समतुल्य है (हमेशा एक साथ सच)?",
                es: "Dado: 'Si nieva, entonces se cancela el colegio.' (P → Q). ¿Cuál de las siguientes declaraciones es LÓGICAMENTE EQUIVALENTE a esta (siempre verdadera al mismo tiempo)?",



            },
            visualAssets: {
                background: 'bg/outdoor/snow',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "Which statement is logically equivalent to 'If P then Q'?",
            hi: "'अगर P तो Q' के साथ तार्किक रूप से समतुल्य कौन सा कथन है?",
            es: "¿Qué enunciado es lógicamente equivalente a 'Si P entonces Q'?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What is the contrapositive rule, and why is P → Q always equivalent to ¬Q → ¬P?",
                        hi: "विरोधधर्मी नियम क्या है, और P → Q हमेशा ¬Q → ¬P के समतुल्य क्यों है?",
                        es: "¿Cuál es la regla contrapositiva, y por qué P → Q es siempre equivalente a ¬Q → ¬P?",



                    },
                    required: true,
                    minLength: 25,
                },
            ],
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: "'If school is NOT cancelled, then it did NOT snow' (the contrapositive: ¬Q → ¬P)",
                    hi: "'अगर स्कूल रद्द नहीं हुआ, तो बर्फ नहीं पड़ी' (विरोधधर्मी: ¬Q → ¬P)",
                    es: "'Si el colegio NO se cancela, entonces NO ha nevado' (la contrapositiva: ¬Q → ¬P)",



                },
                emoji: '❄️↔️🏫',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Perfect! The CONTRAPOSITIVE of 'P → Q' is '¬Q → ¬P'. These two are logically equivalent — they are always true or false together.",
                            hi: "सही! 'P → Q' का विरोधधर्मी '¬Q → ¬P' है। ये दोनों तार्किक रूप से समतुल्य हैं — वे हमेशा एक साथ सच या गलत होते हैं।",
                            es: "¡Perfecto! La CONTRAPOSITIVA de 'P → Q' es '¬Q → ¬P'. Estas dos son lógicamente equivalentes — siempre son verdaderas o falsas juntas.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Proof: if school NOT cancelled → it must not have snowed (because snow always cancels school). The contrapositive preserves the logical truth.",
                            hi: "सबूत: अगर स्कूल रद्द नहीं हुआ → तो बर्फ नहीं पड़ी होगी (क्योंकि बर्फ हमेशा स्कूल रद्द करती है)। विरोधधर्मी तार्किक सच्चाई को बनाए रखता है।",
                            es: "Prueba: si el colegio NO se cancela → es que no ha nevado (porque la nieve siempre cancela el colegio). La contrapositiva preserva la verdad lógica.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "The CONVERSE ('Q → P': if school cancelled, then snow) is NOT equivalent. School can cancel for other reasons!",
                            hi: "विलोम ('Q → P': अगर स्कूल रद्द हुआ, तो बर्फ पड़ी) समतुल्य नहीं है। स्कूल अन्य कारणों से रद्द हो सकता है!",
                            es: "El RECÍPROCO ('Q → P': si el colegio se cancela, entonces ha nevado) NO es equivalente. ¡El colegio puede cancelarse por otras razones!",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "'If school is cancelled, then it snowed' (the converse: Q → P)",
                    hi: "'अगर स्कूल रद्द हुआ, तो बर्फ पड़ी' (विलोम: Q → P)",
                    es: "'Si el colegio se cancela, entonces ha nevado' (el recíproco: Q → P)",



                },
                emoji: '🏫→❄️',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This is the CONVERSE — not the equivalent. School can cancel for teacher strikes, floods, or other reasons, not just snow.",
                            hi: "यह विलोम है — समतुल्य नहीं। स्कूल शिक्षक हड़ताल, बाढ़, या अन्य कारणों से रद्द हो सकता है, केवल बर्फ से नहीं।",
                            es: "Este es el RECÍPROCO — no el equivalente. El colegio puede cancelarse por huelgas de profesores, inundaciones u otras razones, no solo por nieve.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Original: snow → cancellation. Converse: cancellation → snow. These say DIFFERENT things. They are not equivalent.",
                            hi: "मूल: बर्फ → रद्दीकरण। विलोम: रद्दीकरण → बर्फ। ये अलग-अलग बातें कहते हैं। वे समतुल्य नहीं हैं।",
                            es: "Original: nieve → cancelación. Recíproco: cancelación → nieve. Dicen cosas DIFERENTES. No son equivalentes.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "The equivalent statement is the CONTRAPOSITIVE: if NOT Q then NOT P. In our case: 'if school NOT cancelled → NOT snowing.'",
                            hi: "समतुल्य कथन विरोधधर्मी है: अगर NOT Q तो NOT P। हमारे मामले में: 'अगर स्कूल रद्द नहीं हुआ → बर्फ नहीं पड़ी।'",
                            es: "El enunciado equivalente es la CONTRAPOSITIVA: si NO Q entonces NO P. En nuestro caso: 'si el colegio NO se cancela → NO ha nevado.'",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "'If it did NOT snow, then school is NOT cancelled' (the inverse: ¬P → ¬Q)",
                    hi: "'अगर बर्फ नहीं पड़ी, तो स्कूल रद्द नहीं हुआ' (प्रतिलोम: ¬P → ¬Q)",
                    es: "'Si NO ha nevado, entonces el colegio NO se cancela' (la inversa: ¬P → ¬Q)",



                },
                emoji: '🚫❄️→🏫',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This is the INVERSE of P → Q, which is ¬P → ¬Q. The inverse is NOT logically equivalent to the original.",
                            hi: "यह P → Q का प्रतिलोम है, जो ¬P → ¬Q है। प्रतिलोम मूल के साथ तार्किक रूप से समतुल्य नहीं है।",
                            es: "Esta es la INVERSA de P → Q, que es ¬P → ¬Q. La inversa NO es lógicamente equivalente a la original.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Counter-example: a teacher strikes (not snow) can cancel school. So 'no snow' does NOT guarantee 'school is on'.",
                            hi: "प्रतिउदाहरण: एक शिक्षक हड़ताल (बर्फ नहीं) स्कूल रद्द कर सकती है। तो 'बर्फ नहीं' 'स्कूल चल रहा है' की गारंटी नहीं देती।",
                            es: "Contraejemplo: una huelga de profesores (no nieve) puede cancelar el colegio. Así que 'no nieve' NO garantiza 'el colegio está abierto'.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "P → Q is equivalent to its CONTRAPOSITIVE (¬Q → ¬P) only. Inverse and converse are NOT equivalent to the original.",
                            hi: "P → Q केवल अपने विरोधधर्मी (¬Q → ¬P) के साथ समतुल्य है। प्रतिलोम और विलोम मूल के साथ समतुल्य नहीं हैं।",
                            es: "P → Q solo es equivalente a su CONTRAPOSITIVA (¬Q → ¬P). Inversa y recíproco NO son equivalentes a la original.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-form-1215-002",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_FORMAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["symbolic-reasoning"],
                emotional: [],
                logical: ["validity-checking"],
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
            text: { en: "A child is working on truth table for complex AND/OR/NOT expression. The rule is clear and one clue is true.", hi: "एक बच्चा truth table for complex AND/OR/NOT expression पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en truth table for complex AND/OR/NOT expression. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does logic form help you choose the answer?", hi: "logic form तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda logic form a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this logic form question.", hi: "पहले, इस logic form प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de logic form." },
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
                        text: { en: "That gives the most reasonable answer for truth table for complex AND/OR/NOT expression.", hi: "यही truth table for complex AND/OR/NOT expression के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para truth table for complex AND/OR/NOT expression." },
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
                        text: { en: "That gives the most reasonable answer for truth table for complex AND/OR/NOT expression.", hi: "यही truth table for complex AND/OR/NOT expression के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para truth table for complex AND/OR/NOT expression." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-form-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_FORMAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["symbolic-reasoning"],
                emotional: [],
                logical: ["validity-checking"],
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
            text: { en: "A child is working on identifying a circular argument / begging the question. The rule is clear and one clue is true.", hi: "एक बच्चा identifying a circular argument / begging the question पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en identifying a circular argument / begging the question. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does logic form help you choose the answer?", hi: "logic form तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda logic form a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this logic form question.", hi: "पहले, इस logic form प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de logic form." },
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
                        text: { en: "That gives the most reasonable answer for identifying a circular argument / begging the question.", hi: "यही identifying a circular argument / begging the question के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para identifying a circular argument / begging the question." },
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
                        text: { en: "That gives the most reasonable answer for identifying a circular argument / begging the question.", hi: "यही identifying a circular argument / begging the question के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para identifying a circular argument / begging the question." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-form-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_FORMAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["symbolic-reasoning"],
                emotional: [],
                logical: ["validity-checking"],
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
            text: { en: "A child is working on quantifier logic — \"All\", \"Some\", \"None\". The rule is clear and one clue is true.", hi: "एक बच्चा quantifier logic — \"All\", \"Some\", \"None\" पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en quantifier logic — \"All\", \"Some\", \"None\". La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does logic form help you choose the answer?", hi: "logic form तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda logic form a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this logic form question.", hi: "पहले, इस logic form प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de logic form." },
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
                        text: { en: "That gives the most reasonable answer for quantifier logic — \"All\", \"Some\", \"None\".", hi: "यही quantifier logic — \"All\", \"Some\", \"None\" के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para quantifier logic — \"All\", \"Some\", \"None\"." },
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
                        text: { en: "That gives the most reasonable answer for quantifier logic — \"All\", \"Some\", \"None\".", hi: "यही quantifier logic — \"All\", \"Some\", \"None\" के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para quantifier logic — \"All\", \"Some\", \"None\"." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-form-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_FORMAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["symbolic-reasoning"],
                emotional: [],
                logical: ["validity-checking"],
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
            text: { en: "A child is working on disjunctive syllogism applied to real decision. The rule is clear and one clue is true.", hi: "एक बच्चा disjunctive syllogism applied to real decision पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en disjunctive syllogism applied to real decision. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does logic form help you choose the answer?", hi: "logic form तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda logic form a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this logic form question.", hi: "पहले, इस logic form प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de logic form." },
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
                        text: { en: "That gives the most reasonable answer for disjunctive syllogism applied to real decision.", hi: "यही disjunctive syllogism applied to real decision के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para disjunctive syllogism applied to real decision." },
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
                        text: { en: "That gives the most reasonable answer for disjunctive syllogism applied to real decision.", hi: "यही disjunctive syllogism applied to real decision के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para disjunctive syllogism applied to real decision." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];

export const logicFormalLogicQuestions = applyScenarioLocaleOverrides(
  baseLogicFormalLogicQuestions,
  logicFormalLogicQuestionsLocaleOverrides,
);

export default logicFormalLogicQuestions;
