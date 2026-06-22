/**
 * Logic Detectives — LOGIC_PERSPECTIVE_SHIFT Questions
 *
 * Recognising the same situation can look different from another person's view.
 * NOT the same as EQ empathy — this is COGNITIVE, not emotional.
 * Min age: 8 | Max age: 17 | Working Memory Load: 4 | Developmental Tier: 2
 *
 * MODULE_BIBLE compliance:
 * - qualityRank via ScenarioChoice.outcome (never isCorrect) ✓
 * - LocalizedString { en, hi, es } for ALL user-facing text ✓
 * - reflectionGate.triggersAfter = 3 ✓
 * - Age-banded content ✓
 *
 * Source: LOGIC Pillar Full Detailed Specification v1.0 §9
 */
import type { ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicPerspectiveShiftQuestionsLocaleOverrides } from './perspectiveShiftQuestionsLocales';
const baseLogicPerspectiveShiftQuestions: ScenarioQuestion[] = [
    // ── Ages 8-10 — explicit information difference ───────────────────────────
    {
        id: 'ld-ps-810-001-broken-vase',
        ageBand: '8-12',
        difficulty: 'easy',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_PERSPECTIVE_SHIFT',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['perspective-taking', 'evidence-evaluation'],
                emotional: [],
                logical: ['reasoning-from-evidence'],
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
                en: "Alex thinks the vase broke by accident — she was in the kitchen and heard a crash. Sam thinks someone broke it on purpose — he saw his sister looking guilty near the shelf just before. They are both describing the same broken vase.",
                hi: "एलेक्स को लगता है फूलदान गलती से टूटा — वह रसोई में थी और उसने एक आवाज़ सुनी। सैम को लगता है किसी ने जानबूझकर तोड़ा — उसने अलमारी के पास अपनी बहन को अपराधबोध में देखा था। वे दोनों एक ही टूटे फूलदान के बारे में बात कर रहे हैं।",
                es: "Alex cree que el florero se rompió por accidente — ella estaba en la cocina y escuchó un golpe. Sam cree que alguien lo rompió a propósito — él vio a su hermana cerca del estante con cara de culpa justo antes. Los dos están describiendo el mismo florero roto.",



            },
            visualAssets: {
                background: 'bg/indoor/living-room',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/home/vase_broken'],
            },
        },
        challenge: {
            en: 'Can both Alex and Sam be making sense, even though they have different ideas about what happened?',
            hi: 'क्या एलेक्स और सैम दोनों समझदारी से सोच सकते हैं, भले ही उनके अलग-अलग विचार हों?',
            es: '¿Pueden tener sentido tanto Alex como Sam, aunque tengan ideas diferentes sobre lo que pasó?',



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: 'What information did each person have that the other did not?',
                        hi: 'प्रत्येक व्यक्ति के पास कौन सी जानकारी थी जो दूसरे के पास नहीं थी?',
                        es: '¿Qué información tenía cada persona que el otro no tenía?',



                    },
                    required: true,
                    minLength: 10,
                },
                {
                    text: {
                        en: 'What additional information would help you figure out who is right?',
                        hi: 'कौन सी अतिरिक्त जानकारी यह पता लगाने में मदद करेगी कि कौन सही है?',
                        es: '¿Qué información adicional te ayudaría a descubrir quién tiene razón?',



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
                    en: 'Yes — they each saw different things, so they reached different but valid conclusions',
                    hi: 'हाँ — उन्होंने अलग-अलग चीजें देखीं, इसलिए वे अलग-अलग लेकिन सही निष्कर्ष पर पहुँचे',
                    es: 'Sí — cada uno vio cosas diferentes, por eso llegaron a conclusiones distintas pero válidas',



                },
                emoji: '🔍🔍',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'Exactly right. Their different conclusions came from different evidence — not because one is lying.',
                            hi: 'बिल्कुल सही। उनके अलग-अलग निष्कर्ष अलग-अलग सबूत से आए — इसलिए नहीं कि कोई झूठ बोल रहा है।',
                            es: 'Exactamente correcto. Sus conclusiones diferentes vinieron de evidencias diferentes — no porque uno esté mintiendo.',



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: 'This is perspective shift: the same event looks different depending on what information you have.',
                            hi: 'यह परिप्रेक्ष्य बदलाव है: एक ही घटना अलग-अलग दिखती है जिसके पास जो जानकारी है उसके आधार पर।',
                            es: 'Esto es cambio de perspectiva: el mismo evento se ve diferente según la información que tengas.',



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: 'A good detective always asks: "What information am I missing that might change my view?"',
                            hi: 'एक अच्छा जासूस हमेशा पूछता है: "मेरे पास कौन सी जानकारी नहीं है जो मेरा नजरिया बदल सकती है?"',
                            es: 'Un buen detective siempre pregunta: "¿Qué información me falta que podría cambiar mi punto de vista?"',



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "No — one of them must be wrong because they have different ideas",
                    hi: 'नहीं — उनमें से एक गलत होना चाहिए क्योंकि उनके अलग विचार हैं',
                    es: 'No — uno de ellos debe estar equivocado porque tienen ideas diferentes',



                },
                emoji: '❌',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'Not quite. Two people can reach different conclusions without either being wrong — if they have different information.',
                            hi: 'पूरी तरह नहीं। दो लोग अलग-अलग निष्कर्ष पर पहुँच सकते हैं बिना एक के गलत हुए — अगर उनके पास अलग-अलग जानकारी है।',
                            es: 'No del todo. Dos personas pueden llegar a conclusiones diferentes sin que ninguna esté equivocada — si tienen información diferente.',



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Think about what Alex knew (a crash sound) versus what Sam knew (a guilty look). Neither person is lying.",
                            hi: 'सोचो एलेक्स क्या जानती थी (एक आवाज़) बनाम सैम क्या जानता था (अपराधबोध की नजर)। कोई भी झूठ नहीं बोल रहा।',
                            es: 'Piensa en lo que sabía Alex (un sonido de golpe) versus lo que sabía Sam (una mirada de culpa). Ninguno está mintiendo.',



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: 'Different information → different conclusions. That is perspective shift.',
                            hi: 'अलग-अलग जानकारी → अलग-अलग निष्कर्ष। यही परिप्रेक्ष्य बदलाव है।',
                            es: 'Información diferente → conclusiones diferentes. Eso es el cambio de perspectiva.',



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "Only Alex is making sense — she heard the crash herself",
                    hi: 'केवल एलेक्स समझदारी से सोच रही है — उसने खुद आवाज़ सुनी',
                    es: 'Solo Alex tiene sentido — ella escuchó el golpe ella misma',



                },
                emoji: '👂',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Hearing a crash doesn't tell you whether it was an accident. Sam has extra information you don't have yet.",
                            hi: 'एक आवाज़ सुनना यह नहीं बताता कि यह दुर्घटना थी। सैम के पास अतिरिक्त जानकारी है जो अभी तुम्हारे पास नहीं है।',
                            es: 'Escuchar un golpe no te dice si fue un accidente. Sam tiene información adicional que tú aún no tienes.',



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Sam saw something that Alex didn't see. His conclusion makes sense given his evidence.",
                            hi: 'सैम ने कुछ देखा जो एलेक्स ने नहीं देखा। उसका निष्कर्ष उसके सबूत के आधार पर समझदारी वाला है।',
                            es: 'Sam vio algo que Alex no vio. Su conclusión tiene sentido dado su evidencia.',



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "A good detective considers ALL available evidence — not just their own.",
                            hi: 'एक अच्छा जासूस सभी उपलब्ध सबूतों पर विचार करता है — केवल अपना नहीं।',
                            es: 'Un buen detective considera TODA la evidencia disponible — no solo la propia.',



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
        ],
    },
    // ── Ages 11-13 — implicit information difference, child must infer ─────────
    {
        id: 'ld-ps-1113-001-school-uniforms',
        ageBand: '8-12',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_PERSPECTIVE_SHIFT',
        domain: {
            primary: 'critical-thinking',
            secondary: ['creativity'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['perspective-taking', 'argument-evaluation'],
                emotional: [],
                logical: ['reasoning-from-evidence', 'information-asymmetry'],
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
                en: "A school has just introduced mandatory uniforms. A parent, a teacher, and a student all have very different opinions about whether it is a good idea.",
                hi: "एक स्कूल ने अभी अनिवार्य वर्दी शुरू की है। एक अभिभावक, एक शिक्षक और एक छात्र के इस बारे में बहुत अलग-अलग विचार हैं कि यह अच्छा है या नहीं।",
                es: "Una escuela acaba de introducir uniformes obligatorios. Un padre, un maestro y un estudiante tienen opiniones muy diferentes sobre si es una buena idea.",



            },
            visualAssets: {
                background: 'bg/indoor/school/corridor',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/uniform'],
            },
        },
        challenge: {
            en: "What information does EACH person have that the others might not? Choose the answer that best explains all three perspectives.",
            hi: "प्रत्येक व्यक्ति के पास कौन सी जानकारी है जो दूसरों के पास नहीं हो सकती? वह उत्तर चुनो जो तीनों दृष्टिकोणों को सबसे अच्छे से समझाता हो।",
            es: "¿Qué información tiene CADA persona que los demás podrían no tener? Elige la respuesta que mejor explique las tres perspectivas.",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What information does each person have that shapes their view?",
                        hi: "प्रत्येक व्यक्ति के पास कौन सी जानकारी है जो उनके दृष्टिकोण को आकार देती है?",
                        es: "¿Qué información tiene cada persona que da forma a su punto de vista?",



                    },
                    required: true,
                    minLength: 20,
                },
                {
                    text: {
                        en: "If you could give each person one piece of information that would change their view, what would it be?",
                        hi: "अगर तुम प्रत्येक व्यक्ति को एक जानकारी दे सको जो उनका नजरिया बदल दे, तो वह क्या होगी?",
                        es: "Si pudieras darle a cada persona una pieza de información que cambiara su punto de vista, ¿cuál sería?",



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
                    en: "Parent: worries about cost and fairness. Teacher: sees less bullying about clothes. Student: loses personal expression.",
                    hi: "अभिभावक: लागत और निष्पक्षता की चिंता। शिक्षक: कपड़ों के बारे में कम बदमाशी देखते हैं। छात्र: व्यक्तिगत अभिव्यक्ति खो देता है।",
                    es: "Padre: preocupado por el costo y la equidad. Maestro: ve menos acoso por ropa. Estudiante: pierde expresión personal.",



                },
                emoji: '💰📚👕',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: 'Sharp thinking! Each person has different stakes — financial, professional, and personal identity.',
                            hi: 'तेज़ सोच! प्रत्येक व्यक्ति की अलग-अलग हिस्सेदारी है — वित्तीय, पेशेवर और व्यक्तिगत पहचान।',
                            es: '¡Pensamiento agudo! Cada persona tiene diferentes intereses — financieros, profesionales e identidad personal.',



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Their different information explains their different opinions — no one is simply 'right' or 'wrong'.",
                            hi: 'उनकी अलग-अलग जानकारी उनके अलग-अलग विचारों को समझाती है — कोई भी बस "सही" या "गलत" नहीं है।',
                            es: "Su información diferente explica sus opiniones diferentes — nadie está simplemente 'bien' o 'mal'.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: 'Perspective shift is a superpower — you can understand people you disagree with.',
                            hi: 'परिप्रेक्ष्य बदलाव एक महाशक्ति है — तुम उन लोगों को समझ सकते हो जिनसे तुम असहमत हो।',
                            es: 'El cambio de perspectiva es un superpoder — puedes entender a personas con las que no estás de acuerdo.',



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "The parent and student are wrong — the teacher is the expert on what is best for school",
                    hi: "अभिभावक और छात्र गलत हैं — शिक्षक स्कूल के लिए सबसे अच्छे के विशेषज्ञ हैं",
                    es: "El padre y el estudiante están equivocados — el maestro es el experto en lo que es mejor para la escuela",



                },
                emoji: '🍎',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Expertise in teaching is real — but it doesn't mean the teacher's perspective covers everything that matters.",
                            hi: 'शिक्षण में विशेषज्ञता वास्तविक है — लेकिन इसका मतलब यह नहीं कि शिक्षक का नजरिया हर महत्वपूर्ण बात को कवर करता है।',
                            es: "La experiencia en enseñanza es real — pero no significa que la perspectiva del maestro cubre todo lo que importa.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The parent knows about family budget constraints. The student knows what identity means to them. These are real data points.",
                            hi: 'अभिभावक परिवार के बजट की बाधाओं को जानता है। छात्र जानता है कि पहचान उनके लिए क्या मायने रखती है। ये वास्तविक डेटा बिंदु हैं।',
                            es: "El padre sabe sobre las limitaciones del presupuesto familiar. El estudiante sabe lo que significa la identidad para ellos. Estos son datos reales.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "A complete decision would consider all three perspectives — not just one.",
                            hi: 'एक पूर्ण निर्णय तीनों दृष्टिकोणों पर विचार करेगा — केवल एक नहीं।',
                            es: "Una decisión completa consideraría las tres perspectivas — no solo una.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-ps-810-002",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_PERSPECTIVE_SHIFT",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["perspective-taking"],
                emotional: [],
                logical: ["evidence-evaluation"],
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
            text: { en: "A child is working on different view practice. The rule is clear and one clue is true.", hi: "एक बच्चा different view practice पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en different view practice. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/living-room",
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
                    text: { en: "How does different view help you choose the answer?", hi: "different view तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda different view a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this different view question.", hi: "पहले, इस different view प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de different view." },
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
                        text: { en: "That gives the most reasonable answer for different view practice.", hi: "यही different view practice के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para different view practice." },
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
                        text: { en: "That gives the most reasonable answer for different view practice.", hi: "यही different view practice के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para different view practice." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ps-810-003",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_PERSPECTIVE_SHIFT",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["perspective-taking"],
                emotional: [],
                logical: ["evidence-evaluation"],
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
            text: { en: "A child is working on different view practice. The rule is clear and one clue is true.", hi: "एक बच्चा different view practice पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en different view practice. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/living-room",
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
                    text: { en: "How does different view help you choose the answer?", hi: "different view तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda different view a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this different view question.", hi: "पहले, इस different view प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de different view." },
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
                        text: { en: "That gives the most reasonable answer for different view practice.", hi: "यही different view practice के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para different view practice." },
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
                        text: { en: "That gives the most reasonable answer for different view practice.", hi: "यही different view practice के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para different view practice." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ps-810-004",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_PERSPECTIVE_SHIFT",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["perspective-taking"],
                emotional: [],
                logical: ["evidence-evaluation"],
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
            text: { en: "A child is working on different view practice. The rule is clear and one clue is true.", hi: "एक बच्चा different view practice पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en different view practice. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/living-room",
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
                    text: { en: "How does different view help you choose the answer?", hi: "different view तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda different view a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this different view question.", hi: "पहले, इस different view प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de different view." },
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
                        text: { en: "That gives the most reasonable answer for different view practice.", hi: "यही different view practice के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para different view practice." },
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
                        text: { en: "That gives the most reasonable answer for different view practice.", hi: "यही different view practice के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para different view practice." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ps-810-005",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_PERSPECTIVE_SHIFT",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["perspective-taking"],
                emotional: [],
                logical: ["evidence-evaluation"],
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
            text: { en: "A child is working on different view practice. The rule is clear and one clue is true.", hi: "एक बच्चा different view practice पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en different view practice. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/living-room",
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
                    text: { en: "How does different view help you choose the answer?", hi: "different view तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda different view a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this different view question.", hi: "पहले, इस different view प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de different view." },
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
                        text: { en: "That gives the most reasonable answer for different view practice.", hi: "यही different view practice के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para different view practice." },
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
                        text: { en: "That gives the most reasonable answer for different view practice.", hi: "यही different view practice के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para different view practice." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];

export const logicPerspectiveShiftQuestions = applyScenarioLocaleOverrides(
  baseLogicPerspectiveShiftQuestions,
  logicPerspectiveShiftQuestionsLocaleOverrides,
);

export default logicPerspectiveShiftQuestions;
