/**
 * Logic Detectives — Advanced Scenarios: Ages 14-17 (Set 0 Completions + Set 1 Starts)
 *
 * ageBand: '12-15' — maps to system band '14-18' (see SCENARIO_BAND_MAP in data/index.ts)
 *
 * Contains:
 *  LOGIC_STRATEGIC Q2–Q5 (ld-strat-1215-002 → 005) — completes Set 0 for '14-18'
 *    Sources: logic_strategic_1215_completion.ts
 *    Q2: Nash equilibrium / prisoner's dilemma
 *    Q3: Second-order thinking / unintended consequences
 *    Q4: Pre-mortem analysis / anticipating failure
 *    Q5: Commitment devices / Odysseus contract
 *
 *  LOGIC_DEDUCTIVE Q2–Q3 (ld-ded-1517-002 → 003) — begins Set 1 for '14-18'
 *    Sources: 15 17.txt
 *    Q2: Modus tollens — CRP drug trial + Popperian falsifiability
 *    Q3: Kant's Categorical Imperative as deductive moral test
 *
 *  NOTE: ld-ded-1517-001, ld-ded-1517-004, ld-ded-1517-005 not yet authored.
 *  NOTE: LOGIC_CRITICAL 1517 and LOGIC_STRATEGIC 1517 sets not yet authored.
 *
 * i18n: ALL user-facing text is LocalizedString { en, hi, es } (MODULE_BIBLE §13.2)
 *
 * @see sets/index.ts — set registration for these questions
 * @see QUESTION_SET_ARCHITECTURE.md — age-band progression rules
 */
