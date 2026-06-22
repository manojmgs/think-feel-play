/**
 * Logic Detectives — Scenario Questions for Ages 11-13
 * ageBand: "8-12", difficulty: hard
 *
 * i18n: ALL user-facing text is LocalizedString { en, hi, es } (MODULE_BIBLE §13.2)
 * Skills: LOGIC_SYSTEMS, LOGIC_CRITICAL, LOGIC_HYPOTHESIS, LOGIC_METACOGNITION
 */
import type { ScenarioQuestion } from '../types/core';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicScenariosAge11to13LocaleOverrides } from './scenariosAge11to13Locales';
import { DOMAINS } from '@/constants/domains';

const baseLogicScenariosAge11to13: ScenarioQuestion[] = [
    {
        id: 'ld-8-12-03-group-project',
        ageBand: '8-12',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_SYSTEMS',
        domain: {
            primary: 'critical-thinking',
            secondary: ['creativity'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['sequencing', 'planning'],
                emotional: ['self-regulation'],
                logical: ['prioritization'],
                mathematical: [],
                scientific: [],
                linguistic: ['communication'],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: 'Your group presentation is tomorrow. Two teammates disagree about what to do next.',
                hi: 'तुम्हारी ग्रुप प्रेजेंटेशन कल है। दो टीम-साथी असहमत हैं कि आगे क्या करना है।',
                es: 'Tu presentación grupal es mañana. Dos compañeros no se ponen de acuerdo sobre qué hacer.',



            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking', secondary: 'char/humans/emotions/child_frustrated' },
                objects: ['obj/school/notebook_blue', 'ui/icons/list_clean'],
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
                        en: 'What trade-off did your choice create?',
                        hi: 'तुम्हारे चुनाव ने क्या समझौता किया?',
                        es: '¿Qué compromiso creó tu elección?',



                    },
                    required: true,
                    minLength: 10,
                },
                {
                    text: {
                        en: 'What will you try differently next attempt?',
                        hi: 'अगली बार तुम क्या अलग कोशिश करोगे?',
                        es: '¿Qué intentarás de manera diferente en el próximo intento?',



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
                    en: 'Make a quick list of tasks and pick the next smallest step',
                    hi: 'कार्यों की एक त्वरित सूची बनाओ और अगला सबसे छोटा कदम चुनो',
                    es: 'Haz una lista rápida de tareas y elige el siguiente paso más pequeño',



                },
                emoji: '📝',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You list what must be done and choose one clear next action.',
                            hi: 'तुम सूचीबद्ध करते हो कि क्या करना है और एक स्पष्ट अगला कदम चुनते हो।',
                            es: 'Listas lo que debe hacerse y eliges una acción siguiente clara.',



                        },
                        visual: 'ui/icons/list_clean',
                        sound: 'sfx/actions/scratch',
                    },
                    step2: {
                        text: {
                            en: 'The disagreement calms down because the next step is obvious.',
                            hi: 'असहमति शांत हो जाती है क्योंकि अगला कदम स्पष्ट है।',
                            es: 'El desacuerdo se calma porque el siguiente paso es obvio.',



                        },
                        visual: 'char/humans/emotions/child_calm',
                        sound: 'sfx/emotions/happy_chime',
                    },
                    step3: {
                        text: {
                            en: 'The project moves forward without wasting time.',
                            hi: 'प्रोजेक्ट समय बर्बाद किए बिना आगे बढ़ता है।',
                            es: 'El proyecto avanza sin perder tiempo.',



                        },
                        visual: 'vfx/particles/stars_burst',
                        sound: 'sfx/emotions/happy_chime',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Pick one teammate's idea immediately to end the argument",
                    hi: 'बहस खत्म करने के लिए तुरंत एक टीम-साथी का विचार चुनो',
                    es: 'Elige la idea de un compañero inmediatamente para terminar la discusión',



                },
                emoji: '⚡',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'The argument stops, but one person feels ignored.',
                            hi: 'बहस रुक जाती है, लेकिन एक व्यक्ति को उपेक्षित महसूस होता है।',
                            es: 'La discusión para, pero una persona se siente ignorada.',



                        },
                        visual: 'char/humans/emotions/child_sad',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'They participate less, and the group loses a good idea.',
                            hi: 'वे कम भाग लेते हैं, और ग्रुप एक अच्छा विचार खो देता है।',
                            es: 'Participa menos y el grupo pierde una buena idea.',



                        },
                        visual: 'ui/icons/question_mark',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'The project works, but weaker than it could be.',
                            hi: 'प्रोजेक्ट काम करता है, लेकिन उतना मजबूत नहीं जितना हो सकता था।',
                            es: 'El proyecto funciona, pero más débil de lo que podría ser.',



                        },
                        visual: 'ui/icons/progress_half',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: "How can you move forward without losing someone's effort?",
                        hi: "किसी की मेहनत खोए बिना आगे कैसे बढ़ सकते हो?",
                        es: '¿Cómo puedes avanzar sin perder el esfuerzo de alguien?',



                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: 'Avoid the problem and wait for them to stop arguing',
                    hi: 'समस्या से बचो और उनके बहस बंद करने का इंतजार करो',
                    es: 'Evitar el problema y esperar a que dejen de discutir',



                },
                emoji: '🕳️',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Time passes and the task list doesn't get done.",
                            hi: 'समय बीत जाता है और कार्य सूची पूरी नहीं होती।',
                            es: 'Pasa el tiempo y la lista de tareas no se completa.',



                        },
                        visual: 'ui/icons/timer_warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'The disagreement grows because nothing changes.',
                            hi: 'असहमति बढ़ती है क्योंकि कुछ नहीं बदलता।',
                            es: 'El desacuerdo crece porque nada cambia.',



                        },
                        visual: 'char/humans/emotions/child_frustrated',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'You feel rushed the night before the presentation.',
                            hi: 'प्रेजेंटेशन से पहले की रात तुम जल्दबाजी महसूस करते हो।',
                            es: 'Te sientes apresurado la noche anterior a la presentación.',



                        },
                        visual: 'char/humans/emotions/child_worried',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: "What's one small action that reduces the conflict and moves work forward?",
                        hi: 'एक छोटी सी कार्रवाई क्या है जो संघर्ष को कम करे और काम को आगे बढ़ाए?',
                        es: '¿Cuál es una pequeña acción que reduce el conflicto y hace avanzar el trabajo?',



                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "Do the whole project alone so it's done right",
                    hi: 'पूरे प्रोजेक्ट को अकेले करो ताकि यह सही हो',
                    es: 'Hacer todo el proyecto solo para que esté bien hecho',



                },
                emoji: '🏋️',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "You work hard, but it's too much for one person.",
                            hi: 'तुम मेहनत करते हो, लेकिन एक व्यक्ति के लिए यह बहुत ज्यादा है।',
                            es: 'Trabajas duro, pero es demasiado para una sola persona.',



                        },
                        visual: 'char/humans/emotions/child_tired',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: "Teammates disconnect because they aren't involved.",
                            hi: 'टीम-साथी अलग हो जाते हैं क्योंकि वे शामिल नहीं हैं।',
                            es: 'Los compañeros se desconectan porque no están involucrados.',



                        },
                        visual: 'char/humans/emotions/child_sad',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: "The presentation feels messy because the group isn't aligned.",
                            hi: 'प्रेजेंटेशन अस्त-व्यस्त लगती है क्योंकि ग्रुप एकजुट नहीं है।',
                            es: 'La presentación parece desordenada porque el grupo no está alineado.',



                        },
                        visual: 'ui/icons/list_messy',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'How can you use the team instead of carrying everything?',
                        hi: 'सब कुछ अकेले उठाने के बजाय टीम का उपयोग कैसे कर सकते हो?',
                        es: '¿Cómo puedes usar al equipo en vez de cargarlo todo?',



                    },
                },
            },
        ],
    },
    {
        id: 'ld-11-13-hypothesis-001',
        ageBand: '8-12',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_HYPOTHESIS',
        domain: {
            primary: 'science',
            secondary: ['critical-thinking'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['hypothesis-testing', 'observation'],
                emotional: [],
                logical: ['inference', 'evidence-evaluation'],
                mathematical: [],
                scientific: ['experimental-design'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Your class plant is growing slower than everyone else's. You think it might be the water or the light.",
                hi: "तुम्हारी क्लास का पौधा बाकी सबके पौधों से धीमे उग रहा है। तुम्हें लगता है यह पानी या रोशनी की वजह हो सकती है।",
                es: 'La planta de tu clase crece más lenta que las demás. Crees que puede ser el agua o la luz.',



            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/nature/plant_small', 'obj/tools/watering_can'],
            },
        },
        challenge: {
            en: 'How do you figure out which factor is causing slow growth?',
            hi: 'तुम कैसे पता लगाते हो कि धीमी वृद्धि का कारण कौन सा कारक है?',
            es: '¿Cómo averiguas qué factor está causando el crecimiento lento?',



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: 'What would change if your hypothesis were wrong?',
                        hi: 'अगर तुम्हारी परिकल्पना गलत होती तो क्या बदलता?',
                        es: '¿Qué cambiaría si tu hipótesis fuera incorrecta?',



                    },
                    required: true,
                    minLength: 10,
                },
                {
                    text: {
                        en: 'How would you set up the experiment differently?',
                        hi: 'तुम प्रयोग को अलग तरीके से कैसे सेट करोगे?',
                        es: '¿Cómo prepararías el experimento de manera diferente?',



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
                    en: 'Change only the water amount for one week, keep everything else the same',
                    hi: 'केवल एक सप्ताह के लिए पानी की मात्रा बदलो, बाकी सब समान रखो',
                    es: 'Cambia solo la cantidad de agua por una semana, mantén todo lo demás igual',



                },
                emoji: '🧪',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You test one variable at a time — water this week.',
                            hi: 'तुम एक समय में एक चर का परीक्षण करते हो — इस सप्ताह पानी।',
                            es: 'Pruebas una variable a la vez — el agua esta semana.',



                        },
                        visual: 'obj/tools/watering_can',
                        sound: 'sfx/actions/pour',
                    },
                    step2: {
                        text: {
                            en: 'The plant responds — you see a change in growth rate.',
                            hi: 'पौधा प्रतिक्रिया करता है — तुम विकास दर में बदलाव देखते हो।',
                            es: 'La planta responde — ves un cambio en la tasa de crecimiento.',



                        },
                        visual: 'obj/nature/plant_small',
                        sound: 'sfx/emotions/happy_chime',
                    },
                    step3: {
                        text: {
                            en: 'You now have evidence about water. Next you can test light separately.',
                            hi: 'अब तुम्हारे पास पानी के बारे में सबूत है। अगली बार तुम रोशनी का अलग से परीक्षण कर सकते हो।',
                            es: 'Ahora tienes evidencia sobre el agua. Luego puedes probar la luz por separado.',



                        },
                        visual: 'char/humans/emotions/child_thinking',
                        sound: 'sfx/emotions/happy_chime',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: 'Change both the water and the position near the window at the same time',
                    hi: 'एक साथ पानी और खिड़की के पास की स्थिति दोनों बदलो',
                    es: 'Cambia tanto el agua como la posición cerca de la ventana al mismo tiempo',



                },
                emoji: '🔄',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You change two things at once.',
                            hi: 'तुम एक साथ दो चीजें बदलते हो।',
                            es: 'Cambias dos cosas a la vez.',



                        },
                        visual: 'obj/nature/plant_small',
                        sound: 'sfx/actions/tap',
                    },
                    step2: {
                        text: {
                            en: 'The plant improves, but you cannot tell which change helped.',
                            hi: 'पौधा सुधरता है, लेकिन तुम नहीं बता सकते कि किस बदलाव ने मदद की।',
                            es: 'La planta mejora, pero no puedes saber qué cambio ayudó.',



                        },
                        visual: 'ui/icons/question_mark',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: "You still don't know the actual cause.",
                            hi: 'तुम अभी भी वास्तविक कारण नहीं जानते।',
                            es: 'Todavía no sabes la causa real.',



                        },
                        visual: 'char/humans/emotions/child_confused',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'How can you isolate the variable you are testing?',
                        hi: 'तुम जिस चर का परीक्षण कर रहे हो उसे कैसे अलग कर सकते हो?',
                        es: '¿Cómo puedes aislar la variable que estás probando?',



                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: 'Ask the teacher which factor is probably causing it',
                    hi: 'शिक्षक से पूछो कि संभवतः कौन सा कारक इसका कारण है',
                    es: 'Preguntarle al maestro qué factor probablemente lo causa',



                },
                emoji: '👩‍🏫',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'The teacher gives an opinion, but no experiment was done.',
                            hi: 'शिक्षक एक राय देते हैं, लेकिन कोई प्रयोग नहीं किया गया।',
                            es: 'El maestro da una opinión, pero no se hizo ningún experimento.',



                        },
                        visual: 'char/humans/emotions/adult_calm',
                        sound: 'sfx/actions/talk',
                    },
                    step2: {
                        text: {
                            en: 'You follow the advice but it might not apply to your specific plant.',
                            hi: 'तुम सलाह का पालन करते हो लेकिन यह तुम्हारे विशेष पौधे पर लागू नहीं हो सकती।',
                            es: 'Sigues el consejo pero puede que no aplique a tu planta específica.',



                        },
                        visual: 'obj/nature/plant_small',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: "You don't develop the skill of testing your own hypotheses.",
                            hi: 'तुम अपनी परिकल्पनाओं का परीक्षण करने का कौशल विकसित नहीं करते।',
                            es: 'No desarrollas la habilidad de probar tus propias hipótesis.',



                        },
                        visual: 'ui/icons/question_mark',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'How can you design a test to check for yourself?',
                        hi: 'तुम खुद जाँचने के लिए एक परीक्षण कैसे डिजाइन कर सकते हो?',
                        es: '¿Cómo puedes diseñar una prueba para comprobarlo tú mismo?',



                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: 'Give up and get a new plant',
                    hi: 'हार मानो और एक नया पौधा लो',
                    es: 'Rendirse y conseguir una planta nueva',



                },
                emoji: '🌱',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'A new plant starts fresh, but the mystery remains unsolved.',
                            hi: 'एक नया पौधा शुरू होता है, लेकिन रहस्य अनसुलझा रहता है।',
                            es: 'Una planta nueva empieza de cero, pero el misterio sigue sin resolverse.',



                        },
                        visual: 'obj/nature/plant_small',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'The same problem might happen to the new plant.',
                            hi: 'नए पौधे के साथ भी वही समस्या हो सकती है।',
                            es: 'El mismo problema podría pasarle a la planta nueva.',



                        },
                        visual: 'char/humans/emotions/child_worried',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'You missed a chance to learn something real about cause and effect.',
                            hi: 'तुमने कारण और प्रभाव के बारे में कुछ वास्तविक सीखने का अवसर गँवा दिया।',
                            es: 'Perdiste la oportunidad de aprender algo real sobre causa y efecto.',



                        },
                        visual: 'ui/icons/progress_half',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'What is the simplest first test you could try before giving up?',
                        hi: 'हार मानने से पहले तुम कौन सा सबसे सरल पहला परीक्षण कर सकते हो?',
                        es: '¿Cuál es la prueba más sencilla que podrías intentar antes de rendirte?',



                    },
                },
            },
        ],
    },
];

export const logicScenariosAge11to13 = applyScenarioLocaleOverrides(
    baseLogicScenariosAge11to13,
    logicScenariosAge11to13LocaleOverrides,
);

export default logicScenariosAge11to13;
