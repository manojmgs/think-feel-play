/**
 * Logic Detectives — Scenario Questions for Ages 8-10
 * ageBand: "8-12", difficulty: easy/medium
 *
 * i18n: ALL user-facing text is LocalizedString { en, hi, es } (MODULE_BIBLE §13.2)
 *
 * Per SCENARIOQUESTIONS_TECHNICAL §2:
 * - 3-step consequence chain per choice (step1 → step2 → step3)
 * - No right/wrong labels — outcome tag internal only
 * - reflectionGate.triggersAfter = 3
 * - rationalePrompt: enabled, soft
 *
 * Skills: LOGIC_DEDUCTIVE, LOGIC_CAUSE_EFFECT, LOGIC_STRATEGIC, LOGIC_PROBLEM_SOLVING
 */
import type { ScenarioQuestion } from '../types/core';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicScenariosAge8to10LocaleOverrides } from './scenariosAge8to10Locales';
import { DOMAINS } from '@/constants/domains';

const baseLogicScenariosAge8to10: ScenarioQuestion[] = [
    {
        id: 'ld-8-12-01-lost-notebook',
        ageBand: '8-12',
        difficulty: 'easy',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_DEDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: ['language'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['cause-effect', 'attention-to-detail'],
                emotional: [],
                logical: ['evidence-checking'],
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
                en: "You can't find your science notebook. Class starts in 5 minutes.",
                hi: 'तुम्हारी साइंस की नोटबुक नहीं मिल रही। क्लास 5 मिनट में शुरू होती है।',
                es: 'No encuentras tu cuaderno de ciencias. La clase empieza en 5 minutos.',



            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue', 'obj/school/backpack_red'],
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
                        en: 'What pattern do you notice in your tries?',
                        hi: 'तुमने अपनी कोशिशों में क्या पैटर्न देखा?',
                        es: '¿Qué patrón notas en tus intentos?',



                    },
                    required: true,
                    minLength: 10,
                },
                {
                    text: {
                        en: 'What will you do differently on the next attempt?',
                        hi: 'अगली बार तुम क्या अलग करोगे?',
                        es: '¿Qué harás de manera diferente en el próximo intento?',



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
                    en: 'Check the last place you used it (desk → backpack)',
                    hi: 'वह जगह जाँचो जहाँ तुमने आखिरी बार इसे रखा था (मेज → बैग)',
                    es: 'Revisa el último lugar donde lo usaste (escritorio → mochila)',



                },
                emoji: '🧭',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You retrace your steps and look in one place at a time.',
                            hi: 'तुम अपने कदम वापस लेते हो और एक-एक जगह देखते हो।',
                            es: 'Recorres tus pasos y miras en un lugar a la vez.',



                        },
                        visual: 'vfx/transitions/fade_in',
                        sound: 'sfx/actions/looking',
                    },
                    step2: {
                        text: {
                            en: 'You notice the notebook is tucked behind a folder.',
                            hi: 'तुम देखते हो कि नोटबुक एक फोल्डर के पीछे छिपी है।',
                            es: 'Notas que el cuaderno está metido detrás de una carpeta.',



                        },
                        visual: 'obj/school/notebook_blue',
                        sound: 'sfx/emotions/happy_chime',
                    },
                    step3: {
                        text: {
                            en: 'You walk into class calm and ready.',
                            hi: 'तुम शांत और तैयार होकर क्लास में जाते हो।',
                            es: 'Entras a clase tranquilo y preparado.',



                        },
                        visual: 'char/humans/emotions/child_calm',
                        sound: 'sfx/emotions/happy_chime',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: 'Dump everything out of your backpack fast',
                    hi: 'अपने बैग का सारा सामान जल्दी से बाहर निकाल दो',
                    es: 'Vacía todo de tu mochila rápidamente',



                },
                emoji: '🧺',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'Papers spill everywhere and items roll away.',
                            hi: 'कागज हर जगह बिखर जाते हैं और चीजें दूर चली जाती हैं।',
                            es: 'Los papeles se esparcen por todas partes y las cosas ruedan lejos.',



                        },
                        visual: 'vfx/particles/stars_burst',
                        sound: 'sfx/actions/drop',
                    },
                    step2: {
                        text: {
                            en: "You find some things, but it's hard to see what's missing.",
                            hi: 'तुम्हें कुछ चीजें मिलती हैं, लेकिन यह देखना मुश्किल है कि क्या गायब है।',
                            es: 'Encuentras algunas cosas, pero es difícil ver qué falta.',



                        },
                        visual: 'obj/school/backpack_red',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'Time runs down and you feel rushed.',
                            hi: 'समय कम हो जाता है और तुम जल्दी महसूस करते हो।',
                            es: 'El tiempo se agota y te sientes apresurado.',



                        },
                        visual: 'ui/icons/timer_warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: "What's a calmer, step-by-step way to search?",
                        hi: 'खोजने का एक शांत, कदम-दर-कदम तरीका क्या है?',
                        es: '¿Cuál es una manera más tranquila y paso a paso de buscar?',



                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: 'Ask a friend to look while you do something else',
                    hi: 'किसी दोस्त से ढूंढने के लिए कहो जबकि तुम कुछ और करते हो',
                    es: 'Pídele a un amigo que busque mientras tú haces otra cosa',



                },
                emoji: '🤝',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Your friend looks, but they don't know your routine.",
                            hi: 'तुम्हारा दोस्त ढूंढता है, लेकिन उन्हें तुम्हारी दिनचर्या नहीं पता।',
                            es: 'Tu amigo busca, pero no conoce tu rutina.',



                        },
                        visual: 'char/humans/emotions/child_confused',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'You lose track of what has already been checked.',
                            hi: 'तुम भूल जाते हो कि पहले से क्या जाँचा गया है।',
                            es: 'Pierdes el rastro de lo que ya se revisó.',



                        },
                        visual: 'ui/icons/list_messy',
                        sound: 'sfx/actions/scratch',
                    },
                    step3: {
                        text: {
                            en: "You still don't have a clear answer.",
                            hi: 'अभी भी कोई स्पष्ट जवाब नहीं है।',
                            es: 'Todavía no tienes una respuesta clara.',



                        },
                        visual: 'ui/icons/question_mark',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: "How can you organize the search so it's easier?",
                        hi: 'खोज को आसान बनाने के लिए तुम इसे कैसे व्यवस्थित कर सकते हो?',
                        es: '¿Cómo puedes organizar la búsqueda para que sea más fácil?',



                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "Guess it's lost and stop looking",
                    hi: 'अनुमान लगाओ कि यह खो गई है और ढूंढना बंद करो',
                    es: 'Suponer que se perdió y dejar de buscar',



                },
                emoji: '🚪',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You stop searching without checking the likely spots.',
                            hi: 'तुम संभावित जगहों की जाँच किए बिना खोजना बंद कर देते हो।',
                            es: 'Dejas de buscar sin revisar los lugares más probables.',



                        },
                        visual: 'char/humans/emotions/child_sad',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: "In class, you can't follow along easily.",
                            hi: 'क्लास में तुम आसानी से साथ नहीं चल सकते।',
                            es: 'En clase, no puedes seguir el ritmo fácilmente.',



                        },
                        visual: 'bg/indoor/classroom/classroom_empty',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'Later, you find it in your bag after all.',
                            hi: 'बाद में, तुम्हें यह अपने बैग में ही मिलती है।',
                            es: 'Más tarde, la encuentras en tu mochila después de todo.',



                        },
                        visual: 'obj/school/notebook_blue',
                        sound: 'sfx/emotions/surprise',
                    },
                    tryAgainPrompt: {
                        en: "What's one quick check you can do before giving up?",
                        hi: 'हार मानने से पहले एक त्वरित जाँच क्या है जो तुम कर सकते हो?',
                        es: '¿Cuál es una verificación rápida que puedes hacer antes de rendirte?',



                    },
                },
            },
        ],
    },
    {
        id: 'ld-8-12-02-bus-route',
        ageBand: '8-12',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_STRATEGIC',
        domain: {
            primary: 'critical-thinking',
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['planning', 'tradeoff-thinking'],
                emotional: [],
                logical: ['constraint-checking'],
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
                en: 'You have to get to the library before it closes. There are two routes.',
                hi: 'तुम्हें लाइब्रेरी बंद होने से पहले वहाँ पहुँचना है। दो रास्ते हैं।',
                es: 'Tienes que llegar a la biblioteca antes de que cierre. Hay dos rutas.',



            },
            visualAssets: {
                background: 'bg/indoor/citybus/bus_stop_day',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['ui/icons/map_route', 'ui/icons/clock'],
            },
        },
        challenge: {
            en: 'What should you do before choosing a route?',
            hi: 'रास्ता चुनने से पहले तुम्हें क्या करना चाहिए?',
            es: '¿Qué deberías hacer antes de elegir una ruta?',



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: 'What information did you use (or miss) before deciding?',
                        hi: 'फैसला करने से पहले तुमने कौन सी जानकारी का उपयोग किया (या चूक गए)?',
                        es: '¿Qué información usaste (o te perdiste) antes de decidir?',



                    },
                    required: true,
                    minLength: 10,
                },
                {
                    text: {
                        en: "What's one new check you'll do next time?",
                        hi: 'अगली बार एक नई जाँच क्या करोगे?',
                        es: '¿Cuál es una nueva verificación que harás la próxima vez?',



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
                    en: 'Check the closing time and how long each route usually takes',
                    hi: 'बंद होने का समय और प्रत्येक रास्ते में कितना समय लगता है यह जाँचो',
                    es: 'Verificar el horario de cierre y cuánto suele tardar cada ruta',



                },
                emoji: '🕒',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You compare travel time with the library closing time.',
                            hi: 'तुम यात्रा के समय की तुलना लाइब्रेरी के बंद होने के समय से करते हो।',
                            es: 'Comparas el tiempo de viaje con el horario de cierre de la biblioteca.',



                        },
                        visual: 'ui/icons/clock',
                        sound: 'sfx/actions/tap',
                    },
                    step2: {
                        text: {
                            en: 'You pick the route that fits the time left.',
                            hi: 'तुम वह रास्ता चुनते हो जो बचे समय में फिट बैठता है।',
                            es: 'Eliges la ruta que se ajusta al tiempo que queda.',



                        },
                        visual: 'ui/icons/map_route',
                        sound: 'sfx/emotions/happy_chime',
                    },
                    step3: {
                        text: {
                            en: 'You arrive with enough time to borrow your book.',
                            hi: 'तुम किताब उधार लेने के लिए पर्याप्त समय के साथ पहुँचते हो।',
                            es: 'Llegas con suficiente tiempo para pedir prestado tu libro.',



                        },
                        visual: 'bg/indoor/library/library_day',
                        sound: 'sfx/emotions/happy_chime',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Choose the route with more stops because it looks 'safer'",
                    hi: "अधिक स्टॉप वाला रास्ता चुनो क्योंकि यह 'सुरक्षित' लगता है",
                    es: "Elegir la ruta con más paradas porque parece más 'segura'",



                },
                emoji: '🚏',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'The bus stops many times and the ride slows down.',
                            hi: 'बस कई बार रुकती है और सवारी धीमी हो जाती है।',
                            es: 'El autobús para muchas veces y el viaje se hace más lento.',



                        },
                        visual: 'ui/icons/timer_warning',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step2: {
                        text: {
                            en: 'You feel stressed as the minutes pass.',
                            hi: 'मिनट बीतते जाने पर तुम तनाव महसूस करते हो।',
                            es: 'Te sientes estresado mientras pasan los minutos.',



                        },
                        visual: 'char/humans/emotions/child_worried',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    step3: {
                        text: {
                            en: 'You arrive after closing and have to come back tomorrow.',
                            hi: 'तुम बंद होने के बाद पहुँचते हो और कल वापस आना पड़ता है।',
                            es: 'Llegas después del cierre y tienes que volver mañana.',



                        },
                        visual: 'bg/indoor/library/library_closed',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: "What's one fact you can check before deciding?",
                        hi: 'फैसला करने से पहले एक तथ्य क्या है जो तुम जाँच सकते हो?',
                        es: '¿Cuál es un dato que puedes verificar antes de decidir?',



                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: 'Pick randomly and hope it works out',
                    hi: 'बेतरतीब तरीके से चुनो और उम्मीद करो कि यह काम करेगा',
                    es: 'Elegir al azar y esperar que funcione',



                },
                emoji: '🎲',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'You choose without checking any information.',
                            hi: 'तुम कोई जानकारी जाँचे बिना चुनते हो।',
                            es: 'Eliges sin verificar ninguna información.',



                        },
                        visual: 'ui/icons/question_mark',
                        sound: 'sfx/actions/pop',
                    },
                    step2: {
                        text: {
                            en: "Sometimes it works, sometimes it doesn't.",
                            hi: 'कभी-कभी यह काम करता है, कभी-कभी नहीं करता।',
                            es: 'A veces funciona, a veces no.',



                        },
                        visual: 'vfx/particles/stars_burst',
                        sound: 'sfx/emotions/surprise',
                    },
                    step3: {
                        text: {
                            en: "You don't learn which route is better for next time.",
                            hi: 'तुम यह नहीं सीखते कि अगली बार के लिए कौन सा रास्ता बेहतर है।',
                            es: 'No aprendes qué ruta es mejor para la próxima vez.',



                        },
                        visual: 'ui/icons/list_messy',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: 'How can you turn this into a smarter decision?',
                        hi: 'इसे एक स्मार्ट निर्णय में कैसे बदला जा सकता है?',
                        es: '¿Cómo puedes convertir esto en una decisión más inteligente?',



                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: 'Follow what other people are doing without checking',
                    hi: 'बिना जाँचे दूसरे लोग जो कर रहे हैं उसका अनुसरण करो',
                    es: 'Seguir lo que hacen otras personas sin verificar',



                },
                emoji: '👣',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "You follow the crowd to a bus you don't recognize.",
                            hi: 'तुम भीड़ के साथ एक ऐसी बस की ओर जाते हो जिसे तुम नहीं जानते।',
                            es: 'Sigues a la multitud hacia un autobús que no reconoces.',



                        },
                        visual: 'bg/indoor/citybus/bus_stop_day',
                        sound: 'sfx/actions/walk',
                    },
                    step2: {
                        text: {
                            en: "Halfway, you realize it's going the long way.",
                            hi: 'आधे रास्ते में, तुम्हें एहसास होता है कि यह लंबे रास्ते से जा रहा है।',
                            es: 'A mitad de camino, te das cuenta de que va por el camino largo.',



                        },
                        visual: 'char/humans/emotions/child_surprised',
                        sound: 'sfx/emotions/surprise',
                    },
                    step3: {
                        text: {
                            en: "You feel frustrated because you didn't check first.",
                            hi: 'तुम निराश महसूस करते हो क्योंकि तुमने पहले जाँच नहीं की।',
                            es: 'Te sientes frustrado porque no lo verificaste primero.',



                        },
                        visual: 'char/humans/emotions/child_sad',
                        sound: 'sfx/emotions/sad_tone',
                    },
                    tryAgainPrompt: {
                        en: "What's one quick check you can do before copying others?",
                        hi: 'दूसरों की नकल करने से पहले एक त्वरित जाँच क्या है?',
                        es: '¿Cuál es una verificación rápida que puedes hacer antes de copiar a otros?',



                    },
                },
            },
        ],
    },
];

export const logicScenariosAge8to10 = applyScenarioLocaleOverrides(
    baseLogicScenariosAge8to10,
    logicScenariosAge8to10LocaleOverrides,
);

export default logicScenariosAge8to10;