import type { ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicScenarios14to17AdvancedLocaleOverrides } from './scenarios14to17_advancedLocales';
// ── LOGIC_STRATEGIC — 14-17 — Set 0 completions (Q2–Q5) ──────────────────────
const baseLogicStrategicAdvanced: ScenarioQuestion[] = [
    // Q2 — Nash equilibrium / Prisoner's Dilemma (schools sports budget)
    {
        id: 'ld-strat-1215-002',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_STRATEGIC',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['nash-equilibrium', 'game-theory-intermediate'],
                emotional: ['trust', 'cooperation-under-uncertainty'],
                logical: ['dominant-strategy', 'mutual-defection-trap', 'iterated-games'],
                mathematical: ['payoff-matrix'],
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
                en: "Two rival schools both invest heavily in sports coaching every year, trying to win the regional trophy. If BOTH cut spending, both save money and the trophy result stays the same (neither gains advantage). If ONE cuts and the other doesn't, the spender wins easily. If BOTH keep spending, both waste money and the result is still a coin flip. Neither school can see what the other decides before committing.",
                hi: "दो प्रतिद्वंद्वी स्कूल हर साल खेल कोचिंग में भारी निवेश करते हैं, क्षेत्रीय ट्रॉफी जीतने की कोशिश में। अगर दोनों खर्च कम करें, दोनों पैसे बचाते हैं और ट्रॉफी परिणाम वही रहता है। अगर एक कम करे और दूसरा नहीं, तो खर्च करने वाला आसानी से जीतता है। अगर दोनों खर्च जारी रखें, दोनों पैसे बर्बाद करते हैं और परिणाम फिर भी सिक्के का उछाल है।",
                es: "Dos escuelas rivales invierten mucho cada año en entrenamiento deportivo, tratando de ganar el trofeo regional. Si AMBAS reducen el gasto, ambas ahorran dinero y el resultado del trofeo sigue igual. Si UNA reduce y la otra no, la que gasta gana fácilmente. Si AMBAS siguen gastando, ambas desperdician dinero y el resultado sigue siendo como lanzar una moneda.",



            },
            visualAssets: {
                background: 'bg/indoor/school/corridor',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "What does each school rationally choose, and why does this lead to a worse outcome for both than if they had cooperated?",
            hi: "प्रत्येक स्कूल तर्कसंगत रूप से क्या चुनता है, और यह दोनों के लिए सहयोग से भी बदतर परिणाम की ओर क्यों ले जाता है?",
            es: "¿Qué elige racionalmente cada escuela, y por qué esto lleva a un peor resultado para ambas que si hubieran cooperado?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "The prisoner's dilemma appears in arms races, advertising wars, and environmental agreements. What condition would need to change to make cooperation the rational choice?",
                        hi: "कैदी की दुविधा हथियारों की दौड़, विज्ञापन युद्धों और पर्यावरण समझौतों में दिखती है। सहयोग को तर्कसंगत विकल्प बनाने के लिए कौन सी स्थिति बदलनी होगी?",
                        es: "El dilema del prisionero aparece en carreras armamentistas, guerras de publicidad y acuerdos medioambientales. ¿Qué condición necesitaría cambiar para hacer que la cooperación sea la elección racional?",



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
                    en: "Each school keeps spending — because 'keep spending' is the dominant strategy regardless of what the other does, even though mutual reduction would leave both better off",
                    hi: "प्रत्येक स्कूल खर्च जारी रखता है — क्योंकि 'खर्च जारी रखना' एक प्रमुख रणनीति है चाहे दूसरा कुछ भी करे, भले ही आपसी कमी दोनों को बेहतर छोड़ती",
                    es: "Cada escuela sigue gastando — porque 'seguir gastando' es la estrategia dominante sin importar lo que haga la otra, aunque la reducción mutua dejaría a ambas en mejor posición",



                },
                emoji: '💸💸⚠️',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Correct — this is the prisoner's dilemma. Check each school's logic: IF the other keeps spending, you must keep spending or lose easily. IF the other cuts, you should keep spending to win easily. 'Keep spending' wins in BOTH scenarios → it's the dominant strategy for each.",
                            hi: "सही — यह कैदी की दुविधा है। प्रत्येक स्कूल का तर्क जाँचें: अगर दूसरा खर्च जारी रखता है, तो आपको आसानी से हारने से बचने के लिए खर्च जारी रखना होगा। दोनों परिदृश्यों में 'खर्च जारी रखना' जीतता है।",
                            es: "Correcto — este es el dilema del prisionero. 'Seguir gastando' gana en AMBOS escenarios → es la estrategia dominante para cada una.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The tragedy: both schools acting individually rationally produce a COLLECTIVELY irrational outcome. Mutual cut = both save money (best joint outcome). Mutual spend = both waste money (Nash equilibrium = stable but suboptimal).",
                            hi: "त्रासदी: दोनों स्कूल व्यक्तिगत रूप से तर्कसंगत रूप से कार्य करते हुए एक सामूहिक रूप से अतार्किक परिणाम उत्पन्न करते हैं। नैश संतुलन = स्थिर लेकिन उप-इष्टतम।",
                            es: "La tragedia: ambas escuelas actuando individualmente de forma racional producen un resultado COLECTIVAMENTE irracional. Equilibrio de Nash = estable pero subóptimo.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Nash equilibrium = a state where no player benefits by changing strategy ALONE. Only a BINDING AGREEMENT (external enforcement) escapes the trap. This is why international treaties, regulations, and contracts exist.",
                            hi: "नैश संतुलन = एक अवस्था जहाँ कोई भी खिलाड़ी अकेले रणनीति बदलकर लाभान्वित नहीं होता। केवल एक बाध्यकारी समझौता (बाहरी प्रवर्तन) जाल से बच निकलता है।",
                            es: "Equilibrio de Nash = un estado donde ningún jugador se beneficia cambiando de estrategia SOLO. Solo un ACUERDO VINCULANTE (aplicación externa) escapa de la trampa.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Each school should cut spending — if both are rational, they'll both realise cooperation is best and act accordingly",
                    hi: "प्रत्येक स्कूल को खर्च कम करना चाहिए — अगर दोनों तर्कसंगत हैं, तो वे दोनों समझेंगे कि सहयोग सबसे अच्छा है",
                    es: "Cada escuela debería recortar el gasto — si ambas son racionales, ambas se darán cuenta de que la cooperación es lo mejor",



                },
                emoji: '🤝💡',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Mutual cooperation IS the best joint outcome — but 'both being rational' doesn't guarantee it. Cutting is risky: if the other keeps spending, you lose badly.",
                            hi: "आपसी सहयोग सर्वोत्तम संयुक्त परिणाम है — लेकिन 'दोनों तर्कसंगत होना' इसकी गारंटी नहीं देता।",
                            es: "La cooperación mutua ES el mejor resultado conjunto — pero 'ambas siendo racionales' no lo garantiza.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The flaw: each school knows the other is also tempted to defect. That mutual suspicion drives both toward the safe-but-suboptimal choice of spending.",
                            hi: "दोष यह है: प्रत्येक स्कूल जानता है कि दूसरा भी विश्वासघात के लिए लालायित है। वह आपसी संदेह दोनों को खर्च की ओर ले जाता है।",
                            es: "La falla: cada escuela sabe que la otra también está tentada de desertar. Esa sospecha mutua empuja a ambas hacia gastar.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Escape requires: (a) repeated interaction with memory, or (b) binding agreements, or (c) a third-party enforcer.",
                            hi: "बचने के लिए चाहिए: (a) स्मृति के साथ दोहराई गई बातचीत, या (b) बाध्यकारी समझौते, या (c) एक तृतीय-पक्ष प्रवर्तक।",
                            es: "Escapar requiere: (a) interacción repetida con memoria, o (b) acuerdos vinculantes, o (c) un reforzador de terceros.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q3 — Second-order thinking / unintended consequences (taxi fare law)
    {
        id: 'ld-strat-1215-003',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_STRATEGIC',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['second-order-thinking', 'unintended-consequences'],
                emotional: ['systemic-empathy', 'long-term-perspective'],
                logical: ['feedback-loops', 'causal-chain-extension'],
                mathematical: [],
                scientific: ['systems-science'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "A city introduces a new law: all taxis must charge a fixed low fare to help poorer residents afford transport. First-order effect: rides become cheaper. But taxi drivers' income falls. Many quit. Fewer taxis are available. Wait times triple. Poorer residents, who can't afford private cars, are the ones who end up waiting longest.",
                hi: "एक शहर एक नया कानून लागू करता है: सभी टैक्सी को गरीब निवासियों की मदद के लिए एक निश्चित कम किराया लेना होगा। पहले क्रम का प्रभाव: सवारी सस्ती हो जाती है। लेकिन चालकों की आय गिरती है। कम टैक्सी उपलब्ध होती हैं। प्रतीक्षा समय तीन गुना होता है।",
                es: "Una ciudad introduce una nueva ley: todos los taxis deben cobrar una tarifa baja fija para ayudar a los residentes más pobres. Efecto de primer orden: los trayectos se abaratan. Pero los ingresos de los taxistas caen. Los tiempos de espera se triplican. Los residentes más pobres son los que acaban esperando más.",



            },
            visualAssets: {
                background: 'bg/outdoor/city',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "What strategic thinking error did the city's policymakers make, and what framework would have helped them predict this outcome?",
            hi: "शहर के नीति-निर्माताओं ने कौन सी रणनीतिक सोच की गलती की, और कौन सा ढांचा उन्हें इस परिणाम की भविष्यवाणी करने में मदद करता?",
            es: "¿Qué error de pensamiento estratégico cometieron los formuladores de políticas de la ciudad, y qué marco les habría ayudado a predecir este resultado?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Think of another policy or rule you know that produced an unintended consequence. What second-order effect was missed, and how could it have been anticipated?",
                        hi: "किसी अन्य नीति या नियम के बारे में सोचें जिसने अनपेक्षित परिणाम दिया। कौन सा दूसरे क्रम का प्रभाव चूक गया?",
                        es: "Piensa en otra política o regla que produjo una consecuencia no deseada. ¿Qué efecto de segundo orden se omitió y cómo podría haberse anticipado?",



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
                    en: "They stopped at first-order thinking — they saw 'cheaper fares → more affordable' but didn't ask 'and then what?' A second-order analysis would have traced driver incentives → supply reduction → wait times → impact on target group",
                    hi: "वे पहले क्रम की सोच पर रुक गए — उन्होंने 'सस्ता किराया → अधिक किफायती' देखा लेकिन 'और फिर क्या?' नहीं पूछा।",
                    es: "Se detuvieron en el pensamiento de primer orden — vieron 'tarifas más baratas → más asequible' pero no preguntaron '¿y luego qué?'",



                },
                emoji: '🚕➡️⛔🔍',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Perfectly identified! First-order: what is the IMMEDIATE effect? Second-order: what happens NEXT as actors respond? Third-order: what happens after that?",
                            hi: "बिल्कुल सही! पहले क्रम: तत्काल प्रभाव? दूसरे क्रम: अभिनेताओं की प्रतिक्रिया के बाद क्या होता है?",
                            es: "¡Identificado perfectamente! Primer orden: ¿efecto INMEDIATO? Segundo orden: ¿qué ocurre A CONTINUACIÓN?",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The framework missed: incentive analysis. Always ask 'how will the people AFFECTED by this rule change their behaviour?' Price controls create shortages when supply is elastic.",
                            hi: "ढांचे ने क्या चूका: प्रोत्साहन विश्लेषण। हमेशा पूछें 'इस नियम से प्रभावित लोग अपना व्यवहार कैसे बदलेंगे?'",
                            es: "El marco omitido: análisis de incentivos. Siempre pregunta '¿cómo cambiarán su comportamiento las personas AFECTADAS?'",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Second-order thinking checklist: (1) Who else is affected? (2) How will they respond? (3) Does that response undermine the original goal?",
                            hi: "दूसरे क्रम की सोच चेकलिस्ट: (1) और कौन प्रभावित है? (2) वे कैसे प्रतिक्रिया देंगे? (3) क्या वह प्रतिक्रिया मूल लक्ष्य को कमजोर करती है?",
                            es: "Lista del pensamiento de segundo orden: (1) ¿Quién más se ve afectado? (2) ¿Cómo responderán? (3) ¿Socava el objetivo original?",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "The law was simply too low — if the fare cap were set at the right level, it would have worked fine",
                    hi: "कानून बस बहुत कम था — अगर किराया सीमा सही स्तर पर निर्धारित की गई होती, तो यह ठीक काम करती",
                    es: "La ley era simplemente demasiado baja — si el límite de tarifa se hubiera fijado en el nivel correcto, habría funcionado bien",



                },
                emoji: '📉🔧',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Calibration is a real solution — but the deeper strategic error was not modelling driver behaviour at all. Any price cap low enough to matter will affect driver supply.",
                            hi: "अंशांकन एक वास्तविक समाधान है — लेकिन गहरी गलती यह थी कि चालक व्यवहार को बिल्कुल मॉडल नहीं किया गया।",
                            es: "La calibración es una solución real — pero el error más profundo fue no modelar el comportamiento de los conductores en absoluto.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "A strategist asks: what is the MECHANISM by which the policy achieves its goal, and what COUNTER-MECHANISMS will respond? Adjusting numbers doesn't fix a broken mechanism.",
                            hi: "एक रणनीतिकार पूछता है: वह तंत्र क्या है जिसके द्वारा नीति अपना लक्ष्य प्राप्त करती है, और कौन से प्रति-तंत्र प्रतिक्रिया देंगे?",
                            es: "Un estratega pregunta: ¿cuál es el MECANISMO, y cuáles son los CONTRA-MECANISMOS que responderán?",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Better solutions emerge from second-order thinking: subsidise drivers; increase supply through licensing; use means-tested vouchers for low-income users.",
                            hi: "दूसरे क्रम की सोच से बेहतर समाधान उभरते हैं: चालकों को सब्सिडी दें; लाइसेंसिंग के माध्यम से आपूर्ति बढ़ाएं।",
                            es: "De un pensamiento de segundo orden surgen mejores soluciones: subsidiar conductores; aumentar la oferta mediante licencias; usar vales para usuarios de bajos ingresos.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q4 — Pre-mortem thinking / anticipating failure
    {
        id: 'ld-strat-1215-004',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_STRATEGIC',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['pre-mortem-analysis', 'anticipatory-thinking'],
                emotional: ['intellectual-humility', 'self-regulation-under-optimism-bias'],
                logical: ['inversion', 'failure-mode-mapping', 'risk-assessment'],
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
                en: "A student group is planning a school fundraiser event. Everyone is excited and confident it will succeed. Their advisor suggests doing a 'pre-mortem': instead of asking 'how will this succeed?' they imagine it is six months in the future and the event FAILED badly. They then work backwards to identify what caused the failure.",
                hi: "एक छात्र समूह एक स्कूल फंडरेज़र इवेंट की योजना बना रहा है। सलाहकार 'प्री-मॉर्टम' करने का सुझाव देता है: वे कल्पना करते हैं कि इवेंट बुरी तरह विफल हो गया और पीछे काम करते हुए विफलता के कारणों की पहचान करते हैं।",
                es: "Un grupo de estudiantes está planificando un evento de recaudación de fondos. Su asesor sugiere hacer un 'pre-mortem': imaginan que el evento FRACASÓ estrepitosamente y trabajan hacia atrás para identificar qué causó el fracaso.",



            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "Why is the pre-mortem technique strategically MORE powerful than simply asking 'what could go wrong?' at the planning stage?",
            hi: "प्री-मॉर्टम तकनीक योजना चरण में केवल 'क्या गलत हो सकता है?' पूछने से रणनीतिक रूप से अधिक शक्तिशाली क्यों है?",
            es: "¿Por qué la técnica del pre-mortem es estratégicamente MÁS poderosa que simplemente preguntar '¿qué podría salir mal?'?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Think of a decision in your own life — a project, a relationship, a choice — where doing a pre-mortem beforehand might have changed what you did.",
                        hi: "अपने जीवन में किसी निर्णय के बारे में सोचें जहाँ पहले से प्री-मॉर्टम करना आपने जो किया उसे बदल सकता था।",
                        es: "Piensa en una decisión en tu propia vida donde hacer un pre-mortem de antemano podría haber cambiado lo que hiciste.",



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
                    en: "Imagining the failure as already real bypasses optimism bias — people generate far more specific, honest failure causes when 'explaining a past event' than when 'speculating about a future possibility'",
                    hi: "विफलता को पहले से वास्तविक के रूप में कल्पना करना आशावाद पूर्वाग्रह को दरकिनार करता है — लोग 'पिछली घटना को समझाते समय' बहुत अधिक विशिष्ट विफलता कारण उत्पन्न करते हैं।",
                    es: "Imaginar el fracaso como ya real evita el sesgo de optimismo — las personas generan causas de fracaso más específicas cuando 'explican un evento pasado'.",



                },
                emoji: '⏭️💡🎯',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Exactly right. When asked 'what COULD go wrong?', optimism bias kicks in. When asked 'what DID go wrong?', we shift to explanatory mode — producing more specific, realistic failure causes.",
                            hi: "बिल्कुल सही। 'क्या गलत हो सकता है?' पूछने पर आशावाद पूर्वाग्रह शुरू होता है। 'क्या गलत हुआ?' पूछने पर हम व्याख्यात्मक मोड में बदलते हैं।",
                            es: "Exactamente. Cuando se pregunta '¿qué PODRÍA salir mal?', el sesgo de optimismo interviene. Cuando se pregunta '¿qué SALIÓ mal?', cambiamos al modo explicativo.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Inversion principle: instead of 'how do I succeed?', ask 'how did I fail?' — then avoid those failure paths.",
                            hi: "व्युत्क्रम सिद्धांत: 'मैं कैसे सफल होता हूँ?' के बजाय, 'मैं कैसे विफल हुआ?' पूछें — फिर उन विफलता पथों से बचें।",
                            es: "Principio de inversión: en lugar de '¿cómo tengo éxito?', pregunta '¿cómo fracasé?' — luego evita esos caminos.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Pre-mortem in practice: ask 'It's one year from now. This failed. What happened?' Write every cause you can imagine — then build your plan to address the most likely ones.",
                            hi: "व्यवहार में प्री-मॉर्टम: पूछें 'यह अभी से एक साल बाद है। यह विफल हो गया। क्या हुआ?' हर कारण लिखें — फिर सबसे संभावित कारणों को दूर करने के लिए अपनी योजना बनाएं।",
                            es: "Pre-mortem en práctica: pregunta '¿Qué ocurrió un año después cuando fracasó?' Escribe cada causa que puedas imaginar.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "They are the same question phrased differently — asking what could go wrong and imagining failure should produce the same answers",
                    hi: "वे अलग तरीके से पूछे गए एक ही प्रश्न हैं — क्या गलत हो सकता है पूछना और विफलता की कल्पना करना एक ही उत्तर देना चाहिए",
                    es: "Son la misma pregunta formulada de manera diferente — ambas deberían producir las mismas respuestas",



                },
                emoji: '🤷',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Framing effects are real and powerful. The same information accessed through different question frames produces measurably different answers — cognitive science has demonstrated this.",
                            hi: "फ्रेमिंग प्रभाव वास्तविक और शक्तिशाली हैं। विभिन्न प्रश्न फ्रेम के माध्यम से एक ही जानकारी मापनीय रूप से अलग उत्तर देती है।",
                            es: "Los efectos del encuadre son reales y poderosos. La misma información en diferentes marcos produce respuestas mediblemente diferentes.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "'What could go wrong?' activates exploratory thinking about an open future — optimism bias filters aggressively. 'What went wrong?' activates retrospective explanation about a closed event.",
                            hi: "'क्या गलत हो सकता है?' खुले भविष्य के बारे में खोजपूर्ण सोच को सक्रिय करता है। 'क्या गलत हुआ?' एक बंद घटना के बारे में पूर्वव्यापी स्पष्टीकरण को सक्रिय करता है।",
                            es: "'¿Qué podría salir mal?' activa pensamiento exploratorio. '¿Qué salió mal?' activa explicación retrospectiva.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Experiment: list 'things that could go wrong with my next exam.' Now imagine you failed badly — list what happened. The second list will be longer and more specific.",
                            hi: "प्रयोग करें: 'अगली परीक्षा में क्या गलत हो सकता है' सूचीबद्ध करें। अब कल्पना करें कि आप बुरी तरह विफल हुए। दूसरी सूची लंबी और अधिक विशिष्ट होगी।",
                            es: "Experimenta: lista 'cosas que podrían salir mal en mi próximo examen.' Ahora imagina que fracasaste. La segunda lista será más larga y específica.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q5 — Commitment devices / Odysseus contract (self-binding strategy)
    {
        id: 'ld-strat-1215-005',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_STRATEGIC',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['commitment-devices', 'temporal-self-strategy'],
                emotional: ['self-regulation', 'delayed-gratification', 'meta-cognition'],
                logical: ['present-vs-future-self', 'credible-commitment', 'Ulysses-contract'],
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
                en: "Odysseus (from Greek mythology) knew the Sirens' song would make him want to jump into the sea. His PRESENT self knew his FUTURE self would be irrational in the moment. So he pre-committed: he had himself tied to the mast and ordered his crew to ignore his future pleas to be untied. His strategy worked. Modern behavioural science calls this a 'commitment device.'",
                hi: "ओडीसियस (ग्रीक पौराणिक कथाओं से) जानता था कि सायरन का गाना उसे समुद्र में कूदना चाहेगा। उसका वर्तमान स्व जानता था कि उसका भविष्य स्व अतार्किक होगा। इसलिए उसने खुद को मस्तूल से बंधवाया और दल को भविष्य की विनती अनदेखा करने का आदेश दिया।",
                es: "Odiseo sabía que el canto de las Sirenas le haría querer saltar al mar. Su yo PRESENTE sabía que su yo FUTURO sería irracional. Así que se pre-comprometió: hizo que lo ataran al mástil y ordenó a su tripulación que ignorara sus futuros ruegos de ser desatado.",



            },
            visualAssets: {
                background: 'bg/outdoor/nature',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "What is the core strategic logic of a commitment device, and why is it often MORE effective than simply relying on willpower in the moment?",
            hi: "एक प्रतिबद्धता उपकरण का मूल रणनीतिक तर्क क्या है, और यह उस क्षण में केवल इच्छाशक्ति पर निर्भर करने से अक्सर अधिक प्रभावी क्यों है?",
            es: "¿Cuál es la lógica estratégica central de un dispositivo de compromiso, y por qué suele ser MÁS efectivo que confiar en la fuerza de voluntad?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Design a commitment device for a real goal you have — studying, exercise, screen time, saving money. What structure would constrain your future self while still respecting your autonomy?",
                        hi: "अपने किसी वास्तविक लक्ष्य के लिए एक प्रतिबद्धता उपकरण डिज़ाइन करें। कौन सी संरचना आपके भविष्य के स्व को बाधित करते हुए आपकी स्वायत्तता का सम्मान करेगी?",
                        es: "Diseña un dispositivo de compromiso para un objetivo real. ¿Qué estructura limitaría a tu yo futuro respetando aún tu autonomía?",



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
                    en: "Your present (rational) self uses your knowledge of your future (irrational) self's predictable weakness to pre-emptively remove the choice — so the future self's in-the-moment desire cannot override the present self's considered decision",
                    hi: "आपका वर्तमान (तर्कसंगत) स्व अपने भविष्य (अतार्किक) स्व की अनुमानित कमजोरी के ज्ञान का उपयोग पूर्व-रूप से विकल्प हटाने के लिए करता है",
                    es: "Tu yo presente (racional) usa tu conocimiento de la debilidad de tu yo futuro para eliminar preventivamente la elección",



                },
                emoji: '⚓🧠🔮',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Perfectly captured! The key insight: present-you and future-you have DIFFERENT preferences. The commitment device lets present-you win over future-you.",
                            hi: "बिल्कुल सही! वर्तमान-आप और भविष्य-आप की अलग प्राथमिकताएं हैं। प्रतिबद्धता उपकरण वर्तमान-आप को जीतने देता है।",
                            es: "¡Capturado perfectamente! Tú-presente y tú-futuro tienen preferencias DIFERENTES. El dispositivo deja ganar a tú-presente.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Why more effective than willpower: willpower depletes under stress and fatigue. A commitment device removes the option entirely — you can't eat junk food you haven't bought.",
                            hi: "अकेले इच्छाशक्ति से अधिक प्रभावी क्यों: इच्छाशक्ति तनाव में खत्म होती है। एक प्रतिबद्धता उपकरण विकल्प को पूरी तरह से हटाता है।",
                            es: "Por qué es más eficaz: la fuerza de voluntad se agota. Un dispositivo de compromiso elimina la opción por completo.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Real-world commitment devices: pension plans lock money away. Gym contracts create accountability. App blockers remove the choice to scroll. These all make the future-self's deviation costly.",
                            hi: "वास्तविक दुनिया के उपकरण: पेंशन योजनाएं पैसे दूर रखती हैं। जिम अनुबंध जवाबदेही बनाते हैं। ऐप ब्लॉकर्स स्क्रॉल करने का विकल्प हटाते हैं।",
                            es: "Dispositivos del mundo real: los planes de pensiones guardan el dinero. Los contratos de gimnasio crean responsabilidad. Los bloqueadores de apps eliminan la opción.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "It only works for extreme situations like Odysseus — for normal everyday decisions, just deciding to be disciplined is enough",
                    hi: "यह केवल ओडीसियस जैसी चरम परिस्थितियों के लिए काम करता है — सामान्य दैनिक निर्णयों के लिए, बस अनुशासित होने का फैसला करना पर्याप्त है",
                    es: "Solo funciona para situaciones extremas — para decisiones cotidianas normales, simplemente decidir ser disciplinado es suficiente",



                },
                emoji: '🤷💪',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Behavioural science shows the opposite: humans consistently overestimate future willpower. The gap between 'I'll definitely study tonight' and 'just 10 more minutes' is universal.",
                            hi: "व्यवहार विज्ञान इसके विपरीत दर्शाता है: मनुष्य लगातार अपनी भविष्य की इच्छाशक्ति को अधिक आंकते हैं।",
                            es: "La ciencia conductual muestra lo contrario: los humanos sobreestiman su fuerza de voluntad futura sistemáticamente.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "In everyday moments of temptation, the future-self that made the disciplined promise is absent. 'Deciding to be disciplined' is a promise from a different version of yourself.",
                            hi: "प्रलोभन के क्षणों में, वह भविष्य-स्व जिसने वादा किया था, अनुपस्थित है। 'अनुशासित होने का फैसला करना' खुद के एक अलग संस्करण का वादा है।",
                            es: "En los momentos de tentación, el yo-futuro que hizo la promesa está ausente. 'Decidir ser disciplinado' es una promesa de una versión diferente de ti mismo.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Commitment devices are most valuable for ORDINARY decisions — studying, eating, screen time. Putting your phone in another room before bed defeats the midnight-scroll version of yourself.",
                            hi: "प्रतिबद्धता उपकरण सामान्य निर्णयों के लिए सबसे मूल्यवान हैं — पढ़ाई, खाना, स्क्रीन समय। सोने से पहले अपना फोन दूसरे कमरे में रखना एक छोटा लेकिन प्रभावी उपकरण है।",
                            es: "Los dispositivos son más valiosos para las decisiones ORDINARIAS — estudiar, comer, tiempo de pantalla. Poner tu teléfono en otra habitación antes de dormir es un pequeño pero efectivo dispositivo.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
];
// ── LOGIC_DEDUCTIVE — 14-17 — Set 1 starts (Q2–Q3 of ld-ded-1517) ─────────────
// ageBand '12-15' used here to match system SCENARIO_BAND_MAP → '14-18'
// These are SET 1 questions (more advanced than Set 0 / ld-ded-1215-XXX series)
export const logicDeductiveAdvanced: ScenarioQuestion[] = [
    // Q2 — Modus tollens: CRP drug trial + Popperian falsifiability
    {
        id: 'ld-ded-1517-002',
        ageBand: '12-15',
        difficulty: 'expert',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_DEDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['modus-tollens', 'scientific-falsification'],
                emotional: [],
                logical: ['contrapositive', 'denying-the-consequent'],
                mathematical: [],
                scientific: ['hypothesis-testing', 'Popperian-falsifiability'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "A medical researcher proposes: 'IF this new drug reduces inflammation, THEN patients will show lower CRP levels in blood tests.' The clinical trial runs. Patients do NOT show lower CRP levels. The researcher's assistant says this proves the drug does not reduce inflammation. A senior scientist disagrees — she says the conclusion is logically valid but the reasoning needs to be made explicit.",
                hi: "एक चिकित्सा शोधकर्ता प्रस्ताव रखता है: 'यदि यह नई दवा सूजन कम करती है, तो रोगी रक्त परीक्षणों में कम CRP स्तर दिखाएंगे।' नैदानिक परीक्षण चलता है। रोगी कम CRP स्तर नहीं दिखाते। एक वरिष्ठ वैज्ञानिक कहती है निष्कर्ष तार्किक रूप से वैध है लेकिन तर्क को स्पष्ट करने की जरूरत है।",
                es: "Un investigador médico propone: 'SI este nuevo fármaco reduce la inflamación, ENTONCES los pacientes mostrarán niveles más bajos de PCR.' Se realiza el ensayo clínico. Los pacientes NO muestran niveles más bajos de PCR. Una científica senior dice que la conclusión es lógicamente válida pero que el razonamiento necesita hacerse explícito.",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "Name the logical form being used and explain precisely WHY the conclusion follows — and what hidden assumption could still undermine it.",
            hi: "उपयोग किए जा रहे तार्किक रूप का नाम बताएं और सटीक रूप से बताएं कि निष्कर्ष क्यों अनुसरण करता है — और कौन सी छुपी धारणा अभी भी इसे कमजोर कर सकती है।",
            es: "Nombra la forma lógica que se utiliza y explica con precisión POR QUÉ se sigue la conclusión — y qué suposición oculta podría aún socavarla.",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Karl Popper argued that science advances through falsification — we can never prove a theory true, only prove it false. How does modus tollens make this possible, and what does it mean for scientific knowledge?",
                        hi: "कार्ल पॉपर ने तर्क दिया कि विज्ञान झूठा साबित करने के माध्यम से आगे बढ़ता है। मोडस टोलेंस इसे कैसे संभव बनाता है?",
                        es: "Karl Popper argumentó que la ciencia avanza mediante la falsificación. ¿Cómo hace posible esto el modus tollens?",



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
                    en: "Modus tollens: IF P→Q and NOT Q, THEN NOT P. Drug hypothesis (P) predicted lower CRP (Q). CRP didn't fall (NOT Q) → drug didn't work (NOT P). Hidden underminer: the CRP test itself might be flawed, or the drug might work via a mechanism not captured by CRP.",
                    hi: "मोडस टोलेंस: यदि P→Q और NOT Q, तो NOT P। दवा परिकल्पना (P) ने कम CRP (Q) की भविष्यवाणी की। CRP नहीं गिरा (NOT Q) → दवा ने काम नहीं किया (NOT P)। छुपा कमजोर: CRP परीक्षण दोषपूर्ण हो सकता है।",
                    es: "Modus tollens: SI P→Q y NO Q, ENTONCES NO P. La hipótesis del fármaco (P) predijo CRP más bajo (Q). La CRP no bajó (NO Q) → el fármaco no funcionó (NO P). Debilitador oculto: la prueba de CRP podría ser defectuosa.",



                },
                emoji: '🔬❌🧬',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Precise. The form is modus tollens (denying the consequent): from 'P→Q' and '¬Q', validly derive '¬P'. The conclusion is deductively certain — IF the premises are true.",
                            hi: "सटीक। रूप मोडस टोलेंस है। निष्कर्ष निगमनात्मक रूप से निश्चित है — यदि परिसर सत्य हैं।",
                            es: "Preciso. La forma es modus tollens. La conclusión es deductivamente cierta — SI las premisas son verdaderas.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The hidden underminer: the assumption that CRP is a COMPLETE and ACCURATE proxy for inflammation reduction. If that conditional is imperfect, the whole chain is imperfect.",
                            hi: "छुपा कमजोर: यह धारणा कि CRP सूजन में कमी के लिए एक पूर्ण और सटीक प्रॉक्सी है। वैज्ञानिक इसीलिए कई स्वतंत्र परिणाम उपायों का उपयोग करते हैं।",
                            es: "El debilitador oculto: la suposición de que la PCR es un proxy completo y preciso. Por eso los científicos usan múltiples medidas independientes.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Popper's insight: science RUNS on modus tollens. ONE failed prediction (¬Q observed) logically falsifies the hypothesis (¬P). Science is the systematic search for refutations.",
                            hi: "पॉपर की अंतर्दृष्टि: विज्ञान मोडस टोलेंस पर चलता है। एक विफल भविष्यवाणी परिकल्पना को खंडित करने के लिए पर्याप्त है। विज्ञान खंडन की व्यवस्थित खोज है।",
                            es: "La perspectiva de Popper: la ciencia funciona con modus tollens. Una predicción fallida es suficiente para falsificar la hipótesis. La ciencia es la búsqueda sistemática de refutaciones.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "The conclusion is probably right but not logically certain — maybe the drug works but CRP isn't the right thing to measure",
                    hi: "निष्कर्ष शायद सही है लेकिन तार्किक रूप से निश्चित नहीं — शायद दवा काम करती है लेकिन CRP सही चीज़ नहीं है।",
                    es: "La conclusión probablemente es correcta pero no es lógicamente cierta — quizás el fármaco funciona pero la PCR no es lo correcto a medir.",



                },
                emoji: '🤔💊',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "You've identified the most important nuance — but it applies at a different level. The LOGICAL conclusion is valid and certain. What you're questioning is whether the conditional premise itself is true — a scientific challenge, not a logical one.",
                            hi: "आपने सबसे महत्वपूर्ण सूक्ष्मता पहचानी। तार्किक निष्कर्ष वैध है। आप परिसर की सत्यता पर सवाल कर रहे हैं — वैज्ञानिक चुनौती, तार्किक नहीं।",
                            es: "Has identificado el matiz más importante — pero se aplica a un nivel diferente. La conclusión LÓGICA es válida. Lo que cuestionas es si la premisa condicional es verdadera — un desafío científico.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Critical distinction: logical validity (does the conclusion follow from the premises?) vs. soundness (are the premises actually true?). The modus tollens is VALID regardless of whether CRP is the right proxy.",
                            hi: "महत्वपूर्ण अंतर: तार्किक वैधता (निष्कर्ष परिसर से अनुसरण करता है?) बनाम ध्वनिता (परिसर वास्तव में सत्य हैं?)।",
                            es: "Distinción crítica: validez lógica vs. solidez. El modus tollens es VÁLIDO independientemente de si la PCR es el proxy correcto.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Separating VALIDITY (logical structure) from TRUTH (empirical accuracy of premises) is the skill. Both matter, but they are different questions.",
                            hi: "वैधता (तार्किक संरचना) को सत्य (परिसर की अनुभवजन्य सटीकता) से अलग करना कौशल है। दोनों महत्वपूर्ण हैं, लेकिन वे अलग प्रश्न हैं।",
                            es: "Separar VALIDEZ (estructura lógica) de VERDAD (precisión empírica de las premisas) es la habilidad.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q3 — Kant's Categorical Imperative as deductive moral test
    {
        id: 'ld-ded-1517-003',
        ageBand: '12-15',
        difficulty: 'expert',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_DEDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['moral-deduction', 'universalisability-test'],
                emotional: ['moral-reasoning', 'ethical-consistency'],
                logical: ['categorical-imperative', 'universal-law-formulation'],
                mathematical: [],
                scientific: [],
                linguistic: ['philosophical-argument'],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Kant's Categorical Imperative states: 'Act only according to a maxim you could will to become a universal law.' Priya is considering lying to get out of a commitment she doesn't want. She applies Kant's test: 'If EVERYONE lied whenever they wanted to avoid a commitment, what would happen to the institution of promising itself?'",
                hi: "कांट का श्रेणीगत आदेश: 'केवल उस सिद्धांत के अनुसार कार्य करें जिसे आप सार्वभौमिक कानून बनने के लिए चाहेंगे।' प्रिया झूठ बोलने पर विचार कर रही है। वह कांट का परीक्षण लागू करती है: 'अगर हर कोई प्रतिबद्धता से बचने के लिए झूठ बोले, तो वादे करने की संस्था का क्या होगा?'",
                es: "El Imperativo Categórico de Kant: 'Actúa solo según una máxima que puedas querer que se convierta en ley universal.' Priya está considerando mentir. Aplica la prueba de Kant: 'Si TODOS mintieran para evitar compromisos, ¿qué pasaría con la institución de hacer promesas?'",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "What does Kant's deductive test conclude about Priya's lie — and what is the logical structure that makes it a deductive, not merely a moral, argument?",
            hi: "प्रिया के झूठ के बारे में कांट का परीक्षण क्या निष्कर्ष निकालता है — और कौन सी तार्किक संरचना इसे निगमनात्मक तर्क बनाती है?",
            es: "¿Qué concluye la prueba de Kant sobre la mentira de Priya — y cuál es la estructura lógica que la convierte en argumento deductivo?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Kant's test rules out lying categorically. Can you construct a case where universalising an action produces a contradiction — but most people would consider the action morally acceptable?",
                        hi: "क्या आप एक ऐसा मामला बना सकते हैं जहाँ किसी कार्य को सार्वभौमिक बनाने से विरोधाभास उत्पन्न होता है — लेकिन अधिकांश लोग उस कार्य को नैतिक रूप से स्वीकार्य मानेंगे?",
                        es: "¿Puedes construir un caso en que universalizar una acción produzca contradicción — pero la mayoría consideraría la acción moralmente aceptable?",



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
                    en: "Lying is impermissible. Deductive structure: (1) Universal lying → promising becomes meaningless (no one believes promises) → the maxim self-destructs. (2) Any maxim that destroys itself when universalised is logically self-contradictory, therefore impermissible.",
                    hi: "झूठ बोलना अस्वीकार्य है। निगमनात्मक संरचना: (1) सार्वभौमिक झूठ → वादा करना अर्थहीन → सिद्धांत आत्म-विनाश। (2) कोई भी सिद्धांत जो सार्वभौमिक बनाने पर खुद को नष्ट करता है, तार्किक रूप से आत्म-विरोधाभासी है।",
                    es: "Mentir es impermisible. Estructura deductiva: (1) Mentira universal → prometer se vuelve sin sentido → la máxima se autodestruye. (2) Cualquier máxima que se destruye al universalizarse es lógicamente autocontradictoria.",



                },
                emoji: '🧭❌🔄',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "The deductive structure is key: IF everyone followed this maxim, THEN the precondition for the maxim to work disappears. The maxim contradicts itself logically when universalised.",
                            hi: "निगमनात्मक संरचना महत्वपूर्ण है। अगर हर कोई इस सिद्धांत का पालन करे, तो सिद्धांत के काम करने की पूर्व-शर्त गायब हो जाती है।",
                            es: "La estructura deductiva es clave: SI todos siguieran esta máxima, ENTONCES la condición previa desaparece. La máxima se contradice a sí misma.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Kant's genius: ethics becomes a logic problem. No consequences or feelings needed — just ask: does this maxim produce a logical contradiction when universalised? If yes, it's prohibited.",
                            hi: "कांट की प्रतिभा: नैतिकता एक तर्क समस्या बन जाती है। क्या सिद्धांत सार्वभौमिक बनाने पर तार्किक विरोधाभास उत्पन्न करता है? अगर हाँ, तो निषिद्ध।",
                            es: "El genio de Kant: la ética se convierte en un problema de lógica. ¿Produce esta máxima una contradicción lógica cuando se universaliza? Si es así, está prohibida.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Limit: the test only catches self-defeating universalisations. 'Never be generous' doesn't self-destruct but fails Kant's second formulation. Ethics needs multiple frameworks.",
                            hi: "सीमा: परीक्षण केवल आत्म-विफल सार्वभौमिकरण को पकड़ता है। 'कभी उदार न हो' आत्म-विनाश नहीं करता। नैतिकता को कई ढांचों की जरूरत है।",
                            es: "Límite: solo detecta universalizaciones que se autodestruyen. 'Nunca sé generoso' no se autodestruye. La ética necesita múltiples marcos.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "The test says lying is wrong because it harms trust in society — that's a consequentialist argument, which is what Kant was making",
                    hi: "परीक्षण कहता है कि झूठ बोलना गलत है क्योंकि यह समाज में विश्वास को नुकसान पहुंचाता है — यह एक परिणामवादी तर्क है।",
                    es: "La prueba dice que mentir está mal porque daña la confianza — ese es un argumento consecuencialista, que es lo que Kant estaba haciendo.",



                },
                emoji: '🔀',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Kant was EXPLICITLY anti-consequentialist. His test doesn't ask 'what bad things result?' It asks 'does the maxim LOGICALLY contradict itself when universalised?'",
                            hi: "कांट स्पष्ट रूप से परिणामवाद-विरोधी था। उसका परीक्षण 'क्या बुरी चीजें परिणामित होती हैं?' नहीं पूछता — बल्कि 'क्या सिद्धांत तार्किक रूप से खुद का खंडन करता है?'",
                            es: "Kant era EXPLÍCITAMENTE anticonsecuencialista. Su prueba no pregunta '¿qué cosas malas resultan?' sino '¿se contradice la máxima cuando se universaliza?'",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Consequentialism (Bentham, Mill): judge by outcomes. Deontology (Kant): judge by logical universalisability, regardless of outcomes.",
                            hi: "परिणामवाद: परिणामों द्वारा न्याय। देओन्टोलॉजी (कांट): तार्किक सार्वभौमिकता द्वारा न्याय, परिणामों की परवाह किए बिना।",
                            es: "Consecuencialismo: juzgar por resultados. Deontología (Kant): juzgar por universalizabilidad lógica, independientemente de los resultados.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Same conclusion (don't lie) — completely different reasoning. The difference becomes stark when the lie would produce very good consequences.",
                            hi: "एक ही निष्कर्ष — पूरी तरह से अलग तर्क। अंतर तब स्पष्ट होता है जब झूठ बहुत अच्छे परिणाम देता।",
                            es: "Misma conclusión — razonamiento completamente diferente. La diferencia se vuelve marcada cuando la mentira produciría muy buenas consecuencias.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
];

export const logicStrategicAdvanced = applyScenarioLocaleOverrides(
  baseLogicStrategicAdvanced,
  logicScenarios14to17AdvancedLocaleOverrides,
);

export default logicStrategicAdvanced;
