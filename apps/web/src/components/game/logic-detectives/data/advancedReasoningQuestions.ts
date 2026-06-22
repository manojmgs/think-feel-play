/**
 * Logic Detectives — LOGIC_DEDUCTIVE, LOGIC_CRITICAL, LOGIC_STRATEGIC Questions
 *
 * Three sub-skills authored in a single file (ages 11+).
 * All use ScenarioQuestion format (ageBand: '8-12' for 11-13, '12-15' for 14-17).
 *
 * Coverage target per sub-skill:
 *   LOGIC_DEDUCTIVE:  5 × 2 bands = 10 questions (current: 2/5 per band skeleton)
 *   LOGIC_CRITICAL:   5 × 2 bands = 10 questions (current: 2/5 per band skeleton)
 *   LOGIC_STRATEGIC:  5 × 2 bands = 10 questions (current: 2/5 per band skeleton)
 *
 * MODULE_BIBLE compliance: outcome ✓ | LocalizedString ✓ | No "Wrong" ✓
 */
import type { ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicAdvancedReasoningQuestionsLocaleOverrides } from './advancedReasoningQuestionsLocales';
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_DEDUCTIVE — reasoning from general rules to specific conclusions
// ─────────────────────────────────────────────────────────────────────────────
const baseLogicDeductiveQuestions: ScenarioQuestion[] = [
    // Q1/5 — LOGIC_DEDUCTIVE 11-13
    {
        id: 'ld-ded-812-001',
        ageBand: '8-12',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_DEDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['deductive-reasoning', 'rule-application'],
                emotional: [],
                logical: ['general-to-specific', 'necessary-conclusion'],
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
                en: "A library has three rules: (1) Books in the red section are always non-fiction. (2) Maya's book is in the red section. (3) The book about Egyptian history is in the red section. Without looking at the books, what can we conclude?",
                hi: "एक पुस्तकालय में तीन नियम हैं: (1) लाल खंड में किताबें हमेशा गैर-काल्पनिक होती हैं। (2) माया की किताब लाल खंड में है। (3) मिस्र के इतिहास की किताब लाल खंड में है। किताबें देखे बिना, हम क्या निष्कर्ष निकाल सकते हैं?",
                es: "Una biblioteca tiene tres reglas: (1) Los libros en la sección roja siempre son de no ficción. (2) El libro de Maya está en la sección roja. (3) El libro sobre historia egipcia está en la sección roja. Sin mirar los libros, ¿qué podemos concluir?",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "What can we CERTAINLY conclude from these rules alone, without additional information?",
            hi: "अतिरिक्त जानकारी के बिना, केवल इन नियमों से हम निश्चित रूप से क्या निष्कर्ष निकाल सकते हैं?",
            es: "¿Qué podemos concluir CIERTAMENTE solo de estas reglas, sin información adicional?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What makes deductive conclusions 'certain' while inductive conclusions are only 'probable'?",
                        hi: "आगमनात्मक निष्कर्षों के केवल 'संभावित' होने के दौरान निगमनात्मक निष्कर्षों को 'निश्चित' क्या बनाता है?",
                        es: "¿Qué hace que las conclusiones deductivas sean 'ciertas' mientras que las inductivas son solo 'probables'?",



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
                    en: "Maya's book is non-fiction AND the Egyptian history book is non-fiction — both follow necessarily from Rule 1",
                    hi: "माया की किताब गैर-काल्पनिक है और मिस्र के इतिहास की किताब गैर-काल्पनिक है — दोनों नियम 1 से अनिवार्य रूप से अनुसरण करती हैं",
                    es: "El libro de Maya es de no ficción Y el libro de historia egipcia es de no ficción — ambos se siguen necesariamente de la Regla 1",



                },
                emoji: '📚✅✅',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Perfect deduction! Rule 1 applies to ALL red books. Books 2 and 3 are both in the red section. Therefore, they are both non-fiction. Certain, not guesswork.",
                            hi: "सही निगमन! नियम 1 सभी लाल किताबों पर लागू होता है। किताबें 2 और 3 दोनों लाल खंड में हैं। इसलिए, वे दोनों गैर-काल्पनिक हैं। निश्चित, अनुमान नहीं।",
                            es: "¡Deducción perfecta! La Regla 1 se aplica a TODOS los libros rojos. Los libros 2 y 3 están ambos en la sección roja. Por lo tanto, ambos son de no ficción. Cierto, no conjetura.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Deductive reasoning: from a general rule + specific fact → necessary conclusion. The rule guarantees the conclusion — no exceptions possible.",
                            hi: "निगमनात्मक तर्क: एक सामान्य नियम + विशिष्ट तथ्य → अनिवार्य निष्कर्ष। नियम निष्कर्ष की गारंटी देता है — कोई अपवाद संभव नहीं।",
                            es: "Razonamiento deductivo: de una regla general + hecho específico → conclusión necesaria. La regla garantiza la conclusión — no son posibles excepciones.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "This is the power of deduction: IF the rule is true AND the specific facts are true, the conclusion MUST follow. No uncertainty!",
                            hi: "यह निगमन की शक्ति है: अगर नियम सच है और विशिष्ट तथ्य सच हैं, तो निष्कर्ष अवश्य अनुसरण करे। कोई अनिश्चितता नहीं!",
                            es: "Este es el poder de la deducción: SI la regla es verdadera Y los hechos específicos son verdaderos, la conclusión DEBE seguirse. ¡Sin incertidumbre!",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Maya's book is probably non-fiction, but we need to check to be sure",
                    hi: "माया की किताब शायद गैर-काल्पनिक है, लेकिन हमें सुनिश्चित करने के लिए जाँच करनी होगी",
                    es: "El libro de Maya es probablemente de no ficción, pero necesitamos verificar para estar seguros",



                },
                emoji: '🤔',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This is thinking inductively, not deductively! The rule states ALL red-section books are non-fiction — no checking needed.",
                            hi: "यह आगमनात्मक रूप से सोचना है, निगमनात्मक नहीं! नियम कहता है सभी लाल खंड की किताबें गैर-काल्पनिक हैं — कोई जाँच आवश्यक नहीं।",
                            es: "¡Esto es pensar inductivamente, no deductivamente! La regla establece que TODOS los libros de la sección roja son de no ficción — no es necesario verificar.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Deduction derives certainty from rules. Rule 1 is universal ('always'). Maya's book is in scope. Conclusion is CERTAIN, not probable.",
                            hi: "निगमन नियमों से निश्चितता प्राप्त करता है। नियम 1 सार्वभौमिक है ('हमेशा')। माया की किताब दायरे में है। निष्कर्ष निश्चित है, संभावित नहीं।",
                            es: "La deducción deriva certeza de las reglas. La Regla 1 es universal ('siempre'). El libro de Maya está en el ámbito. La conclusión es CIERTA, no probable.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Induction: 'probably' from evidence. Deduction: 'certainly' from rules. If the rule says ALL, then specific cases MUST follow.",
                            hi: "आगमन: सबूत से 'शायद'। निगमन: नियमों से 'निश्चित रूप से'। अगर नियम कहता है सभी, तो विशिष्ट मामले अवश्य अनुसरण करने चाहिए।",
                            es: "Inducción: 'probablemente' de la evidencia. Deducción: 'ciertamente' de las reglas. Si la regla dice TODOS, los casos específicos DEBEN seguirse.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-ded-812-002",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_DEDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["deductive-reasoning"],
                emotional: [],
                logical: ["rule-application"],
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
            text: { en: "A child is working on detective reasoning from clues. The rule is clear and one clue is true.", hi: "एक बच्चा detective reasoning from clues पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en detective reasoning from clues. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does rule clue help you choose the answer?", hi: "rule clue तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda rule clue a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this rule clue question.", hi: "पहले, इस rule clue प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de rule clue." },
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
                        text: { en: "That gives the most reasonable answer for detective reasoning from clues.", hi: "यही detective reasoning from clues के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para detective reasoning from clues." },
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
                        text: { en: "That gives the most reasonable answer for detective reasoning from clues.", hi: "यही detective reasoning from clues के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para detective reasoning from clues." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ded-812-003",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_DEDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["deductive-reasoning"],
                emotional: [],
                logical: ["rule-application"],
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
            text: { en: "A child is working on scientific prediction from known law. The rule is clear and one clue is true.", hi: "एक बच्चा scientific prediction from known law पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en scientific prediction from known law. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does rule clue help you choose the answer?", hi: "rule clue तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda rule clue a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this rule clue question.", hi: "पहले, इस rule clue प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de rule clue." },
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
                        text: { en: "That gives the most reasonable answer for scientific prediction from known law.", hi: "यही scientific prediction from known law के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para scientific prediction from known law." },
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
                        text: { en: "That gives the most reasonable answer for scientific prediction from known law.", hi: "यही scientific prediction from known law के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para scientific prediction from known law." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ded-812-004",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_DEDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["deductive-reasoning"],
                emotional: [],
                logical: ["rule-application"],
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
            text: { en: "A child is working on deduction from two if-then rules. The rule is clear and one clue is true.", hi: "एक बच्चा deduction from two if-then rules पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en deduction from two if-then rules. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does rule clue help you choose the answer?", hi: "rule clue तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda rule clue a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this rule clue question.", hi: "पहले, इस rule clue प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de rule clue." },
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
                        text: { en: "That gives the most reasonable answer for deduction from two if-then rules.", hi: "यही deduction from two if-then rules के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para deduction from two if-then rules." },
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
                        text: { en: "That gives the most reasonable answer for deduction from two if-then rules.", hi: "यही deduction from two if-then rules के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para deduction from two if-then rules." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ded-812-005",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_DEDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["deductive-reasoning"],
                emotional: [],
                logical: ["rule-application"],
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
            text: { en: "A child is working on eliminating possibilities — logic grid puzzle. The rule is clear and one clue is true.", hi: "एक बच्चा eliminating possibilities — logic grid puzzle पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en eliminating possibilities — logic grid puzzle. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does rule clue help you choose the answer?", hi: "rule clue तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda rule clue a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this rule clue question.", hi: "पहले, इस rule clue प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de rule clue." },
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
                        text: { en: "That gives the most reasonable answer for eliminating possibilities — logic grid puzzle.", hi: "यही eliminating possibilities — logic grid puzzle के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para eliminating possibilities — logic grid puzzle." },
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
                        text: { en: "That gives the most reasonable answer for eliminating possibilities — logic grid puzzle.", hi: "यही eliminating possibilities — logic grid puzzle के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para eliminating possibilities — logic grid puzzle." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // Q1/5 — LOGIC_DEDUCTIVE 14-17
    {
        id: 'ld-ded-1215-001',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_DEDUCTIVE',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['deductive-chain', 'modus-tollens'],
                emotional: [],
                logical: ['deductive-argument', 'proof-by-contradiction'],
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
                en: "Known facts: (1) All phones in the tech lab are checked in at the front desk. (2) Priya's phone was NOT checked in at the front desk. (3) Omar's phone was checked in at the front desk. Using only deduction, what can we conclude?",
                hi: "ज्ञात तथ्य: (1) टेक लैब में सभी फोन फ्रंट डेस्क पर चेक इन किए जाते हैं। (2) प्रिया का फोन फ्रंट डेस्क पर चेक इन नहीं था। (3) उमर का फोन फ्रंट डेस्क पर चेक इन था। केवल निगमन का उपयोग करते हुए, हम क्या निष्कर्ष निकाल सकते हैं?",
                es: "Hechos conocidos: (1) Todos los teléfonos en el laboratorio de tecnología están registrados en la recepción. (2) El teléfono de Priya NO estaba registrado en la recepción. (3) El teléfono de Omar estaba registrado en la recepción. Usando solo la deducción, ¿qué podemos concluir?",



            },
            visualAssets: {
                background: 'bg/indoor/school/corridor',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "What can we CERTAINLY conclude about Priya and Omar? What logical rule applies?",
            hi: "हम प्रिया और उमर के बारे में निश्चित रूप से क्या निष्कर्ष निकाल सकते हैं? कौन सा तार्किक नियम लागू होता है?",
            es: "¿Qué podemos concluir CIERTAMENTE sobre Priya y Omar? ¿Qué regla lógica aplica?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Omar's phone being checked in means he COULD be in the lab. But does it PROVE he is? Explain the difference between sufficient and necessary conditions here.",
                        hi: "उमर का फोन चेक इन होने का मतलब है वह लैब में हो सकता है। लेकिन क्या यह साबित करता है कि वह है? यहाँ पर्याप्त और आवश्यक शर्तों के बीच अंतर समझाओ।",
                        es: "Que el teléfono de Omar esté registrado significa que PODRÍA estar en el laboratorio. Pero ¿PRUEBA que está? Explica la diferencia entre condiciones suficientes y necesarias aquí.",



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
                    en: "Priya's phone is NOT in the tech lab (modus tollens). Omar's phone MIGHT be in the lab — but it is not guaranteed",
                    hi: "प्रिया का फोन टेक लैब में नहीं है (मोडस टोलेंस)। उमर का फोन लैब में हो सकता है — लेकिन यह गारंटीड नहीं है",
                    es: "El teléfono de Priya NO está en el laboratorio de tecnología (modus tollens). El teléfono de Omar PODRÍA estar en el laboratorio — pero no está garantizado",



                },
                emoji: '📱❌✅?',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Sharp! For Priya: rule says IF in lab → checked in. Priya NOT checked in → THEREFORE NOT in lab. This is MODUS TOLLENS (¬Q → ¬P).",
                            hi: "तेज़! प्रिया के लिए: नियम कहता है अगर लैब में → चेक इन। प्रिया चेक इन नहीं → इसलिए लैब में नहीं। यह MODUS TOLLENS है (¬Q → ¬P)।",
                            es: "¡Agudo! Para Priya: la regla dice SI en laboratorio → registrado. Priya NO registrada → POR LO TANTO NO en laboratorio. Esto es MODUS TOLLENS (¬Q → ¬P).",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "For Omar: he IS checked in, which is a necessary condition for being in the lab. But we don't know if he's actually there — maybe he checked in and left.",
                            hi: "उमर के लिए: वह चेक इन है, जो लैब में होने की एक आवश्यक शर्त है। लेकिन हम नहीं जानते कि वह वास्तव में वहाँ है — शायद उसने चेक इन किया और चला गया।",
                            es: "Para Omar: está registrado, que es una condición necesaria para estar en el laboratorio. Pero no sabemos si realmente está allí — quizás se registró y se fue.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Deduction is powerful but has limits: we can only conclude what the rules and facts logically guarantee — nothing more.",
                            hi: "निगमन शक्तिशाली है लेकिन इसकी सीमाएं हैं: हम केवल वही निष्कर्ष निकाल सकते हैं जो नियम और तथ्य तार्किक रूप से गारंटी देते हैं — इससे अधिक कुछ नहीं।",
                            es: "La deducción es poderosa pero tiene límites: solo podemos concluir lo que las reglas y hechos garantizan lógicamente — nada más.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Both Priya and Omar are in the tech lab — Omar is checked in and Priya could have used a different entry",
                    hi: "प्रिया और उमर दोनों टेक लैब में हैं — उमर चेक इन है और प्रिया ने अलग प्रवेश इस्तेमाल किया हो सकता है",
                    es: "Tanto Priya como Omar están en el laboratorio — Omar está registrado y Priya pudo haber usado una entrada diferente",



                },
                emoji: '📱✅✅',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "We cannot speculate beyond the rules. The rule says ALL phones in the lab are checked in. Priya's is not → logically, her phone is not in the lab.",
                            hi: "हम नियमों से परे अनुमान नहीं लगा सकते। नियम कहता है लैब में सभी फोन चेक इन हैं। प्रिया का नहीं है → तार्किक रूप से, उसका फोन लैब में नहीं है।",
                            es: "No podemos especular más allá de las reglas. La regla dice que TODOS los teléfonos en el laboratorio están registrados. El de Priya no lo está → lógicamente, su teléfono no está en el laboratorio.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Adding 'different entry' is an assumption not in the premises. Deduction cannot use information outside what is given.",
                            hi: "'अलग प्रवेश' जोड़ना परिसर में नहीं दी गई धारणा है। निगमन दिए गए के बाहर की जानकारी का उपयोग नहीं कर सकता।",
                            es: "Añadir 'entrada diferente' es una suposición que no está en las premisas. La deducción no puede usar información fuera de lo dado.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Deductive discipline: only conclude what necessarily follows from stated facts and rules. Do not add unstated assumptions.",
                            hi: "निगमनात्मक अनुशासन: केवल वही निष्कर्ष निकालो जो बताए गए तथ्यों और नियमों से अनिवार्य रूप से अनुसरण करता है। अस्थापित धारणाएं मत जोड़ो।",
                            es: "Disciplina deductiva: solo concluye lo que se sigue necesariamente de hechos y reglas establecidos. No añadas suposiciones no declaradas.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-ded-1215-002",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_DEDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["deductive-reasoning"],
                emotional: [],
                logical: ["rule-application"],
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
            text: { en: "A child is working on proof by contradiction. The rule is clear and one clue is true.", hi: "एक बच्चा proof by contradiction पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en proof by contradiction. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does rule clue help you choose the answer?", hi: "rule clue तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda rule clue a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this rule clue question.", hi: "पहले, इस rule clue प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de rule clue." },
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
                        text: { en: "That gives the most reasonable answer for proof by contradiction.", hi: "यही proof by contradiction के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para proof by contradiction." },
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
                        text: { en: "That gives the most reasonable answer for proof by contradiction.", hi: "यही proof by contradiction के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para proof by contradiction." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ded-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_DEDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["deductive-reasoning"],
                emotional: [],
                logical: ["rule-application"],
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
            text: { en: "A child is working on deduction chain with 4 steps. The rule is clear and one clue is true.", hi: "एक बच्चा deduction chain with 4 steps पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en deduction chain with 4 steps. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does rule clue help you choose the answer?", hi: "rule clue तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda rule clue a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this rule clue question.", hi: "पहले, इस rule clue प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de rule clue." },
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
                        text: { en: "That gives the most reasonable answer for deduction chain with 4 steps.", hi: "यही deduction chain with 4 steps के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para deduction chain with 4 steps." },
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
                        text: { en: "That gives the most reasonable answer for deduction chain with 4 steps.", hi: "यही deduction chain with 4 steps के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para deduction chain with 4 steps." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ded-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_DEDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["deductive-reasoning"],
                emotional: [],
                logical: ["rule-application"],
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
            text: { en: "A child is working on eliminating suspects via deduction. The rule is clear and one clue is true.", hi: "एक बच्चा eliminating suspects via deduction पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en eliminating suspects via deduction. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does rule clue help you choose the answer?", hi: "rule clue तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda rule clue a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this rule clue question.", hi: "पहले, इस rule clue प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de rule clue." },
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
                        text: { en: "That gives the most reasonable answer for eliminating suspects via deduction.", hi: "यही eliminating suspects via deduction के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para eliminating suspects via deduction." },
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
                        text: { en: "That gives the most reasonable answer for eliminating suspects via deduction.", hi: "यही eliminating suspects via deduction के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para eliminating suspects via deduction." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-ded-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_DEDUCTIVE",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["deductive-reasoning"],
                emotional: [],
                logical: ["rule-application"],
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
            text: { en: "A child is working on deductive proof in mathematics. The rule is clear and one clue is true.", hi: "एक बच्चा deductive proof in mathematics पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en deductive proof in mathematics. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does rule clue help you choose the answer?", hi: "rule clue तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda rule clue a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this rule clue question.", hi: "पहले, इस rule clue प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de rule clue." },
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
                        text: { en: "That gives the most reasonable answer for deductive proof in mathematics.", hi: "यही deductive proof in mathematics के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para deductive proof in mathematics." },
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
                        text: { en: "That gives the most reasonable answer for deductive proof in mathematics.", hi: "यही deductive proof in mathematics के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para deductive proof in mathematics." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_CRITICAL — evaluating argument quality, bias, fallacies
// ─────────────────────────────────────────────────────────────────────────────
export const logicCriticalThinkingQuestions: ScenarioQuestion[] = [
    // Q1/5 — LOGIC_CRITICAL 11-13
    {
        id: 'ld-crit-812-001',
        ageBand: '8-12',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_CRITICAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['argument-evaluation', 'fallacy-detection'],
                emotional: [],
                logical: ['ad-hominem', 'straw-man', 'false-dichotomy'],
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
                en: "In a school debate about homework, Neha argues: 'We should have less homework because it causes stress.' Vikram responds: 'You only say that because you never do your homework anyway!'",

                hi: "होमवर्क के बारे में एक स्कूल बहस में, नेहा तर्क देती है: 'हमें कम होमवर्क होना चाहिए क्योंकि यह तनाव का कारण बनता है।' विक्रम जवाब देता है: 'तुम केवल इसलिए कहती हो क्योंकि तुम वैसे भी होमवर्क कभी नहीं करती!'",
                es: "En un debate escolar sobre los deberes, Neha argumenta: 'Deberíamos tener menos deberes porque causan estrés.' Vikram responde: '¡Solo lo dices porque tú nunca haces los deberes de todos modos!'",


            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking', secondary: 'char/humans/emotions/child_frustrated' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "What type of logical fallacy did Vikram use? How does it weaken his argument?",
            hi: "विक्रम ने किस प्रकार की तार्किक भ्रांति का उपयोग किया? यह उसके तर्क को कैसे कमजोर करता है?",
            es: "¿Qué tipo de falacia lógica usó Vikram? ¿Cómo debilita su argumento?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Why does attacking the person making an argument (instead of the argument itself) fail to disprove the argument?",
                        hi: "तर्क के बजाय तर्क देने वाले व्यक्ति पर हमला करना तर्क को क्यों गलत साबित करने में विफल रहता है?",
                        es: "¿Por qué atacar a la persona que hace un argumento (en lugar del argumento en sí) no logra refutar el argumento?",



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
                    en: "Ad hominem fallacy — Vikram attacked Neha's character instead of addressing her argument about homework and stress",
                    hi: "Ad hominem भ्रांति — विक्रम ने होमवर्क और तनाव के बारे में नेहा के तर्क को संबोधित करने के बजाय उसके चरित्र पर हमला किया",
                    es: "Falacia ad hominem — Vikram atacó el carácter de Neha en lugar de abordar su argumento sobre los deberes y el estrés",



                },
                emoji: '👤⚔️',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Correct! Ad hominem = 'against the person'. Whether Neha does homework or not is IRRELEVANT to whether homework causes stress for others.",
                            hi: "सही! Ad hominem = 'व्यक्ति के विरुद्ध।' नेहा होमवर्क करती है या नहीं यह इस बात से अप्रासंगिक है कि होमवर्क दूसरों के लिए तनाव का कारण बनता है या नहीं।",
                            es: "¡Correcto! Ad hominem = 'contra la persona'. Si Neha hace deberes o no es IRRELEVANTE para si los deberes causan estrés a otros.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "A true counter-argument would address the CLAIM: 'Homework causes stress.' Vikram could counter with data, alternative explanations, or different values.",
                            hi: "एक सच्चा प्रति-तर्क दावे को संबोधित करेगा: 'होमवर्क तनाव का कारण बनता है।' विक्रम डेटा, वैकल्पिक स्पष्टीकरण, या अलग मूल्यों के साथ जवाब दे सकता था।",
                            es: "Un verdadero contra-argumento abordaría la AFIRMACIÓN: 'Los deberes causan estrés.' Vikram podría contra-argumentar con datos, explicaciones alternativas o valores diferentes.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Even if Neha never did homework, her point about stress could still be true! The messenger does not invalidate the message.",
                            hi: "यहाँ तक कि अगर नेहा ने कभी होमवर्क नहीं किया, तो उसका तनाव के बारे में बिंदु अभी भी सच हो सकता है! संदेशवाहक संदेश को अमान्य नहीं करता।",
                            es: "¡Incluso si Neha nunca hiciera deberes, su punto sobre el estrés podría seguir siendo verdadero! El mensajero no invalida el mensaje.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Vikram made a valid point — if Neha never does homework, she cannot be stressed by it",
                    hi: "विक्रम ने एक मान्य बिंदु बनाया — अगर नेहा कभी होमवर्क नहीं करती, तो वह इससे तनाव में नहीं हो सकती",
                    es: "Vikram hizo un punto válido — si Neha nunca hace deberes, no puede estar estresada por ellos",



                },
                emoji: '🤔',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Even if true about Neha specifically, the argument is about whether homework causes stress FOR STUDENTS GENERALLY — not just her.",
                            hi: "यहाँ तक कि अगर नेहा के बारे में विशेष रूप से सच है, तो तर्क इस बारे में है कि क्या होमवर्क सामान्य रूप से छात्रों के लिए तनाव का कारण बनता है — केवल उसके लिए नहीं।",
                            es: "Incluso si es verdad sobre Neha específicamente, el argumento trata sobre si los deberes causan estrés PARA LOS ESTUDIANTES EN GENERAL — no solo para ella.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Vikram deflected from the actual question. Even if Neha's credibility is low, her CLAIM can still be evaluated on its merits.",
                            hi: "विक्रम वास्तविक प्रश्न से भटक गया। यहाँ तक कि अगर नेहा की विश्वसनीयता कम है, तो उसके दावे का अभी भी उसकी योग्यता पर मूल्यांकन किया जा सकता है।",
                            es: "Vikram se desvió de la pregunta real. Incluso si la credibilidad de Neha es baja, su AFIRMACIÓN todavía puede evaluarse por sus méritos.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Critical thinking rule: evaluate arguments on their evidence and logic — not on who is making them.",
                            hi: "आलोचनात्मक सोच नियम: तर्कों का मूल्यांकन उनके सबूत और तर्क पर करो — न कि इस पर कि कौन उन्हें बना रहा है।",
                            es: "Regla del pensamiento crítico: evalúa los argumentos por su evidencia y lógica — no por quién los está haciendo.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // TODO: Q2/5 — LOGIC_CRITICAL 11-13 (straw man fallacy)
    // TODO: Q3/5 — LOGIC_CRITICAL 11-13 (false dichotomy)
    // TODO: Q4/5 — LOGIC_CRITICAL 11-13 (appeal to authority)
    // TODO: Q5/5 — LOGIC_CRITICAL 11-13 (slippery slope)
    // Q1/5 — LOGIC_CRITICAL 14-17
    {
        id: 'ld-crit-1215-001',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_CRITICAL',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['source-evaluation', 'argument-strength'],
                emotional: [],
                logical: ['false-authority', 'evidence-quality', 'burden-of-proof'],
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
                en: "An advertisement claims: 'Our energy drink is endorsed by a famous cricket player.' Another ad says: '9 out of 10 doctors recommend our vitamin supplement.' A health blog writes: 'Studies SUGGEST this supplement MAY help with focus.' Which source makes the STRONGEST evidence-based claim?",
                hi: "एक विज्ञापन दावा करता है: 'हमारी एनर्जी ड्रिंक एक प्रसिद्ध क्रिकेट खिलाड़ी द्वारा समर्थित है।' एक और विज्ञापन कहता है: '10 में से 9 डॉक्टर हमारे विटामिन सप्लीमेंट की सिफारिश करते हैं।' एक स्वास्थ्य ब्लॉग लिखता है: 'अध्ययन सुझाव देते हैं कि यह सप्लीमेंट ध्यान में मदद कर सकता है।' कौन सा स्रोत सबसे मजबूत सबूत-आधारित दावा करता है?",
                es: "Un anuncio afirma: 'Nuestra bebida energética está respaldada por un famoso jugador de cricket.' Otro anuncio dice: '9 de cada 10 médicos recomiendan nuestro suplemento vitamínico.' Un blog de salud escribe: 'Los estudios SUGIEREN que este suplemento PUEDE ayudar con la concentración.' ¿Qué fuente hace la afirmación más fuerte basada en evidencia?",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "Which source makes the most honest, evidence-based claim? And which uses the weakest reasoning?",
            hi: "कौन सा स्रोत सबसे ईमानदार, सबूत-आधारित दावा करता है? और कौन सा सबसे कमजोर तर्क का उपयोग करता है?",
            es: "¿Qué fuente hace la afirmación más honesta y basada en evidencia? ¿Y cuál usa el razonamiento más débil?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What questions would you ask before trusting the '9 out of 10 doctors' claim? What could make that statistic misleading?",
                        hi: "'10 में से 9 डॉक्टर' के दावे पर भरोसा करने से पहले तुम कौन से प्रश्न पूछोगे? वह आँकड़ा भ्रामक क्यों हो सकता है?",
                        es: "¿Qué preguntas harías antes de confiar en la afirmación '9 de cada 10 médicos'? ¿Qué podría hacer esa estadística engañosa?",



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
                    en: "Blog (strongest): uses hedged language 'suggest/may' showing scientific humility. Cricket player (weakest): irrelevant authority. Doctors claim: potentially misleading without full context",
                    hi: "ब्लॉग (सबसे मजबूत): वैज्ञानिक नम्रता दिखाते हुए 'सुझाव देना/हो सकता है' का उपयोग करता है। क्रिकेट खिलाड़ी (सबसे कमजोर): अप्रासंगिक प्राधिकरण। डॉक्टर दावा: पूर्ण संदर्भ के बिना संभावित रूप से भ्रामक",
                    es: "Blog (más fuerte): usa lenguaje matizado 'sugieren/puede' mostrando humildad científica. Jugador de cricket (más débil): autoridad irrelevante. Afirmación médica: potencialmente engañosa sin contexto completo",



                },
                emoji: '📝🏏💊',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Insightful! The blog's hedged language actually signals HONESTY — it reflects real scientific uncertainty rather than false certainty.",
                            hi: "अंतर्दृष्टिपूर्ण! ब्लॉग की सावधान भाषा वास्तव में ईमानदारी का संकेत देती है — यह झूठी निश्चितता के बजाय वास्तविक वैज्ञानिक अनिश्चितता को दर्शाती है।",
                            es: "¡Perspicaz! El lenguaje matizado del blog en realidad señala HONESTIDAD — refleja incertidumbre científica real en lugar de falsa certeza.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The cricket player is a false authority (expertise in sport ≠ expertise in health). The '9/10 doctors' needs scrutiny: which doctors? Who paid them? How many asked?",
                            hi: "क्रिकेट खिलाड़ी एक झूठा प्राधिकरण है (खेल में विशेषज्ञता ≠ स्वास्थ्य में विशेषज्ञता)। '9/10 डॉक्टर' की जाँच की जरूरत है: कौन से डॉक्टर? किसने भुगतान किया? कितनों से पूछा?",
                            es: "El jugador de cricket es una autoridad falsa (experiencia en deportes ≠ experiencia en salud). Los '9/10 médicos' necesitan escrutinio: ¿qué médicos? ¿Quién les pagó? ¿A cuántos preguntaron?",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Critical thinking: authoritative-sounding claims demand MORE scrutiny, not less. 'Studies suggest' with appropriate hedging is often more trustworthy than bold, certain claims.",
                            hi: "आलोचनात्मक सोच: प्रभावशाली लगने वाले दावों को अधिक जाँच की आवश्यकता है, कम नहीं। उचित सावधानी के साथ 'अध्ययन सुझाव देते हैं' अक्सर साहसी, निश्चित दावों से अधिक भरोसेमंद है।",
                            es: "Pensamiento crítico: las afirmaciones que suenan autoritarias exigen MÁS escrutinio, no menos. 'Los estudios sugieren' con la cobertura adecuada a menudo es más confiable que las afirmaciones audaces y ciertas.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Doctors claim is strongest — medical professionals are the most credible source",
                    hi: "डॉक्टर दावा सबसे मजबूत है — चिकित्सा पेशेवर सबसे विश्वसनीय स्रोत हैं",
                    es: "La afirmación médica es la más fuerte — los profesionales médicos son la fuente más creíble",



                },
                emoji: '💊✅',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Doctor credibility depends on context and methodology. '9 out of 10' without knowing sample size, selection, and conflicts of interest can be deeply misleading.",
                            hi: "डॉक्टर की विश्वसनीयता संदर्भ और पद्धति पर निर्भर करती है। नमूना आकार, चयन, और हितों के टकराव को जाने बिना '10 में से 9' बेहद भ्रामक हो सकता है।",
                            es: "La credibilidad de los médicos depende del contexto y la metodología. '9 de cada 10' sin conocer el tamaño de la muestra, la selección y los conflictos de interés puede ser profundamente engañoso.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Was it 10 doctors in a company-sponsored survey? Were they selected because they supported the product? These details matter enormously.",
                            hi: "क्या यह कंपनी-प्रायोजित सर्वेक्षण में 10 डॉक्टर थे? क्या उन्हें इसलिए चुना गया था क्योंकि उन्होंने उत्पाद का समर्थन किया? ये विवरण बेहद महत्वपूर्ण हैं।",
                            es: "¿Fue en una encuesta patrocinada por la empresa con 10 médicos? ¿Fueron seleccionados porque apoyaban el producto? Estos detalles importan enormemente.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Critical thinking: always ask: WHO funded the study? WHO was surveyed? HOW large was the sample? These questions separate strong from weak evidence.",
                            hi: "आलोचनात्मक सोच: हमेशा पूछो: अध्ययन का वित्त पोषण किसने किया? किससे सर्वेक्षण किया गया? नमूना कितना बड़ा था? ये प्रश्न मजबूत और कमजोर सबूत को अलग करते हैं।",
                            es: "Pensamiento crítico: siempre pregunta: ¿QUIÉN financió el estudio? ¿A QUIÉN encuestaron? ¿CUÁN grande era la muestra? Estas preguntas separan la evidencia fuerte de la débil.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-crit-1215-002",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CRITICAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["argument-evaluation"],
                emotional: [],
                logical: ["evidence-checking"],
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
            text: { en: "A child is working on evaluating a news article's argument. The rule is clear and one clue is true.", hi: "एक बच्चा evaluating a news article's argument पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en evaluating a news article's argument. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does argument claim help you choose the answer?", hi: "argument claim तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda argument claim a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this argument claim question.", hi: "पहले, इस argument claim प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de argument claim." },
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
                        text: { en: "That gives the most reasonable answer for evaluating a news article's argument.", hi: "यही evaluating a news article's argument के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para evaluating a news article's argument." },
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
                        text: { en: "That gives the most reasonable answer for evaluating a news article's argument.", hi: "यही evaluating a news article's argument के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para evaluating a news article's argument." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-crit-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CRITICAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["argument-evaluation"],
                emotional: [],
                logical: ["evidence-checking"],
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
            text: { en: "A child is working on detecting circular reasoning. The rule is clear and one clue is true.", hi: "एक बच्चा detecting circular reasoning पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en detecting circular reasoning. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does argument claim help you choose the answer?", hi: "argument claim तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda argument claim a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this argument claim question.", hi: "पहले, इस argument claim प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de argument claim." },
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
                        text: { en: "That gives the most reasonable answer for detecting circular reasoning.", hi: "यही detecting circular reasoning के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para detecting circular reasoning." },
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
                        text: { en: "That gives the most reasonable answer for detecting circular reasoning.", hi: "यही detecting circular reasoning के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para detecting circular reasoning." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-crit-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CRITICAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["argument-evaluation"],
                emotional: [],
                logical: ["evidence-checking"],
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
            text: { en: "A child is working on separating fact from opinion in a speech. The rule is clear and one clue is true.", hi: "एक बच्चा separating fact from opinion in a speech पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en separating fact from opinion in a speech. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does argument claim help you choose the answer?", hi: "argument claim तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda argument claim a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this argument claim question.", hi: "पहले, इस argument claim प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de argument claim." },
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
                        text: { en: "That gives the most reasonable answer for separating fact from opinion in a speech.", hi: "यही separating fact from opinion in a speech के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para separating fact from opinion in a speech." },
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
                        text: { en: "That gives the most reasonable answer for separating fact from opinion in a speech.", hi: "यही separating fact from opinion in a speech के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para separating fact from opinion in a speech." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-crit-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_CRITICAL",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["argument-evaluation"],
                emotional: [],
                logical: ["evidence-checking"],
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
            text: { en: "A child is working on steelmanning an opposing view. The rule is clear and one clue is true.", hi: "एक बच्चा steelmanning an opposing view पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en steelmanning an opposing view. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does argument claim help you choose the answer?", hi: "argument claim तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda argument claim a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this argument claim question.", hi: "पहले, इस argument claim प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de argument claim." },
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
                        text: { en: "That gives the most reasonable answer for steelmanning an opposing view.", hi: "यही steelmanning an opposing view के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para steelmanning an opposing view." },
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
                        text: { en: "That gives the most reasonable answer for steelmanning an opposing view.", hi: "यही steelmanning an opposing view के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para steelmanning an opposing view." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_STRATEGIC — long-term planning, trade-offs, resource allocation
// ─────────────────────────────────────────────────────────────────────────────
export const logicStrategicQuestions: ScenarioQuestion[] = [
    // Q1/5 — LOGIC_STRATEGIC 11-13
    {
        id: 'ld-strat-812-001',
        ageBand: '8-12',
        difficulty: 'medium',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_STRATEGIC',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['strategic-planning', 'resource-allocation'],
                emotional: ['delayed-gratification'],
                logical: ['trade-off-analysis', 'opportunity-cost'],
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
                en: "Prisha has saved ₹500. She can spend it on: (A) A new video game (immediate fun), (B) A chess tournament entry fee that could win ₹2000 if she does well, or (C) A drawing course that will help her art hobby long-term. She loves art and games equally.",
                hi: "प्रिशा ने ₹500 बचाए हैं। वह इसे खर्च कर सकती है: (A) एक नया वीडियो गेम (तुरंत मज़ा), (B) एक शतरंज टूर्नामेंट प्रवेश शुल्क जो ₹2000 जीत सकता है अगर वह अच्छा करे, या (C) एक ड्राइंग कोर्स जो लंबे समय में उसके कला शौक में मदद करेगी। वह कला और खेल दोनों को समान रूप से प्यार करती है।",
                es: "Prisha ha ahorrado ₹500. Puede gastarlo en: (A) Un nuevo videojuego (diversión inmediata), (B) Una inscripción en un torneo de ajedrez que podría ganar ₹2000 si lo hace bien, o (C) Un curso de dibujo que ayudará a su hobby artístico a largo plazo. Le gustan tanto el arte como los juegos.",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "What is the most STRATEGIC choice for Prisha, considering both short-term and long-term factors?",
            hi: "अल्पकालिक और दीर्घकालिक दोनों कारकों को ध्यान में रखते हुए, प्रिशा के लिए सबसे रणनीतिक विकल्प क्या है?",
            es: "¿Cuál es la elección más ESTRATÉGICA para Prisha, considerando factores tanto a corto como a largo plazo?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What is 'opportunity cost'? What does Prisha give up with each choice?",
                        hi: "'अवसर लागत' क्या है? प्रिशा प्रत्येक विकल्प के साथ क्या छोड़ती है?",
                        es: "¿Qué es el 'costo de oportunidad'? ¿Qué renuncia Prisha con cada elección?",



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
                    en: "Drawing course (C) — aligns with her long-term passion for art, builds skill that compounds over time",
                    hi: "ड्राइंग कोर्स (C) — उसकी कला के प्रति दीर्घकालिक जुनून के साथ संरेखित होती है, समय के साथ बढ़ने वाला कौशल बनाती है",
                    es: "Curso de dibujo (C) — se alinea con su pasión a largo plazo por el arte, construye habilidades que se acumulan con el tiempo",



                },
                emoji: '🎨📈',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Strong strategic thinking! Skills compound over time. A ₹500 investment in a skill that she continues practising has exponential long-term value.",
                            hi: "मजबूत रणनीतिक सोच! कौशल समय के साथ बढ़ते हैं। एक कौशल में ₹500 का निवेश जिसे वह जारी रखती है, उसका दीर्घकालिक मूल्य घातांकीय है।",
                            es: "¡Pensamiento estratégico sólido! Las habilidades se acumulan con el tiempo. Una inversión de ₹500 en una habilidad que sigue practicando tiene un valor exponencial a largo plazo.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The game (A) has high opportunity cost: it gives only short-term fun and zero compounding value. Tournament (B) is high-risk unless she's already skilled at chess.",
                            hi: "गेम (A) की उच्च अवसर लागत है: यह केवल अल्पकालिक मज़ा देता है और शून्य संचयी मूल्य। टूर्नामेंट (B) उच्च जोखिम है जब तक वह शतरंज में पहले से कुशल न हो।",
                            es: "El juego (A) tiene un alto costo de oportunidad: solo da diversión a corto plazo y cero valor acumulativo. El torneo (B) es de alto riesgo a menos que ya sea hábil en ajedrez.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Strategic thinking: consider TIME horizon, compounding benefits, and alignment with long-term goals — not just immediate reward.",
                            hi: "रणनीतिक सोच: समय क्षितिज, संचयी लाभ, और दीर्घकालिक लक्ष्यों के साथ संरेखण पर विचार करो — न केवल तत्काल पुरस्कार।",
                            es: "Pensamiento estratégico: considera el horizonte TEMPORAL, los beneficios acumulativos y la alineación con los objetivos a largo plazo — no solo la recompensa inmediata.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Chess tournament (B) — potential ₹2000 return on ₹500 investment is the best financial value",
                    hi: "शतरंज टूर्नामेंट (B) — ₹500 निवेश पर संभावित ₹2000 वापसी सबसे अच्छा वित्तीय मूल्य है",
                    es: "Torneo de ajedrez (B) — el posible retorno de ₹2000 sobre una inversión de ₹500 es el mejor valor financiero",



                },
                emoji: '♟️💰',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "The expected value of B depends heavily on her chess skill. If she is not very good, the probability of winning ₹2000 may be very low.",
                            hi: "B का अपेक्षित मूल्य उसके शतरंज कौशल पर बहुत निर्भर करता है। अगर वह बहुत अच्छी नहीं है, तो ₹2000 जीतने की संभावना बहुत कम हो सकती है।",
                            es: "El valor esperado de B depende mucho de su habilidad en ajedrez. Si no es muy buena, la probabilidad de ganar ₹2000 puede ser muy baja.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "High potential return with high risk is only strategic if the probability of success is reasonable. Does the scenario tell us she's good at chess?",
                            hi: "उच्च जोखिम के साथ उच्च संभावित रिटर्न केवल तभी रणनीतिक है जब सफलता की संभावना उचित हो। क्या परिदृश्य हमें बताता है कि वह शतरंज में अच्छी है?",
                            es: "Un alto rendimiento potencial con alto riesgo solo es estratégico si la probabilidad de éxito es razonable. ¿El escenario nos dice que es buena en ajedrez?",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Strategy lesson: evaluate EXPECTED VALUE (probability × payoff), not just potential payoff. Misaligned passion is also a factor — she loves art more than chess.",
                            hi: "रणनीति सबक: केवल संभावित भुगतान नहीं, अपेक्षित मूल्य (संभावना × भुगतान) का मूल्यांकन करो। गलत संरेखित जुनून भी एक कारक है — वह शतरंज से अधिक कला को प्यार करती है।",
                            es: "Lección de estrategia: evalúa el VALOR ESPERADO (probabilidad × pago), no solo el pago potencial. La pasión desalineada también es un factor — le gusta más el arte que el ajedrez.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-strat-812-002",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_STRATEGIC",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["decision-making"],
                emotional: [],
                logical: ["trade-off-analysis"],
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
            text: { en: "A child is working on school project time allocation. The rule is clear and one clue is true.", hi: "एक बच्चा school project time allocation पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en school project time allocation. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does trade-off decision help you choose the answer?", hi: "trade-off decision तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda trade-off decision a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this trade-off decision question.", hi: "पहले, इस trade-off decision प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de trade-off decision." },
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
                        text: { en: "That gives the most reasonable answer for school project time allocation.", hi: "यही school project time allocation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para school project time allocation." },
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
                        text: { en: "That gives the most reasonable answer for school project time allocation.", hi: "यही school project time allocation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para school project time allocation." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-strat-812-003",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_STRATEGIC",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["decision-making"],
                emotional: [],
                logical: ["trade-off-analysis"],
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
            text: { en: "A child is working on team strategy in a competition. The rule is clear and one clue is true.", hi: "एक बच्चा team strategy in a competition पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en team strategy in a competition. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does trade-off decision help you choose the answer?", hi: "trade-off decision तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda trade-off decision a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this trade-off decision question.", hi: "पहले, इस trade-off decision प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de trade-off decision." },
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
                        text: { en: "That gives the most reasonable answer for team strategy in a competition.", hi: "यही team strategy in a competition के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para team strategy in a competition." },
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
                        text: { en: "That gives the most reasonable answer for team strategy in a competition.", hi: "यही team strategy in a competition के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para team strategy in a competition." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-strat-812-004",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_STRATEGIC",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["decision-making"],
                emotional: [],
                logical: ["trade-off-analysis"],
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
            text: { en: "A child is working on environmental conservation trade-offs. The rule is clear and one clue is true.", hi: "एक बच्चा environmental conservation trade-offs पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en environmental conservation trade-offs. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does trade-off decision help you choose the answer?", hi: "trade-off decision तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda trade-off decision a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this trade-off decision question.", hi: "पहले, इस trade-off decision प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de trade-off decision." },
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
                        text: { en: "That gives the most reasonable answer for environmental conservation trade-offs.", hi: "यही environmental conservation trade-offs के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para environmental conservation trade-offs." },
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
                        text: { en: "That gives the most reasonable answer for environmental conservation trade-offs.", hi: "यही environmental conservation trade-offs के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para environmental conservation trade-offs." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-strat-812-005",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_STRATEGIC",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["decision-making"],
                emotional: [],
                logical: ["trade-off-analysis"],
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
            text: { en: "A child is working on choosing between two paths after school. The rule is clear and one clue is true.", hi: "एक बच्चा choosing between two paths after school पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en choosing between two paths after school. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does trade-off decision help you choose the answer?", hi: "trade-off decision तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda trade-off decision a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this trade-off decision question.", hi: "पहले, इस trade-off decision प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de trade-off decision." },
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
                        text: { en: "That gives the most reasonable answer for choosing between two paths after school.", hi: "यही choosing between two paths after school के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para choosing between two paths after school." },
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
                        text: { en: "That gives the most reasonable answer for choosing between two paths after school.", hi: "यही choosing between two paths after school के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para choosing between two paths after school." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // Q1/5 — LOGIC_STRATEGIC 14-17
    {
        id: 'ld-strat-1215-001',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_STRATEGIC',
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['game-theory-basic', 'strategic-interaction'],
                emotional: [],
                logical: ['dominant-strategy', 'zero-sum-vs-nonzero-sum'],
                mathematical: ['expected-value'],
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
                en: "Two students, Arav and Bela, are working on a group project. If both work hard → both get A. If one works while the other doesn't → the hard worker does extra work (gets B) while the free rider gets A. If neither works hard → both get C.",
                hi: "दो छात्र, अरव और बेला, एक ग्रुप प्रोजेक्ट पर काम कर रहे हैं। अगर दोनों मेहनत करते हैं → दोनों को A मिलता है। अगर एक काम करता है जबकि दूसरा नहीं → मेहनत करने वाला अतिरिक्त काम करता है (B मिलता है) जबकि मुफ्त सवारी A पाती है। अगर कोई भी मेहनत नहीं करता → दोनों को C मिलता है।",
                es: "Dos estudiantes, Arav y Bela, están trabajando en un proyecto grupal. Si ambos trabajan duro → ambos obtienen A. Si uno trabaja mientras el otro no → el trabajador hace trabajo extra (obtiene B) mientras el polizón obtiene A. Si ninguno trabaja duro → ambos obtienen C.",



            },
            visualAssets: {
                background: 'bg/indoor/school/corridor',
                characters: { main: 'char/humans/emotions/child_thinking', secondary: 'char/humans/emotions/child_frustrated' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "This is a classic 'social dilemma'. What is the most strategic approach for EACH person, and what is the best OUTCOME for them TOGETHER?",
            hi: "यह एक क्लासिक 'सामाजिक दुविधा' है। प्रत्येक व्यक्ति के लिए सबसे रणनीतिक दृष्टिकोण क्या है, और एक साथ उनके लिए सबसे अच्छा परिणाम क्या है?",
            es: "Este es un clásico 'dilema social'. ¿Cuál es el enfoque más estratégico para CADA persona, y cuál es el mejor RESULTADO para ellos JUNTOS?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "This scenario is similar to the 'Prisoner's Dilemma'. What does it suggest about individual vs. collective rationality?",
                        hi: "यह परिदृश्य 'कैदी की दुविधा' के समान है। यह व्यक्तिगत बनाम सामूहिक तर्कशक्ति के बारे में क्या सुझाव देता है?",
                        es: "Este escenario es similar al 'Dilema del Prisionero'. ¿Qué sugiere sobre la racionalidad individual vs. colectiva?",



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
                    en: "Individually, NOT working hard is the 'dominant strategy' — but BOTH working hard is the best collective outcome (A for both)",
                    hi: "व्यक्तिगत रूप से, कड़ी मेहनत न करना 'प्रमुख रणनीति' है — लेकिन दोनों का कड़ी मेहनत करना सबसे अच्छा सामूहिक परिणाम है (दोनों के लिए A)",
                    es: "Individualmente, NO trabajar duro es la 'estrategia dominante' — pero que AMBOS trabajen duro es el mejor resultado colectivo (A para ambos)",



                },
                emoji: '🤔↔️🤝',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Brilliant! From Arav's view: 'If Bela works hard, I can free-ride and get A without effort. If Bela doesn't work, I still shouldn't work (avoid getting B for extra effort for C).' Same logic applies to Bela.",
                            hi: "शानदार! अरव के नजरिए से: 'अगर बेला मेहनत करती है, तो मैं बिना प्रयास के A पाने के लिए मुफ्त सवारी ले सकता हूँ। अगर बेला काम नहीं करती, तो मुझे भी काम नहीं करना चाहिए।' यही तर्क बेला पर भी लागू होता है।",
                            es: "¡Brillante! Desde la perspectiva de Arav: 'Si Bela trabaja duro, puedo viajar gratis y obtener A sin esfuerzo. Si Bela no trabaja, tampoco debo trabajar.' La misma lógica se aplica a Bela.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "The paradox: individual rationality (both free-ride) → both get C. Collective rationality (both work hard) → both get A. Individual 'rational' choices lead to a WORSE collective outcome.",
                            hi: "विरोधाभास: व्यक्तिगत तर्कशक्ति (दोनों मुफ्त सवारी) → दोनों C पाते हैं। सामूहिक तर्कशक्ति (दोनों मेहनत करते हैं) → दोनों A पाते हैं। व्यक्तिगत 'तर्कसंगत' विकल्प एक बुरे सामूहिक परिणाम की ओर ले जाते हैं।",
                            es: "La paradoja: racionalidad individual (ambos viajan gratis) → ambos obtienen C. Racionalidad colectiva (ambos trabajan duro) → ambos obtienen A. Las elecciones 'racionales' individuales llevan a un peor resultado colectivo.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "The solution: communication and agreement before the project starts. 'Let's both commit to working hard.' This transforms it from a dilemma into cooperation.",
                            hi: "समाधान: प्रोजेक्ट शुरू होने से पहले संचार और समझौता। 'चलो दोनों मेहनत करने की प्रतिबद्धता करते हैं।' यह इसे एक दुविधा से सहयोग में बदल देता है।",
                            es: "La solución: comunicación y acuerdo antes de que empiece el proyecto. 'Comprometámonos ambos a trabajar duro.' Esto lo transforma de un dilema en cooperación.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Both should work hard — it gives the best grade for both",
                    hi: "दोनों को मेहनत करनी चाहिए — यह दोनों को सबसे अच्छा ग्रेड देता है",
                    es: "Ambos deberían trabajar duro — les da la mejor calificación a ambos",



                },
                emoji: '🤝✅',
                outcome: 'good',
                attemptResult: {
                    step1: {
                        text: {
                            en: "You're right about the optimal collective outcome — but this analysis misses the STRATEGIC tension. Each person has an incentive to defect from this agreement.",
                            hi: "तुम सबसे अच्छे सामूहिक परिणाम के बारे में सही हो — लेकिन यह विश्लेषण रणनीतिक तनाव से चूक जाता है। प्रत्येक व्यक्ति को इस समझौते से विचलित होने का प्रोत्साहन है।",
                            es: "Tienes razón sobre el resultado colectivo óptimo — pero este análisis se pierde la TENSIÓN ESTRATÉGICA. Cada persona tiene un incentivo para desviarse de este acuerdo.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "The strategic question: IF both agree to work hard, Arav can free-ride (get A without effort). Knowing this, how can they trust each other?",
                            hi: "रणनीतिक प्रश्न: अगर दोनों मेहनत करने पर सहमत हों, तो अरव मुफ्त सवारी कर सकता है (बिना प्रयास A पाओ)। यह जानते हुए, वे एक-दूसरे पर कैसे भरोसा कर सकते हैं?",
                            es: "La pregunta estratégica: SI ambos acuerdan trabajar duro, Arav puede viajar gratis (obtener A sin esfuerzo). Sabiéndolo, ¿cómo pueden confiar el uno en el otro?",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "The full strategic insight: 'both work hard' is optimal but requires TRUST and COMMITMENT mechanisms — not just good intentions.",
                            hi: "पूर्ण रणनीतिक अंतर्दृष्टि: 'दोनों मेहनत करते हैं' इष्टतम है लेकिन विश्वास और प्रतिबद्धता तंत्र की आवश्यकता है — केवल अच्छे इरादों की नहीं।",
                            es: "La perspectiva estratégica completa: 'ambos trabajan duro' es óptimo pero requiere mecanismos de CONFIANZA y COMPROMISO — no solo buenas intenciones.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-strat-1215-002",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_STRATEGIC",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["decision-making"],
                emotional: [],
                logical: ["trade-off-analysis"],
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
            text: { en: "A child is working on game theory — Nash equilibrium. The rule is clear and one clue is true.", hi: "एक बच्चा game theory — Nash equilibrium पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en game theory — Nash equilibrium. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does trade-off decision help you choose the answer?", hi: "trade-off decision तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda trade-off decision a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this trade-off decision question.", hi: "पहले, इस trade-off decision प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de trade-off decision." },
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
                        text: { en: "That gives the most reasonable answer for game theory — Nash equilibrium.", hi: "यही game theory — Nash equilibrium के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para game theory — Nash equilibrium." },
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
                        text: { en: "That gives the most reasonable answer for game theory — Nash equilibrium.", hi: "यही game theory — Nash equilibrium के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para game theory — Nash equilibrium." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-strat-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_STRATEGIC",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["decision-making"],
                emotional: [],
                logical: ["trade-off-analysis"],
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
            text: { en: "A child is working on strategic communication in negotiation. The rule is clear and one clue is true.", hi: "एक बच्चा strategic communication in negotiation पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en strategic communication in negotiation. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does trade-off decision help you choose the answer?", hi: "trade-off decision तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda trade-off decision a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this trade-off decision question.", hi: "पहले, इस trade-off decision प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de trade-off decision." },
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
                        text: { en: "That gives the most reasonable answer for strategic communication in negotiation.", hi: "यही strategic communication in negotiation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para strategic communication in negotiation." },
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
                        text: { en: "That gives the most reasonable answer for strategic communication in negotiation.", hi: "यही strategic communication in negotiation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para strategic communication in negotiation." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-strat-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_STRATEGIC",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["decision-making"],
                emotional: [],
                logical: ["trade-off-analysis"],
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
            text: { en: "A child is working on multi-step planning under uncertainty. The rule is clear and one clue is true.", hi: "एक बच्चा multi-step planning under uncertainty पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en multi-step planning under uncertainty. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does trade-off decision help you choose the answer?", hi: "trade-off decision तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda trade-off decision a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this trade-off decision question.", hi: "पहले, इस trade-off decision प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de trade-off decision." },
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
                        text: { en: "That gives the most reasonable answer for multi-step planning under uncertainty.", hi: "यही multi-step planning under uncertainty के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para multi-step planning under uncertainty." },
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
                        text: { en: "That gives the most reasonable answer for multi-step planning under uncertainty.", hi: "यही multi-step planning under uncertainty के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para multi-step planning under uncertainty." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-strat-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_STRATEGIC",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["decision-making"],
                emotional: [],
                logical: ["trade-off-analysis"],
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
            text: { en: "A child is working on resource allocation under constraints. The rule is clear and one clue is true.", hi: "एक बच्चा resource allocation under constraints पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en resource allocation under constraints. La regla es clara y una pista es verdadera." },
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
                    text: { en: "How does trade-off decision help you choose the answer?", hi: "trade-off decision तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda trade-off decision a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this trade-off decision question.", hi: "पहले, इस trade-off decision प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de trade-off decision." },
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
                        text: { en: "That gives the most reasonable answer for resource allocation under constraints.", hi: "यही resource allocation under constraints के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para resource allocation under constraints." },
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
                        text: { en: "That gives the most reasonable answer for resource allocation under constraints.", hi: "यही resource allocation under constraints के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para resource allocation under constraints." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];

export const logicDeductiveQuestions = applyScenarioLocaleOverrides(
  baseLogicDeductiveQuestions,
  logicAdvancedReasoningQuestionsLocaleOverrides,
);

export default logicDeductiveQuestions;
