/**
 * Logic Detectives — Scenario Questions for Ages 14-17
 * ageBand: "12-15", difficulty: medium/hard/expert
 *
 * i18n: ALL user-facing text is LocalizedString { en, hi, es } (MODULE_BIBLE §13.2)
 *
 * Per SCENARIOQUESTIONS_TECHNICAL §3.3-3.4:
 * - postSolutionAnalysis available (summary + optional deep-dive)
 * - Planning tokens enabled (start 5, max 10)
 * - Reflection gate triggersAfter = 3
 *
 * Skills: LOGIC_FORMAL, LOGIC_CRITICAL, LOGIC_SYSTEMS, LOGIC_METACOGNITION, LOGIC_HYPOTHESIS
 */
import type { ScenarioQuestion } from '../types/core';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicScenariosAge14to17LocaleOverrides } from './scenariosAge14to17Locales';
import { DOMAINS } from '@/constants/domains';

const baseLogicScenariosAge14to17: ScenarioQuestion[] = [
    {
        id: 'ld-12-15-01-contradiction',
        ageBand: '12-15',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_CRITICAL',
        domain: {
            primary: 'critical-thinking',
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['hypothesis-testing', 'inference'],
                emotional: [],
                logical: ['contradiction-detection'],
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
                en: "Two witnesses describe the same event, but the timelines don't match.",
                hi: 'दो गवाह एक ही घटना का वर्णन करते हैं, लेकिन समय-रेखाएँ मेल नहीं खातीं।',
                es: 'Dos testigos describen el mismo evento, pero las cronologías no coinciden.',



            },
            visualAssets: {
                background: 'bg/indoor/cityhall/interview_room',
                characters: { main: 'char/humans/emotions/teen_thinking', secondary: 'char/humans/emotions/adult_nervous' },
                objects: ['obj/tools/notepad', 'ui/icons/clock'],
            },
        },
        challenge: {
            en: 'What should you do first?',
            hi: 'तुम्हें पहले क्या करना चाहिए?',
            es: '¿Qué deberías hacer primero?',



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: 'What assumption did you make that might be wrong?',
                        hi: 'तुमने कौन सी धारणा बनाई जो गलत हो सकती है?',
                        es: '¿Qué suposición hiciste que podría ser incorrecta?',



                    },
                    required: true,
                    minLength: 15,
                },
                {
                    text: {
                        en: 'What evidence will you seek next?',
                        hi: 'अगली बार तुम कौन सा सबूत ढूंढोगे?',
                        es: '¿Qué evidencia buscarás a continuación?',



                    },
                    required: true,
                    minLength: 15,
                },
            ],
        },
        postSolutionAnalysis: {
            summary: {
                en: 'You treated contradictions as data and looked for a testable explanation.',
                hi: 'तुमने विरोधाभासों को डेटा के रूप में माना और एक परीक्षण योग्य व्याख्या की तलाश की।',
                es: 'Trataste las contradicciones como datos y buscaste una explicación comprobable.',



            },
            deepDive: {
                empathy: {
                    score: 70,
                    explanation: {
                        en: 'You considered why someone might remember details differently.',
                        hi: 'तुमने सोचा कि कोई विवरण अलग तरह से क्यों याद कर सकता है।',
                        es: 'Consideraste por qué alguien podría recordar los detalles de manera diferente.',



                    },
                },
                longTermThinking: {
                    score: 80,
                    explanation: {
                        en: 'You focused on what evidence could still be checked later.',
                        hi: 'तुमने ध्यान दिया कि बाद में क्या सबूत जाँचा जा सकता है।',
                        es: 'Te enfocaste en qué evidencia aún podría verificarse después.',



                    },
                },
                fairness: {
                    score: 85,
                    explanation: {
                        en: 'You avoided blaming and instead validated with facts.',
                        hi: 'तुमने दोष देने से बचे और इसके बजाय तथ्यों से सत्यापित किया।',
                        es: 'Evitaste culpar y en su lugar validaste con hechos.',



                    },
                },
            },
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: 'Write down both timelines and mark the contradiction clearly',
                    hi: 'दोनों समय-रेखाएँ लिखो और विरोधाभास को स्पष्ट रूप से चिह्नित करो',
                    es: 'Escribe ambas cronologías y marca la contradicción claramente',



                },
                emoji: '🧾',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You capture both versions without choosing a side.',
                            hi: 'तुम कोई पक्ष चुने बिना दोनों संस्करण कैप्चर करते हो।',
                            es: 'Capturas ambas versiones sin tomar partido.',



                        },
                        visual: 'obj/tools/notepad',
                        sound: 'sfx/actions/scratch',
                    },
                    step2: {
                        text: {
                            en: 'The contradiction becomes obvious and specific.',
                            hi: 'विरोधाभास स्पष्ट और विशिष्ट हो जाता है।',
                            es: 'La contradicción se vuelve obvia y específica.',



                        },
                        visual: 'ui/icons/clock',
                        sound: 'sfx/emotions/happy_chime',
                    },
                    step3: {
                        text: {
                            en: 'You can now ask targeted follow-up questions.',
                            hi: 'अब तुम लक्षित अनुवर्ती प्रश्न पूछ सकते हो।',
                            es: 'Ahora puedes hacer preguntas de seguimiento específicas.',



                        },
                        visual: 'char/humans/emotions/teen_thinking',
                        sound: 'sfx/emotions/happy_chime',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: 'Pick the witness who sounds more confident',
                    hi: 'वह गवाह चुनो जो अधिक आत्मविश्वासी लगता है',
                    es: 'Elegir al testigo que suena más seguro',



                },
                emoji: '🎭',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'Confidence feels convincing, so you commit early.',
                            hi: 'आत्मविश्वास मनाने वाला लगता है, इसलिए तुम जल्दी प्रतिबद्ध हो जाते हो।',
                            es: 'La confianza parece convincente, así que te comprometes pronto.',



                        },
                        visual: 'char/humans/emotions/adult_nervous',
                        sound: 'sfx/emotions/surprise',
                    },
                    step2: {
                        text: {
                            en: 'Later evidence conflicts and your theory collapses.',
                            hi: 'बाद के सबूत विरोध करते हैं और तुम्हारी थ्योरी टूट जाती है।',
                            es: 'La evidencia posterior contradice y tu teoría se derrumba.',



                        },
                        visual: 'ui/icons/warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'You have to restart with less time and more bias.',
                            hi: 'तुम्हें कम समय और अधिक पूर्वाग्रह के साथ फिर से शुरू करना होगा।',
                            es: 'Tienes que empezar de nuevo con menos tiempo y más sesgo.',



                        },
                        visual: 'ui/icons/timer_warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'How can you keep uncertainty without freezing?',
                        hi: 'बिना रुके अनिश्चितता कैसे बनाए रख सकते हो?',
                        es: '¿Cómo puedes mantener la incertidumbre sin paralizarte?',



                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: 'Argue with both witnesses until one changes their story',
                    hi: 'दोनों गवाहों से बहस करो जब तक एक अपनी कहानी नहीं बदलता',
                    es: 'Discutir con ambos testigos hasta que uno cambie su historia',



                },
                emoji: '🗯️',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'The conversation becomes defensive.',
                            hi: 'बातचीत रक्षात्मक हो जाती है।',
                            es: 'La conversación se vuelve defensiva.',



                        },
                        visual: 'char/humans/emotions/adult_nervous',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'You get fewer reliable details, not more.',
                            hi: 'तुम्हें कम विश्वसनीय विवरण मिलते हैं, अधिक नहीं।',
                            es: 'Obtienes menos detalles confiables, no más.',



                        },
                        visual: 'ui/icons/question_mark',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'The contradiction remains, but trust drops.',
                            hi: 'विरोधाभास बना रहता है, लेकिन विश्वास कम हो जाता है।',
                            es: 'La contradicción permanece, pero la confianza cae.',



                        },
                        visual: 'ui/icons/progress_half',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: "What's a calmer way to collect data before judging?",
                        hi: 'निर्णय लेने से पहले डेटा एकत्र करने का एक शांत तरीका क्या है?',
                        es: '¿Cuál es una forma más tranquila de recopilar datos antes de juzgar?',



                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: 'Ignore the contradiction and move on',
                    hi: 'विरोधाभास को नजरअंदाज करो और आगे बढ़ो',
                    es: 'Ignorar la contradicción y seguir adelante',



                },
                emoji: '🚫',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You keep going, but the mismatch stays hidden.',
                            hi: 'तुम आगे बढ़ते रहते हो, लेकिन विसंगति छिपी रहती है।',
                            es: 'Sigues adelante, pero la discrepancia sigue oculta.',



                        },
                        visual: 'ui/icons/list_messy',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'A later step fails because the timeline matters.',
                            hi: 'एक बाद का कदम विफल हो जाता है क्योंकि समय-रेखा मायने रखती है।',
                            es: 'Un paso posterior falla porque la cronología importa.',



                        },
                        visual: 'ui/icons/warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: "You lose time because you didn't resolve the core issue.",
                            hi: 'तुम समय खो देते हो क्योंकि तुमने मूल समस्या को हल नहीं किया।',
                            es: 'Pierdes tiempo porque no resolviste el problema central.',



                        },
                        visual: 'ui/icons/timer_warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'Which single mismatch is most important to verify first?',
                        hi: 'पहले सत्यापित करने के लिए कौन सी एकल विसंगति सबसे महत्वपूर्ण है?',
                        es: '¿Cuál discrepancia individual es más importante verificar primero?',



                    },
                },
            },
        ],
    },
    {
        id: 'ld-12-15-02-tradeoff-policy',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_SYSTEMS',
        domain: {
            primary: 'critical-thinking',
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['tradeoff-thinking', 'systems-thinking'],
                emotional: [],
                logical: ['constraint-checking'],
                mathematical: [],
                scientific: [],
                linguistic: ['reasoning'],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: 'Your school wants to reduce phone distractions, but students need access for emergencies.',
                hi: 'तुम्हारा स्कूल फोन के विकर्षण को कम करना चाहता है, लेकिन छात्रों को आपातकाल के लिए पहुँच चाहिए।',
                es: 'Tu escuela quiere reducir las distracciones del teléfono, pero los estudiantes necesitan acceso para emergencias.',



            },
            visualAssets: {
                background: 'bg/indoor/schoolhall/hallway_day',
                characters: { main: 'char/humans/emotions/teen_thinking', secondary: 'char/humans/emotions/adult_calm' },
                objects: ['obj/devices/phone_black', 'ui/icons/balance_scale'],
            },
        },
        challenge: {
            en: 'What should you do first?',
            hi: 'तुम्हें पहले क्या करना चाहिए?',
            es: '¿Qué deberías hacer primero?',



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: 'Which trade-off did you prioritize, and why?',
                        hi: 'तुमने कौन से समझौते को प्राथमिकता दी, और क्यों?',
                        es: '¿Qué compromiso priorizaste y por qué?',



                    },
                    required: true,
                    minLength: 15,
                },
                {
                    text: {
                        en: 'What constraint did you ignore that you should include?',
                        hi: 'तुमने कौन सी बाधा को नजरअंदाज किया जिसे शामिल करना चाहिए था?',
                        es: '¿Qué restricción ignoraste que deberías incluir?',



                    },
                    required: true,
                    minLength: 15,
                },
            ],
        },
        postSolutionAnalysis: {
            summary: {
                en: 'You made trade-offs explicit and designed a rule that can be tested and adjusted.',
                hi: 'तुमने समझौतों को स्पष्ट किया और एक ऐसा नियम बनाया जिसे परीक्षण और समायोजित किया जा सकता है।',
                es: 'Hiciste explícitos los compromisos y diseñaste una regla que puede probarse y ajustarse.',



            },
            deepDive: {
                empathy: {
                    score: 75,
                    explanation: {
                        en: 'You considered both student needs and teacher focus.',
                        hi: 'तुमने छात्रों की जरूरतों और शिक्षक के फोकस दोनों पर विचार किया।',
                        es: 'Consideraste tanto las necesidades de los estudiantes como el enfoque del maestro.',



                    },
                },
                longTermThinking: {
                    score: 85,
                    explanation: {
                        en: 'You designed something sustainable, not just strict.',
                        hi: 'तुमने कुछ ऐसा बनाया जो टिकाऊ है, न केवल सख्त।',
                        es: 'Diseñaste algo sostenible, no solo estricto.',



                    },
                },
                fairness: {
                    score: 80,
                    explanation: {
                        en: 'You aimed for a rule that applies consistently with exceptions.',
                        hi: 'तुमने एक ऐसे नियम का लक्ष्य रखा जो अपवादों के साथ लगातार लागू होता है।',
                        es: 'Buscaste una regla que se aplique de manera consistente con excepciones.',



                    },
                },
            },
        },
        choices: [
            {
                id: 'a',
                action: {
                    en: 'List the goals and constraints, then propose a trial policy with a review date',
                    hi: 'लक्ष्यों और बाधाओं की सूची बनाओ, फिर समीक्षा तिथि के साथ एक परीक्षण नीति प्रस्तावित करो',
                    es: 'Lista los objetivos y restricciones, luego propone una política de prueba con fecha de revisión',



                },
                emoji: '⚖️',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You name the real goals (focus + safety) and the constraints.',
                            hi: 'तुम वास्तविक लक्ष्यों (फोकस + सुरक्षा) और बाधाओं का नाम लेते हो।',
                            es: 'Nombras los objetivos reales (concentración + seguridad) y las restricciones.',



                        },
                        visual: 'ui/icons/balance_scale',
                        sound: 'sfx/actions/scratch',
                    },
                    step2: {
                        text: {
                            en: 'You propose a trial with clear exceptions and a check-in date.',
                            hi: 'तुम स्पष्ट अपवादों और एक जाँच तिथि के साथ एक परीक्षण प्रस्तावित करते हो।',
                            es: 'Propones un ensayo con excepciones claras y una fecha de revisión.',



                        },
                        visual: 'ui/icons/calendar',
                        sound: 'sfx/emotions/happy_chime',
                    },
                    step3: {
                        text: {
                            en: 'The policy can improve over time based on real data.',
                            hi: 'नीति वास्तविक डेटा के आधार पर समय के साथ सुधर सकती है।',
                            es: 'La política puede mejorar con el tiempo basándose en datos reales.',



                        },
                        visual: 'ui/icons/progress_up',
                        sound: 'sfx/emotions/happy_chime',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: 'Ban phones completely with no exceptions',
                    hi: 'बिना किसी अपवाद के फोन को पूरी तरह प्रतिबंधित करो',
                    es: 'Prohibir los teléfonos completamente sin excepciones',



                },
                emoji: '⛔',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'Distractions drop, but emergencies become harder.',
                            hi: 'विकर्षण कम होते हैं, लेकिन आपातकाल कठिन हो जाते हैं।',
                            es: 'Las distracciones bajan, pero las emergencias se vuelven más difíciles.',



                        },
                        visual: 'ui/icons/warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'Students try to hide phones, creating more conflict.',
                            hi: 'छात्र फोन छिपाने की कोशिश करते हैं, जिससे अधिक संघर्ष होता है।',
                            es: 'Los estudiantes intentan esconder los teléfonos, creando más conflictos.',



                        },
                        visual: 'ui/icons/question_mark',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'The rule becomes unenforceable and trust drops.',
                            hi: 'नियम लागू नहीं हो पाता और विश्वास कम हो जाता है।',
                            es: 'La regla se vuelve inaplicable y la confianza cae.',



                        },
                        visual: 'ui/icons/progress_down',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'How can you protect safety while reducing distraction?',
                        hi: 'विकर्षण कम करते हुए सुरक्षा की रक्षा कैसे कर सकते हो?',
                        es: '¿Cómo puedes proteger la seguridad mientras reduces las distracciones?',



                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "Do nothing because it's too complicated",
                    hi: 'कुछ न करो क्योंकि यह बहुत जटिल है',
                    es: 'No hacer nada porque es demasiado complicado',



                },
                emoji: '🫥',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'The same problems keep happening daily.',
                            hi: 'वही समस्याएँ हर दिन होती रहती हैं।',
                            es: 'Los mismos problemas siguen ocurriendo a diario.',



                        },
                        visual: 'bg/indoor/schoolhall/hallway_day',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'Teachers and students get more frustrated.',
                            hi: 'शिक्षक और छात्र अधिक निराश हो जाते हैं।',
                            es: 'Los maestros y los estudiantes se vuelven más frustrados.',



                        },
                        visual: 'char/humans/emotions/adult_calm',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'You lose the chance to test and improve a solution.',
                            hi: 'तुम एक समाधान का परीक्षण और सुधार करने का मौका खो देते हो।',
                            es: 'Pierdes la oportunidad de probar y mejorar una solución.',



                        },
                        visual: 'ui/icons/progress_half',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: "What's one small policy you can test for a week?",
                        hi: 'एक छोटी नीति क्या है जिसे तुम एक सप्ताह के लिए परीक्षण कर सकते हो?',
                        es: '¿Cuál es una pequeña política que puedes probar durante una semana?',



                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: 'Let every teacher decide a different rule',
                    hi: 'हर शिक्षक को अलग-अलग नियम तय करने दो',
                    es: 'Dejar que cada maestro decida una regla diferente',



                },
                emoji: '🧩',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'Rules change from class to class.',
                            hi: 'क्लास से क्लास में नियम बदलते हैं।',
                            es: 'Las reglas cambian de clase en clase.',



                        },
                        visual: 'ui/icons/list_messy',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: "Students can't predict what's allowed.",
                            hi: 'छात्र यह अनुमान नहीं लगा सकते कि क्या अनुमति है।',
                            es: 'Los estudiantes no pueden predecir qué está permitido.',



                        },
                        visual: 'char/humans/emotions/teen_confused',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'Confusion increases arguments and reduces fairness.',
                            hi: 'भ्रम से बहसें बढ़ती हैं और निष्पक्षता कम होती है।',
                            es: 'La confusión aumenta los argumentos y reduce la equidad.',



                        },
                        visual: 'ui/icons/warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'How can you keep consistency while allowing necessary exceptions?',
                        hi: 'जरूरी अपवादों की अनुमति देते हुए निरंतरता कैसे बनाए रख सकते हो?',
                        es: '¿Cómo puedes mantener la coherencia permitiendo las excepciones necesarias?',



                    },
                },
            },
        ],
    },
];

export const logicScenariosAge14to17 = applyScenarioLocaleOverrides(
    baseLogicScenariosAge14to17,
    logicScenariosAge14to17LocaleOverrides,
);

export default logicScenariosAge14to17;
