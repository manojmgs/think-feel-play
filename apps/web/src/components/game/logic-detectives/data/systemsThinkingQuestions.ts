/**
 * Logic Detectives — LOGIC_SYSTEMS Questions
 *
 * Understanding how parts of a system interact: feedback loops, unintended
 * consequences, and emergent behaviour from component interactions.
 * Min age: 8 | Max age: 17 | Working Memory Load: 5 | Developmental Tier: 2
 *
 * Coverage target: 5 questions × 3 eligible age bands = 15 questions
 * Current status: 2/5 for 8-12 band, 2/5 for 12-15 band (skeleton)
 *
 * MODULE_BIBLE compliance: outcome ✓ | LocalizedString ✓ | No "Wrong" ✓
 */
import type { ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicSystemsThinkingQuestionsLocaleOverrides } from './systemsThinkingQuestionsLocales';
const baseLogicSystemsQuestions: ScenarioQuestion[] = [
    // ── Ages 8-10 — Simple cause-chain, feedback concepts ───────────────────
    // Q1/5 — LOGIC_SYSTEMS 8-10
    {
        id: 'ld-sys-812-001',
        ageBand: '8-12',
        difficulty: 'easy',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_SYSTEMS',
        domain: {
            primary: 'critical-thinking',
            secondary: ['science'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['systems-thinking', 'cause-chain'],
                emotional: [],
                logical: ['feedback-loop', 'unintended-consequences'],
                mathematical: [],
                scientific: ['ecosystem'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "A farmer removes all wolves from a forest to protect the sheep. Six months later, the deer population explodes, the trees are eaten bare, and the river banks collapse from erosion. The farmer is surprised by these changes.",
                hi: "एक किसान भेड़ों की रक्षा के लिए जंगल से सभी भेड़ियों को हटा देता है। छह महीने बाद, हिरणों की आबादी बढ़ जाती है, पेड़ पत्तों से खाली हो जाते हैं, और नदी किनारे कटाव से ढह जाते हैं। किसान इन बदलावों से हैरान है।",
                es: "Un granjero elimina todos los lobos del bosque para proteger las ovejas. Seis meses después, la población de ciervos explota, los árboles quedan pelados, y las orillas del río colapsan por la erosión. El granjero está sorprendido por estos cambios.",



            },
            visualAssets: {
                background: 'bg/outdoor/forest',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "Why did removing wolves cause the river banks to collapse? What does this teach us about systems?",
            hi: "भेड़ियों को हटाने से नदी किनारे क्यों ढह गए? यह हमें सिस्टम के बारे में क्या सिखाता है?",
            es: "¿Por qué eliminar los lobos hizo que las orillas del río colapsaran? ¿Qué nos enseña esto sobre los sistemas?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Can you trace the full cause-chain: wolves removed → ??? → ??? → river banks collapse?",
                        hi: "क्या तुम पूरी कारण-श्रृंखला का पता लगा सकते हो: भेड़िये हटाए → ??? → ??? → नदी किनारे ढहे?",
                        es: "¿Puedes trazar la cadena de causas completa: lobos eliminados → ??? → ??? → colapso de orillas del río?",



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
                    en: "Wolves hunted deer → fewer deer → trees grew → tree roots held banks. Without wolves, more deer ate trees → roots gone → banks eroded",
                    hi: "भेड़ियों ने हिरण शिकार किया → कम हिरण → पेड़ उगे → जड़ों ने किनारे थामे। भेड़ियों के बिना, अधिक हिरणों ने पेड़ खाए → जड़ें गईं → किनारे कटे",
                    es: "Los lobos cazaban ciervos → menos ciervos → los árboles crecían → las raíces sostenían orillas. Sin lobos, más ciervos comieron árboles → raíces perdidas → orillas erosionadas",



                },
                emoji: '🐺→🦌→🌳→🌊',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Perfect systems thinking! You traced a multi-step cascade: removing one part affected the ENTIRE ecosystem.",

                            hi: "सही सिस्टम सोच! तुमने एक बहु-चरण झरना ट्रेस किया: एक भाग को हटाने से पूरे पारिस्थितिकी तंत्र पर असर पड़ा।",
                            es: "¡Perfecto pensamiento sistémico! Rastreaste una cascada de múltiples pasos: eliminar una parte afectó a TODO el ecosistema.",


                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "This is a real story! Wolves were reintroduced to Yellowstone Park in 1995 and the rivers actually changed course — called a 'trophic cascade'.",
                            hi: "यह एक सच्ची कहानी है! 1995 में येलोस्टोन पार्क में भेड़ियों को फिर से लाया गया और नदियाँ वास्तव में अपना रास्ता बदल दिया — जिसे 'ट्रॉफिक कैस्केड' कहते हैं।",
                            es: "¡Esta es una historia real! Los lobos fueron reintroducidos al Parque Yellowstone en 1995 y los ríos realmente cambiaron de curso — llamado 'cascada trófica'.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Systems lesson: changing ONE part affects the WHOLE. Always trace the full chain before making changes to complex systems.",
                            hi: "सिस्टम सबक: एक भाग को बदलने से पूरा प्रभावित होता है। जटिल सिस्टम में बदलाव करने से पहले हमेशा पूरी श्रृंखला का पता लगाओ।",
                            es: "Lección de sistemas: cambiar UNA parte afecta al TODO. Siempre traza la cadena completa antes de hacer cambios en sistemas complejos.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Wolves ate fish from the river, so removing them allowed more fish and the banks got damaged",
                    hi: "भेड़िये नदी से मछली खाते थे, इसलिए उन्हें हटाने से अधिक मछली आई और किनारे क्षतिग्रस्त हो गए",
                    es: "Los lobos comían peces del río, así que eliminarlos permitió más peces y las orillas se dañaron",



                },
                emoji: '🐺🐟',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Wolves don't usually eat fish — they hunt deer and other land animals. Let's rethink the chain more carefully.",
                            hi: "भेड़िये आमतौर पर मछली नहीं खाते — वे हिरण और अन्य भूमि जानवरों का शिकार करते हैं। श्रृंखला के बारे में अधिक सावधानी से सोचते हैं।",
                            es: "Los lobos generalmente no comen peces — cazan ciervos y otros animales terrestres. Repensar la cadena con más cuidado.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The key question: what do wolves hunt? And what happens to those animals when wolves are gone?",
                            hi: "मुख्य प्रश्न: भेड़िये क्या शिकार करते हैं? और जब भेड़िये चले जाते हैं तो उन जानवरों का क्या होता है?",
                            es: "La pregunta clave: ¿qué cazan los lobos? ¿Y qué les pasa a esos animales cuando los lobos se van?",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Wolves → hunt deer → fewer deer eat trees → trees grow → roots hold river banks. Trace the indirect effects!",
                            hi: "भेड़िये → हिरण शिकार → कम हिरण पेड़ खाते हैं → पेड़ उगते हैं → जड़ें नदी किनारे थामती हैं। अप्रत्यक्ष प्रभावों का पता लगाओ!",
                            es: "Lobos → cazan ciervos → menos ciervos comen árboles → los árboles crecen → las raíces sostienen las orillas del río. ¡Rastrea los efectos indirectos!",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "This is just a coincidence — removing wolves cannot affect river banks",
                    hi: "यह केवल एक संयोग है — भेड़ियों को हटाना नदी किनारों को प्रभावित नहीं कर सकता",
                    es: "Es solo una coincidencia — eliminar los lobos no puede afectar las orillas del río",



                },
                emoji: '🤷',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Systems can have long, indirect cause chains. Dismissing unexpected connections is dangerous in complex systems.",
                            hi: "सिस्टम में लंबी, अप्रत्यक्ष कारण श्रृंखलाएं हो सकती हैं। जटिल सिस्टम में अप्रत्यक्ष संबंधों को खारिज करना खतरनाक है।",
                            es: "Los sistemas pueden tener largas cadenas de causas indirectas. Desestimar conexiones inesperadas es peligroso en sistemas complejos.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The wolf-river connection is real and scientifically documented. Try to trace: wolves gone → deer multiply → trees disappear → what happens to river banks?",
                            hi: "भेड़िया-नदी संबंध वास्तविक और वैज्ञानिक रूप से प्रलेखित है। पता लगाने की कोशिश करो: भेड़िये गए → हिरण बढ़े → पेड़ गायब हुए → नदी किनारों का क्या होता है?",
                            es: "La conexión lobo-río es real y científicamente documentada. Intenta trazar: lobos se van → ciervos se multiplican → árboles desaparecen → ¿qué pasa con las orillas del río?",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Systems thinking warns us: 'Every action has ripple effects.' Never assume a change will have only the effect you intended.",
                            hi: "सिस्टम सोच हमें चेतावनी देती है: 'हर कार्य में लहर प्रभाव होते हैं।' कभी नहीं मानो कि एक बदलाव का केवल वही प्रभाव होगा जो तुमने इरादा किया था।",
                            es: "El pensamiento sistémico nos advierte: 'Toda acción tiene efectos en cadena.' Nunca asumas que un cambio tendrá solo el efecto que pretendías.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "Without wolves, the deer were calmer and stopped drinking from the river, drying the banks out",
                    hi: "भेड़ियों के बिना, हिरण शांत हो गए और नदी से पीना बंद कर दिया, किनारे सूख गए",
                    es: "Sin lobos, los ciervos estaban más tranquilos y dejaron de beber del río, secando las orillas",



                },
                emoji: '🦌💧',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Interesting idea but not quite right. The main connection goes through the TREES, not the deer's drinking habits.",
                            hi: "दिलचस्प विचार लेकिन पूरी तरह सही नहीं। मुख्य संबंध पेड़ों से होकर जाता है, न कि हिरण की पीने की आदतों से।",
                            es: "Idea interesante pero no del todo correcta. La conexión principal pasa por los ÁRBOLES, no por los hábitos de beber de los ciervos.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Actually: more deer → eat more trees → tree roots that held the river banks are gone → banks erode with rain and river flow.",
                            hi: "वास्तव में: अधिक हिरण → अधिक पेड़ खाते हैं → जड़ें जो नदी किनारे थामती थीं गायब हो गईं → किनारे बारिश और नदी प्रवाह से कटते हैं।",
                            es: "En realidad: más ciervos → comen más árboles → las raíces que sostenían las orillas del río desaparecen → las orillas se erosionan con la lluvia y el caudal del río.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Systems key insight: living things are connected in ways that are not always obvious. Trace ALL the links, not just the obvious ones.",
                            hi: "सिस्टम की मुख्य अंतर्दृष्टि: जीवित चीजें उन तरीकों से जुड़ी हैं जो हमेशा स्पष्ट नहीं होते। सभी कड़ियों का पता लगाओ, न केवल स्पष्ट कड़ियों का।",
                            es: "Conocimiento clave de sistemas: los seres vivos están conectados de maneras que no siempre son obvias. Rastrea TODOS los enlaces, no solo los obvios.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q2/5 — LOGIC_SYSTEMS 8-10
    {
        id: 'ld-sys-812-002',
        ageBand: '8-12',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_SYSTEMS',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['feedback-loop', 'system-intervention'],
                emotional: [],
                logical: ['positive-feedback', 'negative-feedback', 'leverage-point'],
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
                en: "A city builds a new highway to ease traffic jams. Within 2 years, MORE cars are on the road and traffic is worse than before. This is called 'induced demand'.",
                hi: "एक शहर यातायात जाम को कम करने के लिए एक नया राजमार्ग बनाता है। 2 साल के भीतर, सड़क पर और अधिक कारें हैं और यातायात पहले से भी बुरा है। इसे 'प्रेरित माँग' कहते हैं।",
                es: "Una ciudad construye una nueva autopista para aliviar los atascos de tráfico. En 2 años, hay MÁS coches en la carretera y el tráfico está peor que antes. Esto se llama 'demanda inducida'.",



            },
            visualAssets: {
                background: 'bg/outdoor/city_street',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "Why did building MORE road capacity make traffic WORSE? What systems concept explains this?",
            hi: "अधिक सड़क क्षमता बनाने से यातायात क्यों बुरा हो गया? कौन सी सिस्टम अवधारणा इसे समझाती है?",
            es: "¿Por qué construir MÁS capacidad vial empeoró el tráfico? ¿Qué concepto de sistemas lo explica?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "This is a 'positive feedback loop' — where a solution creates more of the problem. Can you think of another example?",
                        hi: "यह एक 'सकारात्मक प्रतिपुष्टि लूप' है — जहाँ एक समाधान और अधिक समस्या पैदा करता है। क्या तुम एक और उदाहरण सोच सकते हो?",
                        es: "Este es un 'bucle de retroalimentación positiva' — donde una solución crea más del problema. ¿Puedes pensar en otro ejemplo?",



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
                    en: "More roads → driving seems easier → more people buy cars and drive → roads fill up again → worse traffic",
                    hi: "अधिक सड़कें → गाड़ी चलाना आसान लगता है → अधिक लोग कार खरीदते और चलाते हैं → सड़कें फिर भर जाती हैं → बुरा यातायात",
                    es: "Más carreteras → conducir parece más fácil → más personas compran coches y conducen → las carreteras se llenan de nuevo → peor tráfico",



                },
                emoji: '🚗→🚗🚗→🚗🚗🚗',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Brilliant systems thinking! This is a POSITIVE FEEDBACK LOOP: the 'solution' feeds back into the problem and amplifies it.",
                            hi: "शानदार सिस्टम सोच! यह एक सकारात्मक प्रतिपुष्टि लूप है: 'समाधान' वापस समस्या में जाता है और इसे बढ़ाता है।",
                            es: "¡Brillante pensamiento sistémico! Este es un BUCLE DE RETROALIMENTACIÓN POSITIVA: la 'solución' retroalimenta el problema y lo amplifica.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Systems thinkers call this 'shifting the burden' — the quick fix (more roads) makes the root cause (too many cars) worse.",
                            hi: "सिस्टम विचारक इसे 'बोझ स्थानांतरण' कहते हैं — त्वरित समाधान (अधिक सड़कें) मूल कारण (बहुत अधिक कारें) को बदतर बनाता है।",
                            es: "Los pensadores sistémicos llaman a esto 'desplazar la carga' — la solución rápida (más carreteras) empeora la causa raíz (demasiados coches).",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Better intervention: address the root cause (reduce car dependency with public transit) rather than expanding capacity.",
                            hi: "बेहतर हस्तक्षेप: क्षमता बढ़ाने के बजाय मूल कारण (सार्वजनिक परिवहन के साथ कार निर्भरता कम करें) को संबोधित करें।",
                            es: "Mejor intervención: abordar la causa raíz (reducir la dependencia del coche con transporte público) en lugar de expandir la capacidad.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "The highway design was bad and caused accidents that slowed traffic",
                    hi: "राजमार्ग का डिज़ाइन खराब था और दुर्घटनाओं का कारण बना जिसने यातायात धीमा किया",
                    es: "El diseño de la autopista era malo y causó accidentes que ralentizaron el tráfico",



                },
                emoji: '🚧',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "That is a possible cause in some cases, but the scenario is describing a well-documented systems phenomenon: induced demand.",
                            hi: "कुछ मामलों में यह संभावित कारण है, लेकिन परिदृश्य एक सुप्रलेखित सिस्टम घटना का वर्णन कर रहा है: प्रेरित माँग।",
                            es: "Eso es una posible causa en algunos casos, pero el escenario describe un fenómeno de sistemas bien documentado: la demanda inducida.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The pattern is: more road space → driving becomes more attractive → MORE people decide to drive → the new space fills up.",
                            hi: "पैटर्न है: अधिक सड़क जगह → गाड़ी चलाना अधिक आकर्षक हो जाता है → अधिक लोग गाड़ी चलाने का फैसला करते हैं → नई जगह भर जाती है।",
                            es: "El patrón es: más espacio vial → conducir se vuelve más atractivo → MÁS personas deciden conducir → el nuevo espacio se llena.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Systems key: actions change what is POSSIBLE for others in the system, which changes their behaviour, which changes the system.",
                            hi: "सिस्टम कुंजी: कार्य बदलते हैं कि सिस्टम में दूसरों के लिए क्या संभव है, जो उनके व्यवहार को बदलता है, जो सिस्टम को बदलता है।",
                            es: "Clave de sistemas: las acciones cambian lo que es POSIBLE para otros en el sistema, lo que cambia su comportamiento, lo que cambia el sistema.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-sys-812-003",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_SYSTEMS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["cause-effect-network"],
                emotional: [],
                logical: ["feedback-loops"],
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
            text: { en: "A child is working on school lunch queue system. The rule is clear and one clue is true.", hi: "एक बच्चा school lunch queue system पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en school lunch queue system. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/outdoor/playground",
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
                    text: { en: "How does system change help you choose the answer?", hi: "system change तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda system change a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this system change question.", hi: "पहले, इस system change प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de system change." },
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
                        text: { en: "That gives the most reasonable answer for school lunch queue system.", hi: "यही school lunch queue system के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para school lunch queue system." },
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
                        text: { en: "That gives the most reasonable answer for school lunch queue system.", hi: "यही school lunch queue system के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para school lunch queue system." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-sys-812-004",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_SYSTEMS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["cause-effect-network"],
                emotional: [],
                logical: ["feedback-loops"],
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
            text: { en: "A child is working on social media engagement feedback loop. The rule is clear and one clue is true.", hi: "एक बच्चा social media engagement feedback loop पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en social media engagement feedback loop. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/outdoor/playground",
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
                    text: { en: "How does system change help you choose the answer?", hi: "system change तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda system change a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this system change question.", hi: "पहले, इस system change प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de system change." },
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
                        text: { en: "That gives the most reasonable answer for social media engagement feedback loop.", hi: "यही social media engagement feedback loop के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para social media engagement feedback loop." },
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
                        text: { en: "That gives the most reasonable answer for social media engagement feedback loop.", hi: "यही social media engagement feedback loop के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para social media engagement feedback loop." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-sys-812-005",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_SYSTEMS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["cause-effect-network"],
                emotional: [],
                logical: ["feedback-loops"],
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
            text: { en: "A child is working on water cycle as a system. The rule is clear and one clue is true.", hi: "एक बच्चा water cycle as a system पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en water cycle as a system. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/outdoor/playground",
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
                    text: { en: "How does system change help you choose the answer?", hi: "system change तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda system change a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this system change question.", hi: "पहले, इस system change प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de system change." },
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
                        text: { en: "That gives the most reasonable answer for water cycle as a system.", hi: "यही water cycle as a system के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para water cycle as a system." },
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
                        text: { en: "That gives the most reasonable answer for water cycle as a system.", hi: "यही water cycle as a system के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para water cycle as a system." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // ── Ages 12-15 — Complex multi-feedback systems, leverage points ─────────
    // Q1/5 — LOGIC_SYSTEMS 12-15
    {
        id: 'ld-sys-1215-001',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_SYSTEMS',
        domain: {
            primary: 'critical-thinking',
            secondary: ['science'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['complex-systems', 'leverage-point'],
                emotional: [],
                logical: ['systems-archetype', 'root-cause-analysis'],
                mathematical: [],
                scientific: ['climate-system', 'feedback-loops'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "The Arctic ice reflects sunlight back into space. As the ice melts due to warming, darker ocean water absorbs MORE heat, warming faster, melting MORE ice. Meanwhile, melting permafrost releases methane (a greenhouse gas), causing further warming.",
                hi: "आर्कटिक बर्फ सूर्यप्रकाश को वापस अंतरिक्ष में परावर्तित करती है। जैसे-जैसे बर्फ गर्म होने के कारण पिघलती है, गहरा समुद्री पानी अधिक गर्मी अवशोषित करता है, तेजी से गर्म होता है, और अधिक बर्फ पिघलाता है। इस बीच, पिघलती पर्माफ्रॉस्ट मीथेन (एक ग्रीनहाउस गैस) छोड़ती है, जिससे आगे गर्माहट होती है।",
                es: "El hielo ártico refleja la luz solar de vuelta al espacio. A medida que el hielo se derrite por el calentamiento, el agua oceánica más oscura absorbe MÁS calor, calentándose más rápido, derritiendo MÁS hielo. Mientras tanto, el permafrost que se derrite libera metano (un gas de efecto invernadero), causando más calentamiento.",



            },
            visualAssets: {
                background: 'bg/outdoor/arctic',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "This describes multiple feedback loops. Which type of feedback loop makes the warming problem ACCELERATE over time?",
            hi: "यह कई प्रतिपुष्टि लूपों का वर्णन करता है। कौन से प्रकार का प्रतिपुष्टि लूप गर्माहट की समस्या को समय के साथ तेज करता है?",
            es: "Esto describe múltiples bucles de retroalimentación. ¿Qué tipo de bucle de retroalimentación hace que el problema del calentamiento se ACELERE con el tiempo?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What is a 'tipping point' in a system? At what point does ice melting become self-sustaining without human intervention?",
                        hi: "एक सिस्टम में 'टिपिंग पॉइंट' क्या है? किस बिंदु पर बर्फ पिघलना बिना मानवीय हस्तक्षेप के स्वयं-निरंतर बन जाता है?",
                        es: "¿Qué es un 'punto de inflexión' en un sistema? ¿En qué punto el derretimiento del hielo se vuelve autosuficiente sin intervención humana?",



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
                    en: "Reinforcing (positive) feedback loops — each step amplifies the next: warming → melts ice → darker ocean → more warming",
                    hi: "प्रबलित (सकारात्मक) प्रतिपुष्टि लूप — प्रत्येक चरण अगले को बढ़ाता है: गर्माहट → बर्फ पिघलती है → गहरा महासागर → अधिक गर्माहट",
                    es: "Bucles de retroalimentación reforzadores (positivos) — cada paso amplifica el siguiente: calentamiento → derrite hielo → océano más oscuro → más calentamiento",



                },
                emoji: '🌡️🔺🌡️🔺',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Exactly right! REINFORCING loops amplify changes — each iteration makes the next iteration bigger.",
                            hi: "बिल्कुल सही! प्रबलित लूप परिवर्तनों को बढ़ाते हैं — प्रत्येक चक्र अगले चक्र को बड़ा बनाता है।",
                            es: "¡Exactamente correcto! Los bucles REFORZADORES amplían los cambios — cada iteración hace la siguiente iteración más grande.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Contrast with BALANCING (negative) loops, which self-correct: like a thermostat that reduces heating when a room gets warm enough.",
                            hi: "तुलना करें संतुलित (नकारात्मक) लूपों से, जो स्वयं-सुधार करते हैं: जैसे एक थर्मोस्टैट जो कमरा पर्याप्त गर्म होने पर हीटिंग कम करता है।",
                            es: "Contrasta con los bucles EQUILIBRADORES (negativos), que se auto-corrigen: como un termostato que reduce la calefacción cuando una habitación se calienta suficiente.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "These reinforcing loops create 'tipping points' — thresholds where the system becomes self-sustaining in its new state, even if we act.",
                            hi: "ये प्रबलित लूप 'टिपिंग पॉइंट' बनाते हैं — सीमाएं जहाँ सिस्टम अपनी नई स्थिति में स्वयं-निरंतर बन जाता है, भले ही हम कार्य करें।",
                            es: "Estos bucles reforzadores crean 'puntos de inflexión' — umbrales donde el sistema se vuelve autosuficiente en su nuevo estado, incluso si actuamos.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Balancing (negative) feedback loops — the system naturally corrects itself toward a stable temperature",
                    hi: "संतुलित (नकारात्मक) प्रतिपुष्टि लूप — सिस्टम प्राकृतिक रूप से एक स्थिर तापमान की ओर स्वयं-सुधार करता है",
                    es: "Bucles de retroalimentación equilibradores (negativos) — el sistema se autocorrige naturalmente hacia una temperatura estable",



                },
                emoji: '⚖️',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Balancing loops RESIST change. But what we see here ACCELERATES change. The ice-albedo feedback is a reinforcing, not balancing, loop.",
                            hi: "संतुलित लूप परिवर्तन का प्रतिरोध करते हैं। लेकिन यहाँ हम जो देखते हैं वह परिवर्तन को तेज करता है। बर्फ-एल्बेडो प्रतिपुष्टि एक प्रबलित, संतुलित नहीं, लूप है।",
                            es: "Los bucles equilibradores RESISTEN el cambio. Pero lo que vemos aquí ACELERA el cambio. La retroalimentación hielo-albedo es un bucle reforzador, no equilibrador.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The Earth does have some natural cooling mechanisms (balancing loops), but the reinforcing loops in this scenario are currently dominating.",
                            hi: "पृथ्वी में कुछ प्राकृतिक ठंडक तंत्र (संतुलित लूप) हैं, लेकिन इस परिदृश्य में प्रबलित लूप वर्तमान में प्रभावी हैं।",
                            es: "La Tierra sí tiene algunos mecanismos naturales de enfriamiento (bucles equilibradores), pero los bucles reforzadores en este escenario actualmente dominan.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Key distinction: balancing loops → stabilise systems. Reinforcing loops → accelerate change (for better OR worse).",
                            hi: "मुख्य अंतर: संतुलित लूप → सिस्टम को स्थिर करते हैं। प्रबलित लूप → परिवर्तन को तेज करते हैं (बेहतर या बुरे के लिए)।",
                            es: "Distinción clave: bucles equilibradores → estabilizan sistemas. Bucles reforzadores → aceleran el cambio (para mejor O peor).",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-sys-1215-002",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_SYSTEMS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["cause-effect-network"],
                emotional: [],
                logical: ["feedback-loops"],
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
            text: { en: "A child is working on antibiotic resistance as a co-evolutionary system. The rule is clear and one clue is true.", hi: "एक बच्चा antibiotic resistance as a co-evolutionary system पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en antibiotic resistance as a co-evolutionary system. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/outdoor/playground",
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
                    text: { en: "How does system change help you choose the answer?", hi: "system change तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda system change a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this system change question.", hi: "पहले, इस system change प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de system change." },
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
                        text: { en: "That gives the most reasonable answer for antibiotic resistance as a co-evolutionary system.", hi: "यही antibiotic resistance as a co-evolutionary system के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para antibiotic resistance as a co-evolutionary system." },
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
                        text: { en: "That gives the most reasonable answer for antibiotic resistance as a co-evolutionary system.", hi: "यही antibiotic resistance as a co-evolutionary system के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para antibiotic resistance as a co-evolutionary system." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-sys-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_SYSTEMS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["cause-effect-network"],
                emotional: [],
                logical: ["feedback-loops"],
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
            text: { en: "A child is working on social media algorithms and polarisation. The rule is clear and one clue is true.", hi: "एक बच्चा social media algorithms and polarisation पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en social media algorithms and polarisation. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/outdoor/playground",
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
                    text: { en: "How does system change help you choose the answer?", hi: "system change तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda system change a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this system change question.", hi: "पहले, इस system change प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de system change." },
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
                        text: { en: "That gives the most reasonable answer for social media algorithms and polarisation.", hi: "यही social media algorithms and polarisation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para social media algorithms and polarisation." },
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
                        text: { en: "That gives the most reasonable answer for social media algorithms and polarisation.", hi: "यही social media algorithms and polarisation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para social media algorithms and polarisation." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-sys-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_SYSTEMS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["cause-effect-network"],
                emotional: [],
                logical: ["feedback-loops"],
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
            text: { en: "A child is working on economic supply-demand feedback loops. The rule is clear and one clue is true.", hi: "एक बच्चा economic supply-demand feedback loops पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en economic supply-demand feedback loops. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/outdoor/playground",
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
                    text: { en: "How does system change help you choose the answer?", hi: "system change तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda system change a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this system change question.", hi: "पहले, इस system change प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de system change." },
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
                        text: { en: "That gives the most reasonable answer for economic supply-demand feedback loops.", hi: "यही economic supply-demand feedback loops के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para economic supply-demand feedback loops." },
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
                        text: { en: "That gives the most reasonable answer for economic supply-demand feedback loops.", hi: "यही economic supply-demand feedback loops के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para economic supply-demand feedback loops." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-sys-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_SYSTEMS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["cause-effect-network"],
                emotional: [],
                logical: ["feedback-loops"],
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
            text: { en: "A child is working on health system — patient load / hospital capacity. The rule is clear and one clue is true.", hi: "एक बच्चा health system — patient load / hospital capacity पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en health system — patient load / hospital capacity. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/outdoor/playground",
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
                    text: { en: "How does system change help you choose the answer?", hi: "system change तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda system change a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this system change question.", hi: "पहले, इस system change प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de system change." },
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
                        text: { en: "That gives the most reasonable answer for health system — patient load / hospital capacity.", hi: "यही health system — patient load / hospital capacity के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para health system — patient load / hospital capacity." },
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
                        text: { en: "That gives the most reasonable answer for health system — patient load / hospital capacity.", hi: "यही health system — patient load / hospital capacity के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para health system — patient load / hospital capacity." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];

export const logicSystemsQuestions = applyScenarioLocaleOverrides(
  baseLogicSystemsQuestions,
  logicSystemsThinkingQuestionsLocaleOverrides,
);

export default logicSystemsQuestions;
