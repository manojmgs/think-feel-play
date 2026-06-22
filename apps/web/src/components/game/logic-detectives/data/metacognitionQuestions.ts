/**
 * Logic Detectives — LOGIC_METACOGNITION Questions
 *
 * Thinking about one's own thinking: monitoring understanding, self-assessing
 * strategies, recognising when a mental model is failing, and adjusting.
 * Min age: 12 | Max age: 17 | Working Memory Load: 5 | Developmental Tier: 3
 *
 * Coverage target: 5 questions × 2 eligible age bands = 10 questions
 * Current status: 2/5 per band (skeleton — needs 3 more per band)
 *
 * MODULE_BIBLE compliance: outcome ✓ | LocalizedString ✓ | No "Wrong" ✓
 */
import type { ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicMetacognitionQuestionsLocaleOverrides } from './metacognitionQuestionsLocales';
const baseLogicMetacognitionQuestions: ScenarioQuestion[] = [
    // ── Ages 12-13 — Self-monitoring, strategy awareness ─────────────────────
    // Q1/5 — LOGIC_METACOGNITION 11-13
    {
        id: 'ld-meta-812-001',
        ageBand: '8-12',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_METACOGNITION',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['self-monitoring', 'strategy-evaluation'],
                emotional: ['self-awareness'],
                logical: ['metacognitive-regulation'],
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
                en: "Kavya has been studying for a math test for 2 hours by re-reading her notes. She feels like she understands everything. But when she tests herself with practice problems, she gets most wrong. She is confused.",
                hi: "काव्या 2 घंटे से अपने नोट्स दोबारा पढ़कर गणित परीक्षण की तैयारी कर रही है। उसे लगता है कि वह सब कुछ समझती है। लेकिन जब वह अभ्यास समस्याओं से खुद को परखती है, तो अधिकांश गलत हो जाते हैं। वह भ्रमित है।",
                es: "Kavya ha estado estudiando para un examen de matemáticas durante 2 horas releyendo sus apuntes. Siente que lo entiende todo. Pero cuando se pone a prueba con ejercicios prácticos, falla la mayoría. Está confundida.",



            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "What is the gap between Kavya's feeling of understanding and her actual understanding? What metacognitive insight could help her?",
            hi: "काव्या की समझ की भावना और उसकी वास्तविक समझ के बीच क्या अंतर है? कौन सी मेटाकॉग्निटिव अंतर्दृष्टि उसकी मदद कर सकती है?",
            es: "¿Cuál es la brecha entre la sensación de comprensión de Kavya y su comprensión real? ¿Qué conocimiento metacognitivo podría ayudarla?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What is the difference between 'recognising something when you see it' and 'being able to do it yourself'? How does this apply to studying?",
                        hi: "'कुछ देखने पर पहचानना' और 'इसे खुद कर पाना' में क्या अंतर है? यह पढ़ाई पर कैसे लागू होता है?",
                        es: "¿Cuál es la diferencia entre 'reconocer algo cuando lo ves' y 'ser capaz de hacerlo tú mismo'? ¿Cómo aplica esto al estudio?",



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
                    en: "She is experiencing the 'illusion of knowing' — re-reading feels familiar but doesn't build ability to APPLY the knowledge",
                    hi: "वह 'जानने का भ्रम' अनुभव कर रही है — दोबारा पढ़ना परिचित लगता है लेकिन ज्ञान को लागू करने की क्षमता नहीं बनाता",
                    es: "Está experimentando la 'ilusión de conocimiento' — releer se siente familiar pero no construye la capacidad de APLICAR el conocimiento",



                },
                emoji: '🧠💭',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Brilliant metacognitive insight! Familiarity (feeling of knowing) and actual recall/application are DIFFERENT mental processes.",
                            hi: "शानदार मेटाकॉग्निटिव अंतर्दृष्टि! परिचितता (जानने की भावना) और वास्तविक याद/अनुप्रयोग अलग-अलग मानसिक प्रक्रियाएं हैं।",
                            es: "¡Brillante conocimiento metacognitivo! La familiaridad (sensación de conocer) y el recuerdo/aplicación real son procesos mentales DIFERENTES.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "This is called 'metacognitive monitoring failure': Kavya's brain confused recognition with retrieval. She mistook fluency for mastery.",
                            hi: "इसे 'मेटाकॉग्निटिव निगरानी विफलता' कहते हैं: काव्या का दिमाग पहचान को याद करने के साथ भ्रमित कर गया। उसने प्रवाह को दक्षता समझ लिया।",
                            es: "Esto se llama 'fallo de monitoreo metacognitivo': el cerebro de Kavya confundió el reconocimiento con la recuperación. Confundió la fluidez con el dominio.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Better strategy: test yourself FIRST (retrieval practice). If you can't recall it without looking, you don't know it yet. Struggle = learning signal.",
                            hi: "बेहतर रणनीति: पहले खुद को परखो (पुनर्प्राप्ति अभ्यास)। अगर तुम बिना देखे याद नहीं कर सकते, तो तुम्हें अभी पता नहीं है। संघर्ष = सीखने का संकेत।",
                            es: "Mejor estrategia: primero PRUÉBATE a ti mismo (práctica de recuperación). Si no puedes recordarlo sin mirar, aún no lo sabes. Esforzarse = señal de aprendizaje.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "She should study longer — 2 hours is not enough for math",
                    hi: "उसे अधिक समय पढ़ना चाहिए — गणित के लिए 2 घंटे पर्याप्त नहीं हैं",
                    es: "Debería estudiar más — 2 horas no es suficiente para matemáticas",



                },
                emoji: '⏰',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "More time with the WRONG strategy won't help. The problem is the METHOD, not the amount of time.",
                            hi: "गलत रणनीति के साथ अधिक समय मदद नहीं करेगा। समस्या विधि है, समय की मात्रा नहीं।",
                            es: "Más tiempo con la ESTRATEGIA INCORRECTA no ayudará. El problema es el MÉTODO, no la cantidad de tiempo.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Re-reading creates familiarity but not mastery. Kavya needs ACTIVE retrieval — closing the book and trying to solve problems.",
                            hi: "दोबारा पढ़ने से परिचितता बनती है लेकिन दक्षता नहीं। काव्या को सक्रिय पुनर्प्राप्ति चाहिए — किताब बंद करना और समस्याओं को हल करने की कोशिश करना।",
                            es: "Releer crea familiaridad pero no dominio. Kavya necesita recuperación ACTIVA — cerrar el libro e intentar resolver problemas.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Metacognitive insight: always CHECK your understanding actively. Don't trust the feeling of familiarity — test yourself instead.",
                            hi: "मेटाकॉग्निटिव अंतर्दृष्टि: हमेशा सक्रिय रूप से अपनी समझ जाँचो। परिचितता की भावना पर भरोसा मत करो — इसके बजाय खुद को परखो।",
                            es: "Conocimiento metacognitivo: siempre VERIFICA activamente tu comprensión. No confíes en la sensación de familiaridad — en su lugar, pruébate.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "She should ask the teacher for simpler problems — the test material might be too hard",
                    hi: "उसे अध्यापक से आसान समस्याएं माँगनी चाहिए — परीक्षण सामग्री बहुत कठिन हो सकती है",
                    es: "Debería pedirle al maestro problemas más simples — el material de prueba puede ser demasiado difícil",



                },
                emoji: '👩‍🏫',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Maybe, but the first step should be understanding WHY she failed. The issue might be her study strategy, not the content difficulty.",
                            hi: "शायद, लेकिन पहला कदम यह समझना होना चाहिए कि वह क्यों विफल हुई। समस्या उसकी अध्ययन रणनीति हो सकती है, सामग्री की कठिनाई नहीं।",
                            es: "Quizás, pero el primer paso debería ser entender POR QUÉ falló. El problema puede ser su estrategia de estudio, no la dificultad del contenido.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Metacognitive self-assessment: 'Was my study method effective? How do I know when I actually understand something?'",
                            hi: "मेटाकॉग्निटिव आत्म-मूल्यांकन: 'क्या मेरी अध्ययन पद्धति प्रभावी थी? मुझे कैसे पता चलेगा कि मैं वास्तव में कुछ समझती हूँ?'",
                            es: "Autoevaluación metacognitiva: '¿Fue efectivo mi método de estudio? ¿Cómo sé cuándo realmente entiendo algo?'",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Changing strategy first: try practice problems → identify gaps → review → test again. This is active learning with self-monitoring.",
                            hi: "पहले रणनीति बदलना: अभ्यास समस्याएं आजमाओ → अंतराल पहचानो → समीक्षा करो → फिर परखो। यह स्व-निगरानी के साथ सक्रिय सीखना है।",
                            es: "Cambiar estrategia primero: intentar ejercicios prácticos → identificar brechas → revisar → volver a probar. Este es el aprendizaje activo con automonitoreo.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "She should give up on math — maybe it is not her strength",
                    hi: "उसे गणित छोड़ देना चाहिए — शायद यह उसकी ताकत नहीं है",
                    es: "Debería abandonar las matemáticas — quizás no es su fuerte",



                },
                emoji: '😔',
                outcome: 'risky',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This is a 'fixed mindset' response. The problem is not ability — it is study strategy. That can always be changed.",
                            hi: "यह एक 'निश्चित मानसिकता' प्रतिक्रिया है। समस्या योग्यता नहीं है — यह अध्ययन रणनीति है। वह हमेशा बदली जा सकती है।",
                            es: "Esta es una respuesta de 'mentalidad fija'. El problema no es la capacidad — es la estrategia de estudio. Eso siempre se puede cambiar.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Metacognition teaches: when you are not learning, it is a SIGNAL to change your strategy — not evidence of inability.",
                            hi: "मेटाकॉग्निशन सिखाता है: जब तुम नहीं सीख रहे, तो यह रणनीति बदलने का संकेत है — अयोग्यता का सबूत नहीं।",
                            es: "La metacognición enseña: cuando no estás aprendiendo, es una SEÑAL para cambiar tu estrategia — no evidencia de incapacidad.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Better: reflect on the strategy, not the self. 'My approach was ineffective' is more useful than 'I am bad at this'.",
                            hi: "बेहतर: रणनीति पर विचार करो, स्वयं पर नहीं। 'मेरा दृष्टिकोण अप्रभावी था' यह अधिक उपयोगी है 'मैं इसमें बुरा हूँ' से।",
                            es: "Mejor: reflexionar sobre la estrategia, no sobre uno mismo. 'Mi enfoque fue ineficaz' es más útil que 'Soy malo en esto'.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q2/5 — LOGIC_METACOGNITION 11-13
    {
        id: 'ld-meta-812-002',
        ageBand: '8-12',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_METACOGNITION',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['cognitive-bias-awareness', 'dunning-kruger'],
                emotional: ['intellectual-humility'],
                logical: ['self-evaluation-accuracy'],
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
                en: "Rohan, who just started learning chess, confidently beats all his friends. He says: 'I am probably one of the best players in the school.' A week later he enters the school tournament and loses every single game.",
                hi: "रोहान, जिसने अभी शतरंज सीखना शुरू किया है, आत्मविश्वास से अपने सभी दोस्तों को हराता है। वह कहता है: 'मैं शायद स्कूल के सबसे अच्छे खिलाड़ियों में से एक हूँ।' एक हफ्ते बाद वह स्कूल टूर्नामेंट में प्रवेश करता है और हर एक खेल हार जाता है।",
                es: "Rohan, que acaba de empezar a aprender ajedrez, vence con confianza a todos sus amigos. Dice: 'Probablemente soy uno de los mejores jugadores del colegio.' Una semana después entra en el torneo escolar y pierde absolutamente todos los partidos.",



            },
            visualAssets: {
                background: 'bg/indoor/school/corridor',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "Why did Rohan overestimate his skill so dramatically? What metacognitive pattern explains this?",
            hi: "रोहान ने अपने कौशल का इतना अधिक अनुमान क्यों लगाया? कौन सा मेटाकॉग्निटिव पैटर्न इसे समझाता है?",
            es: "¿Por qué Rohan sobreestimó tan dramáticamente su habilidad? ¿Qué patrón metacognitivo lo explica?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "How can someone know what they DON'T know? What strategies help you identify the boundaries of your own knowledge?",
                        hi: "कोई कैसे जान सकता है कि वे क्या नहीं जानते? कौन सी रणनीतियाँ तुम्हें अपने ज्ञान की सीमाएं पहचानने में मदद करती हैं?",
                        es: "¿Cómo puede alguien saber lo que NO sabe? ¿Qué estrategias te ayudan a identificar los límites de tu propio conocimiento?",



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
                    en: "The Dunning-Kruger effect — beginners lack the skill to recognise how much they don't yet know",
                    hi: "डनिंग-क्रूगर प्रभाव — शुरुआती लोगों में यह पहचानने का कौशल नहीं होता कि वे अभी तक कितना नहीं जानते",
                    es: "El efecto Dunning-Kruger — los principiantes carecen de la habilidad para reconocer cuánto aún no saben",



                },
                emoji: '📈🧠',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Exactly! The Dunning-Kruger effect: beginners overestimate because they don't know enough to know what they don't know.",
                            hi: "बिल्कुल! डनिंग-क्रूगर प्रभाव: शुरुआती अधिक अनुमान लगाते हैं क्योंकि वे यह जानने के लिए पर्याप्त नहीं जानते कि वे क्या नहीं जानते।",
                            es: "¡Exacto! El efecto Dunning-Kruger: los principiantes sobreestiman porque no saben lo suficiente para saber qué no saben.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "As skill increases, people become MORE aware of complexity and often temporarily feel LESS confident (knowing how much remains to learn).",
                            hi: "जैसे-जैसे कौशल बढ़ता है, लोग जटिलता के बारे में अधिक जागरूक हो जाते हैं और अक्सर अस्थायी रूप से कम आत्मविश्वासी महसूस करते हैं (यह जानते हुए कि कितना सीखना बाकी है)।",
                            es: "A medida que aumenta la habilidad, las personas se vuelven MÁS conscientes de la complejidad y a menudo temporalmente se sienten MENOS seguras (sabiendo cuánto queda por aprender).",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Metacognitive strategy: seek out challenges BEYOND your comfort zone to reveal the true boundaries of your knowledge.",
                            hi: "मेटाकॉग्निटिव रणनीति: अपने ज्ञान की सच्ची सीमाओं को प्रकट करने के लिए अपने आराम क्षेत्र से परे चुनौतियाँ ढूंढो।",
                            es: "Estrategia metacognitiva: busca desafíos MÁS ALLÁ de tu zona de confort para revelar los verdaderos límites de tu conocimiento.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "His friends are bad players, so beating them gave Rohan false confidence",
                    hi: "उसके दोस्त बुरे खिलाड़ी हैं, इसलिए उन्हें हराने से रोहान को झूठा आत्मविश्वास मिला",
                    es: "Sus amigos son malos jugadores, así que vencer a ellos le dio a Rohan una falsa confianza",



                },
                emoji: '👥',
                outcome: 'good',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Partially right — his sample of comparison was limited. But the deeper issue is that he lacked awareness that his sample was too narrow.",
                            hi: "आंशिक रूप से सही — उसका तुलना का नमूना सीमित था। लेकिन गहरा मुद्दा यह है कि उसे जागरूकता नहीं थी कि उसका नमूना बहुत संकीर्ण था।",
                            es: "Parcialmente correcto — su muestra de comparación era limitada. Pero el problema más profundo es que no tenía consciencia de que su muestra era demasiado estrecha.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "This is the Dunning-Kruger pattern: not knowing how much you don't know. His friends being weak was part of it — but his self-assessment was also uncalibrated.",
                            hi: "यह डनिंग-क्रूगर पैटर्न है: यह न जानना कि तुम कितना नहीं जानते। उसके दोस्तों का कमजोर होना इसका हिस्सा था — लेकिन उसका आत्म-मूल्यांकन भी अनुकूलित नहीं था।",
                            es: "Este es el patrón Dunning-Kruger: no saber cuánto no sabes. Que sus amigos fueran débiles fue parte de ello — pero su autoevaluación también estaba descalibrada.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Both insights are valid! Good metacognition includes knowing: (1) the limits of your own knowledge, AND (2) the limits of your comparison sample.",
                            hi: "दोनों अंतर्दृष्टि मान्य हैं! अच्छे मेटाकॉग्निशन में शामिल है: (1) अपने ज्ञान की सीमाएं जानना, और (2) अपने तुलना नमूने की सीमाएं जानना।",
                            es: "¡Ambas ideas son válidas! La buena metacognición incluye saber: (1) los límites de tu propio conocimiento, Y (2) los límites de tu muestra de comparación.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-meta-812-003",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_METACOGNITION",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["self-monitoring"],
                emotional: [],
                logical: ["reflection"],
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
            text: { en: "A child is working on noticing and correcting a flawed reasoning pattern. The rule is clear and one clue is true.", hi: "एक बच्चा noticing and correcting a flawed reasoning pattern पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en noticing and correcting a flawed reasoning pattern. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does thinking check help you choose the answer?", hi: "thinking check तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda thinking check a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this thinking check question.", hi: "पहले, इस thinking check प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de thinking check." },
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
                        text: { en: "That gives the most reasonable answer for noticing and correcting a flawed reasoning pattern.", hi: "यही noticing and correcting a flawed reasoning pattern के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para noticing and correcting a flawed reasoning pattern." },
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
                        text: { en: "That gives the most reasonable answer for noticing and correcting a flawed reasoning pattern.", hi: "यही noticing and correcting a flawed reasoning pattern के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para noticing and correcting a flawed reasoning pattern." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-meta-812-004",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_METACOGNITION",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["self-monitoring"],
                emotional: [],
                logical: ["reflection"],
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
            text: { en: "A child is working on adjusting learning strategies after poor results. The rule is clear and one clue is true.", hi: "एक बच्चा adjusting learning strategies after poor results पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en adjusting learning strategies after poor results. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does thinking check help you choose the answer?", hi: "thinking check तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda thinking check a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this thinking check question.", hi: "पहले, इस thinking check प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de thinking check." },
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
                        text: { en: "That gives the most reasonable answer for adjusting learning strategies after poor results.", hi: "यही adjusting learning strategies after poor results के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para adjusting learning strategies after poor results." },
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
                        text: { en: "That gives the most reasonable answer for adjusting learning strategies after poor results.", hi: "यही adjusting learning strategies after poor results के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para adjusting learning strategies after poor results." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-meta-812-005",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_METACOGNITION",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["self-monitoring"],
                emotional: [],
                logical: ["reflection"],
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
            text: { en: "A child is working on distinguishing confusion from understanding. The rule is clear and one clue is true.", hi: "एक बच्चा distinguishing confusion from understanding पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en distinguishing confusion from understanding. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does thinking check help you choose the answer?", hi: "thinking check तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda thinking check a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this thinking check question.", hi: "पहले, इस thinking check प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de thinking check." },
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
                        text: { en: "That gives the most reasonable answer for distinguishing confusion from understanding.", hi: "यही distinguishing confusion from understanding के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para distinguishing confusion from understanding." },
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
                        text: { en: "That gives the most reasonable answer for distinguishing confusion from understanding.", hi: "यही distinguishing confusion from understanding के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para distinguishing confusion from understanding." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // ── Ages 14-17 — Advanced metacognition, epistemic humility ──────────────
    // Q1/5 — LOGIC_METACOGNITION 14-17
    {
        id: 'ld-meta-1215-001',
        ageBand: '12-15',
        difficulty: 'expert',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_METACOGNITION',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['epistemic-humility', 'cognitive-bias-correction'],
                emotional: ['intellectual-humility'],
                logical: ['belief-revision', 'calibrated-confidence'],
                mathematical: [],
                scientific: [],
                linguistic: ['philosophical-reasoning'],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Ananya has a strong belief that 'people are basically selfish'. She reads news articles and naturally notices stories that confirm this belief. She rarely notices stories about selfless kindness. A friend challenges her to do a 'balanced reading experiment': read 5 stories actively looking for selflessness.",
                hi: "आनन्या का दृढ़ विश्वास है कि 'लोग मूल रूप से स्वार्थी हैं।' वह समाचार लेख पढ़ती है और स्वाभाविक रूप से इस विश्वास की पुष्टि करने वाली कहानियाँ नोटिस करती है। वह शायद ही कभी स्वार्थरहित दयालुता की कहानियाँ नोटिस करती है। एक दोस्त उसे एक 'संतुलित पठन प्रयोग' करने की चुनौती देता है: स्वार्थरहितता की सक्रिय तलाश के साथ 5 कहानियाँ पढ़ें।",
                es: "Ananya tiene la firme creencia de que 'las personas son básicamente egoístas'. Lee artículos de noticias y naturalmente nota historias que confirman esta creencia. Rara vez nota historias de bondad desinteresada. Un amigo la desafía a hacer un 'experimento de lectura equilibrada': leer 5 historias buscando activamente el altruismo.",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "What cognitive bias is Ananya experiencing? How can the experiment help her apply metacognitive correction?",
            hi: "आनन्या किस संज्ञानात्मक पूर्वाग्रह का अनुभव कर रही है? प्रयोग उसे मेटाकॉग्निटिव सुधार लागू करने में कैसे मदद कर सकता है?",
            es: "¿Qué sesgo cognitivo está experimentando Ananya? ¿Cómo puede el experimento ayudarla a aplicar la corrección metacognitiva?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What does it mean to hold a belief 'with calibrated confidence'? How is that different from certainty or doubt?",
                        hi: "'संशोधित आत्मविश्वास के साथ' विश्वास रखने का क्या मतलब है? यह निश्चितता या संदेह से कैसे अलग है?",
                        es: "¿Qué significa mantener una creencia 'con confianza calibrada'? ¿En qué se diferencia eso de la certeza o la duda?",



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
                    en: "Confirmation bias — the experiment helps by forcing deliberate search for DISCONFIRMING evidence, recalibrating her mental model",
                    hi: "पुष्टि पूर्वाग्रह — प्रयोग जानबूझकर खंडन करने वाले सबूत की खोज करने के लिए मजबूर करके उसके मानसिक मॉडल को पुनः अंशांकित करने में मदद करता है",
                    es: "Sesgo de confirmación — el experimento ayuda forzando la búsqueda deliberada de evidencia DESCONFIRMADORA, recalibrando su modelo mental",



                },
                emoji: '🔍🔄',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Sharp! Confirmation bias: our minds naturally filter for evidence that matches existing beliefs. We SEE what we already believe.",
                            hi: "तेज़! पुष्टि पूर्वाग्रह: हमारा दिमाग स्वाभाविक रूप से मौजूदा विश्वासों से मेल खाने वाले सबूत के लिए फ़िल्टर करता है। हम वही देखते हैं जो हम पहले से मानते हैं।",
                            es: "¡Agudo! Sesgo de confirmación: nuestras mentes filtran naturalmente la evidencia que coincide con las creencias existentes. VEMOS lo que ya creemos.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The experiment forces metacognitive debiasing: deliberately looking for counter-examples. This is how to overcome unconscious filtering.",
                            hi: "प्रयोग मेटाकॉग्निटिव पूर्वाग्रह हटाने को मजबूर करता है: जानबूझकर विरोधी उदाहरणों की तलाश करना। यह अचेतन फ़िल्टरिंग को दूर करने का तरीका है।",
                            es: "El experimento fuerza el desesgado metacognitivo: buscar deliberadamente contraejemplos. Así es como se supera el filtrado inconsciente.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "After the experiment, Ananya can hold her belief more accurately: 'Some people are selfish some of the time' rather than an absolute claim.",
                            hi: "प्रयोग के बाद, आनन्या अपने विश्वास को अधिक सटीक रूप से रख सकती है: 'कुछ लोग कभी-कभी स्वार्थी होते हैं' न कि एक निरपेक्ष दावा।",
                            es: "Después del experimento, Ananya puede sostener su creencia con más precisión: 'Algunas personas son egoístas a veces' en lugar de una afirmación absoluta.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Ananya's belief is correct — news does mostly show selfish behaviour",
                    hi: "आनन्या का विश्वास सही है — समाचार ज्यादातर स्वार्थी व्यवहार दिखाता है",
                    es: "La creencia de Ananya es correcta — las noticias muestran principalmente comportamiento egoísta",



                },
                emoji: '📰',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "News outlets do over-report negative events (negativity bias in media). But the question here is about Ananya's COGNITIVE PROCESS, not news accuracy.",
                            hi: "समाचार आउटलेट नकारात्मक घटनाओं की अधिक रिपोर्टिंग करते हैं (मीडिया में नकारात्मकता पूर्वाग्रह)। लेकिन यहाँ प्रश्न समाचार सटीकता के बारे में नहीं, आनन्या की संज्ञानात्मक प्रक्रिया के बारे में है।",
                            es: "Los medios de comunicación sobre-reportan eventos negativos (sesgo de negatividad en los medios). Pero la pregunta aquí es sobre el PROCESO COGNITIVO de Ananya, no sobre la precisión de las noticias.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The friend's experiment is valuable regardless: it trains Ananya to notice things she was FILTERING OUT — even if negative events are more common.",
                            hi: "दोस्त का प्रयोग मूल्यवान है बावजूद: यह आनन्या को उन चीजों को नोटिस करने का प्रशिक्षण देता है जो वह फ़िल्टर कर रही थी — भले ही नकारात्मक घटनाएं अधिक सामान्य हों।",
                            es: "El experimento del amigo es valioso de todos modos: entrena a Ananya para notar cosas que estaba FILTRANDO — incluso si los eventos negativos son más comunes.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Metacognition: even when our beliefs are partly correct, we should ask — 'Am I seeing the full picture, or only the part that fits my existing view?'",
                            hi: "मेटाकॉग्निशन: यहाँ तक कि जब हमारे विश्वास आंशिक रूप से सही हों, हमें पूछना चाहिए — 'क्या मैं पूरी तस्वीर देख रहा हूँ, या केवल वह हिस्सा जो मेरे मौजूदा दृष्टिकोण के अनुकूल है?'",
                            es: "Metacognición: incluso cuando nuestras creencias son parcialmente correctas, debemos preguntar — '¿Estoy viendo el panorama completo, o solo la parte que encaja en mi visión existente?'",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-meta-1215-002",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_METACOGNITION",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["self-monitoring"],
                emotional: [],
                logical: ["reflection"],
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
            text: { en: "A child is working on calibrating certainty in an argument. The rule is clear and one clue is true.", hi: "एक बच्चा calibrating certainty in an argument पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en calibrating certainty in an argument. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does thinking check help you choose the answer?", hi: "thinking check तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda thinking check a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this thinking check question.", hi: "पहले, इस thinking check प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de thinking check." },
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
                        text: { en: "That gives the most reasonable answer for calibrating certainty in an argument.", hi: "यही calibrating certainty in an argument के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para calibrating certainty in an argument." },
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
                        text: { en: "That gives the most reasonable answer for calibrating certainty in an argument.", hi: "यही calibrating certainty in an argument के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para calibrating certainty in an argument." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-meta-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_METACOGNITION",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["self-monitoring"],
                emotional: [],
                logical: ["reflection"],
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
            text: { en: "A child is working on recognising when to revise a belief. The rule is clear and one clue is true.", hi: "एक बच्चा recognising when to revise a belief पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en recognising when to revise a belief. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does thinking check help you choose the answer?", hi: "thinking check तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda thinking check a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this thinking check question.", hi: "पहले, इस thinking check प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de thinking check." },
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
                        text: { en: "That gives the most reasonable answer for recognising when to revise a belief.", hi: "यही recognising when to revise a belief के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para recognising when to revise a belief." },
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
                        text: { en: "That gives the most reasonable answer for recognising when to revise a belief.", hi: "यही recognising when to revise a belief के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para recognising when to revise a belief." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-meta-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_METACOGNITION",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["self-monitoring"],
                emotional: [],
                logical: ["reflection"],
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
            text: { en: "A child is working on epistemic humility in group settings. The rule is clear and one clue is true.", hi: "एक बच्चा epistemic humility in group settings पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en epistemic humility in group settings. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does thinking check help you choose the answer?", hi: "thinking check तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda thinking check a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this thinking check question.", hi: "पहले, इस thinking check प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de thinking check." },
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
                        text: { en: "That gives the most reasonable answer for epistemic humility in group settings.", hi: "यही epistemic humility in group settings के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para epistemic humility in group settings." },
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
                        text: { en: "That gives the most reasonable answer for epistemic humility in group settings.", hi: "यही epistemic humility in group settings के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para epistemic humility in group settings." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-meta-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_METACOGNITION",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["self-monitoring"],
                emotional: [],
                logical: ["reflection"],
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
            text: { en: "A child is working on metacognitive monitoring during problem solving. The rule is clear and one clue is true.", hi: "एक बच्चा metacognitive monitoring during problem solving पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en metacognitive monitoring during problem solving. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does thinking check help you choose the answer?", hi: "thinking check तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda thinking check a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this thinking check question.", hi: "पहले, इस thinking check प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de thinking check." },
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
                        text: { en: "That gives the most reasonable answer for metacognitive monitoring during problem solving.", hi: "यही metacognitive monitoring during problem solving के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para metacognitive monitoring during problem solving." },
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
                        text: { en: "That gives the most reasonable answer for metacognitive monitoring during problem solving.", hi: "यही metacognitive monitoring during problem solving के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para metacognitive monitoring during problem solving." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];

export const logicMetacognitionQuestions = applyScenarioLocaleOverrides(
  baseLogicMetacognitionQuestions,
  logicMetacognitionQuestionsLocaleOverrides,
);

export default logicMetacognitionQuestions;
