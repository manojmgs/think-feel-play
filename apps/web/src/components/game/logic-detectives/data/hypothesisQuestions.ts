/**
 * Logic Detectives — LOGIC_HYPOTHESIS Questions
 *
 * Forming testable predictions and designing ways to test them.
 * Core skill: scientific thinking — observe, hypothesize, predict, test, revise.
 * Min age: 8 | Max age: 17 | Working Memory Load: 4 | Developmental Tier: 2
 *
 * Coverage target: 5 questions × 3 eligible age bands = 15 questions
 * Current status: 2/5 per band (skeleton — needs 3 more per band)
 *
 * MODULE_BIBLE compliance: qualityRank via outcome ✓ | LocalizedString ✓ | No "Wrong" ✓
 */
import type { ScenarioQuestion } from '../types/core';
import { DOMAINS } from '@/constants/domains';
import { applyScenarioLocaleOverrides } from './scenarioLocales';
import { logicHypothesisQuestionsLocaleOverrides } from './hypothesisQuestionsLocales';
const baseLogicHypothesisQuestions: ScenarioQuestion[] = [
    // ── Ages 8-10 — Simple predictions, one variable ──────────────────────────
    // Q1/5 — LOGIC_HYPOTHESIS 8-10
    {
        id: 'ld-hyp-812-001',
        ageBand: '8-12',
        difficulty: 'easy',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_HYPOTHESIS',
        domain: {
            primary: 'critical-thinking',
            secondary: ['science'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['hypothesis-formation', 'prediction'],
                emotional: [],
                logical: ['if-then-prediction', 'variable-isolation'],
                mathematical: [],
                scientific: ['scientific-method', 'observation'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Neel notices that his plants near the window grow taller than the ones in the corner. He wants to test if sunlight causes plants to grow taller.",
                hi: "नील देखता है कि खिड़की के पास के उसके पौधे कोने वाले पौधों से लंबे उगते हैं। वह जाँचना चाहता है कि क्या धूप पौधों को लंबा उगाती है।",
                es: "Neel nota que sus plantas cerca de la ventana crecen más altas que las del rincón. Quiere probar si la luz solar hace crecer más a las plantas.",



            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/nature/plant', 'obj/home/window'],
            },
        },
        challenge: {
            en: "Neel wants to form a testable hypothesis. Which statement is the BEST hypothesis?",
            hi: "नील एक परखने योग्य परिकल्पना बनाना चाहता है। कौन सा कथन सबसे अच्छी परिकल्पना है?",
            es: "Neel quiere formar una hipótesis comprobable. ¿Cuál enunciado es la MEJOR hipótesis?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What would Neel need to keep the SAME in his experiment to make it a fair test?",
                        hi: "नील को अपने प्रयोग में क्या एक जैसा रखना होगा ताकि यह एक उचित परीक्षण हो?",
                        es: "¿Qué necesitaría mantener IGUAL Neel en su experimento para que sea una prueba justa?",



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
                    en: "'If plants get more sunlight, then they will grow taller than plants with less sunlight'",
                    hi: "'अगर पौधों को अधिक धूप मिलती है, तो वे कम धूप वाले पौधों से लंबे उगेंगे'",
                    es: "'Si las plantas reciben más luz solar, entonces crecerán más que las plantas con menos luz'",



                },
                emoji: '🌱☀️',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Great hypothesis! It is specific, testable, and states a clear IF-THEN prediction between ONE cause and ONE effect.",
                            hi: "बेहतरीन परिकल्पना! यह विशिष्ट, परखने योग्य है और एक कारण और एक प्रभाव के बीच स्पष्ट IF-THEN भविष्यवाणी बताती है।",
                            es: "¡Gran hipótesis! Es específica, comprobable y establece una predicción IF-THEN clara entre UNA causa y UN efecto.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "A good hypothesis: (1) is testable, (2) has a clear independent variable (sunlight), and (3) predicts the dependent variable (height).",
                            hi: "एक अच्छी परिकल्पना: (1) परखने योग्य है, (2) एक स्पष्ट स्वतंत्र चर (धूप) है, और (3) निर्भर चर (ऊँचाई) की भविष्यवाणी करती है।",
                            es: "Una buena hipótesis: (1) es comprobable, (2) tiene una variable independiente clara (luz solar), y (3) predice la variable dependiente (altura).",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Neel can now test this by giving some plants more light and others less, keeping everything else the same.",
                            hi: "नील अब इसे परख सकता है: कुछ पौधों को अधिक रोशनी देकर और कुछ को कम, बाकी सब एक जैसा रखते हुए।",
                            es: "Neel ahora puede probar esto dando a algunas plantas más luz y a otras menos, manteniendo todo lo demás igual.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "'Plants need sunlight to survive'",
                    hi: "'पौधों को जीवित रहने के लिए धूप चाहिए'",
                    es: "'Las plantas necesitan luz solar para sobrevivir'",



                },
                emoji: '☀️',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This is a fact, not a hypothesis for Neel's specific question. It doesn't predict HOW sunlight affects growth height.",
                            hi: "यह एक तथ्य है, नील के विशिष्ट प्रश्न के लिए परिकल्पना नहीं। यह भविष्यवाणी नहीं करता कि धूप वृद्धि की ऊँचाई को कैसे प्रभावित करती है।",
                            es: "Esto es un hecho, no una hipótesis para la pregunta específica de Neel. No predice CÓMO afecta la luz solar a la altura del crecimiento.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "A hypothesis must be: (1) specific to the question, (2) testable, and (3) make a PREDICTION you can measure.",
                            hi: "एक परिकल्पना होनी चाहिए: (1) प्रश्न के लिए विशिष्ट, (2) परखने योग्य, और (3) एक भविष्यवाणी जो तुम माप सको।",
                            es: "Una hipótesis debe ser: (1) específica a la pregunta, (2) comprobable, y (3) hacer una PREDICCIÓN que puedas medir.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "The best hypothesis answers: 'If I change X, then Y will change in this specific way.' Can you revise it?",

                            hi: "सबसे अच्छी परिकल्पना यह बताती है: 'अगर मैं X बदलूँ, तो Y इस विशिष्ट तरीके से बदलेगा।' क्या तुम इसे सुधार सकते हो?",
                            es: "La mejor hipótesis responde: 'Si cambio X, entonces Y cambiará de esta manera específica.' ¿Puedes revisarla?",


                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "'I think sunlight is important for plants'",
                    hi: "'मुझे लगता है धूप पौधों के लिए महत्वपूर्ण है'",
                    es: "'Creo que la luz solar es importante para las plantas'",



                },
                emoji: '💭',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This is an opinion, not a hypothesis. Hypotheses need to be SPECIFIC and TESTABLE, not just an idea.",
                            hi: "यह एक राय है, परिकल्पना नहीं। परिकल्पनाएं विशिष्ट और परखने योग्य होनी चाहिए, केवल एक विचार नहीं।",
                            es: "Esto es una opinión, no una hipótesis. Las hipótesis deben ser ESPECÍFICAS y COMPROBABLES, no solo una idea.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "'I think' shows uncertainty — but a hypothesis should be a clear, precise prediction that can be tested.",
                            hi: "'मुझे लगता है' अनिश्चितता दिखाता है — लेकिन एक परिकल्पना एक स्पष्ट, सटीक भविष्यवाणी होनी चाहिए जिसे परखा जा सके।",
                            es: "'Creo' muestra incertidumbre — pero una hipótesis debe ser una predicción clara y precisa que se pueda probar.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Upgrade: 'If plants receive MORE sunlight, THEN they will grow TALLER.' Now it is specific, measurable, and testable!",

                            hi: "सुधार: 'अगर पौधों को अधिक धूप मिलती है, तो वे लंबे उगेंगे।' अब यह विशिष्ट, मापने योग्य और परखने योग्य है!",
                            es: "Mejora: 'Si las plantas reciben MÁS luz solar, ENTONCES crecerán MÁS ALTAS.' ¡Ahora es específica, medible y comprobable!",


                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "'Sunlight, water, and soil all affect plant growth in different ways'",
                    hi: "'धूप, पानी और मिट्टी सभी अलग-अलग तरीकों से पौधों की वृद्धि को प्रभावित करते हैं'",
                    es: "'La luz solar, el agua y el suelo afectan el crecimiento de las plantas de diferentes maneras'",



                },
                emoji: '🌿',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This tests TOO MANY variables at once. A good hypothesis tests ONE change at a time.",
                            hi: "यह एक साथ बहुत अधिक चर परखता है। एक अच्छी परिकल्पना एक बार में एक बदलाव परखती है।",
                            es: "Esto prueba DEMASIADAS variables a la vez. Una buena hipótesis prueba UN cambio a la vez.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Neel's question is specifically about SUNLIGHT. The hypothesis should focus only on that one variable.",
                            hi: "नील का प्रश्न विशेष रूप से धूप के बारे में है। परिकल्पना केवल उस एक चर पर ध्यान देनी चाहिए।",
                            es: "La pregunta de Neel es específicamente sobre la LUZ SOLAR. La hipótesis debe centrarse solo en esa variable.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Science tip: test ONE variable at a time and hold all others constant. That is how we know what causes what.",
                            hi: "विज्ञान टिप: एक बार में एक चर परखो और बाकी सब स्थिर रखो। इसी तरह हम जानते हैं क्या किसका कारण है।",
                            es: "Consejo de ciencias: prueba UNA variable a la vez y mantén todas las demás constantes. Así es como sabemos qué causa qué.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    // Q2/5 — LOGIC_HYPOTHESIS 8-10
    {
        id: 'ld-hyp-812-002',
        ageBand: '8-12',
        difficulty: 'easy',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_HYPOTHESIS',
        domain: {
            primary: 'critical-thinking',
            secondary: ['science'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['hypothesis-testing', 'null-hypothesis'],
                emotional: [],
                logical: ['control-group', 'experimental-group'],
                mathematical: [],
                scientific: ['fair-test', 'scientific-method'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "Aanya claims: 'If you listen to music while studying, you remember more.' She wants to test this. She has 20 students. What is the BEST experiment design?",
                hi: "आन्या का दावा है: 'अगर तुम पढ़ते समय संगीत सुनते हो, तो तुम अधिक याद रखते हो।' वह इसे परखना चाहती है। उसके पास 20 छात्र हैं। सबसे अच्छा प्रयोग डिज़ाइन क्या है?",
                es: "Aanya afirma: 'Si escuchas música mientras estudias, recuerdas más.' Quiere probar esto. Tiene 20 estudiantes. ¿Cuál es el MEJOR diseño de experimento?",



            },
            visualAssets: {
                background: 'bg/indoor/classroom/classroom_empty',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "Which experiment design gives the most reliable test of Aanya's hypothesis?",
            hi: "कौन सा प्रयोग डिज़ाइन आन्या की परिकल्पना का सबसे विश्वसनीय परीक्षण देता है?",
            es: "¿Qué diseño de experimento da la prueba más confiable de la hipótesis de Aanya?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "Why is a control group important in an experiment?",
                        hi: "प्रयोग में नियंत्रण समूह क्यों महत्वपूर्ण है?",
                        es: "¿Por qué es importante un grupo de control en un experimento?",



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
                    en: "10 students study WITH music, 10 study WITHOUT music — everything else (time, material, test) is the same",
                    hi: "10 छात्र संगीत के साथ पढ़ते हैं, 10 बिना संगीत के — बाकी सब (समय, सामग्री, परीक्षण) एक जैसा है",
                    es: "10 estudiantes estudian CON música, 10 estudian SIN música — todo lo demás (tiempo, material, prueba) es igual",



                },
                emoji: '🎵vs🔇',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Excellent! This uses a CONTROL GROUP (no music) and an EXPERIMENTAL GROUP (with music). Only ONE variable changes.",
                            hi: "बेहतरीन! यह एक नियंत्रण समूह (बिना संगीत) और प्रयोगात्मक समूह (संगीत के साथ) का उपयोग करता है। केवल एक चर बदलता है।",
                            es: "¡Excelente! Usa un GRUPO DE CONTROL (sin música) y un GRUPO EXPERIMENTAL (con música). Solo cambia UNA variable.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "By keeping everything else the same, any difference in scores can be attributed to the music — not other factors.",
                            hi: "बाकी सब एक जैसा रखने से, अंकों में कोई भी अंतर संगीत के कारण हो सकता है — अन्य कारकों के कारण नहीं।",
                            es: "Al mantener todo lo demás igual, cualquier diferencia en las notas puede atribuirse a la música — no a otros factores.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "This is a CONTROLLED EXPERIMENT — the gold standard for testing hypotheses. It lets us isolate the cause.",
                            hi: "यह एक नियंत्रित प्रयोग है — परिकल्पनाओं को परखने का स्वर्ण मानक। यह हमें कारण अलग करने देता है।",
                            es: "Este es un EXPERIMENTO CONTROLADO — el estándar de oro para probar hipótesis. Nos permite aislar la causa.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "All 20 students study WITH music — the more students, the better the data",
                    hi: "सभी 20 छात्र संगीत के साथ पढ़ते हैं — अधिक छात्र, बेहतर डेटा",
                    es: "Los 20 estudiantes estudian CON música — cuantos más estudiantes, mejores datos",



                },
                emoji: '🎵×20',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Without a control group (no-music students), there is nothing to COMPARE to. How do we know music made a difference?",
                            hi: "नियंत्रण समूह (बिना संगीत वाले छात्र) के बिना, तुलना करने के लिए कुछ नहीं है। हम कैसे जानेंगे कि संगीत ने अंतर डाला?",
                            es: "Sin un grupo de control (estudiantes sin música), no hay nada con qué COMPARAR. ¿Cómo sabemos que la música hizo la diferencia?",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "A hypothesis tests a DIFFERENCE. To see if music helps, you need both: 'with music' and 'without music' results.",
                            hi: "एक परिकल्पना एक अंतर परखती है। यह देखने के लिए कि संगीत मदद करता है, तुम्हें दोनों चाहिए: 'संगीत के साथ' और 'संगीत के बिना' परिणाम।",
                            es: "Una hipótesis prueba una DIFERENCIA. Para ver si la música ayuda, necesitas ambos: resultados 'con música' y 'sin música'.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Split the group into control (no music) and experimental (with music) — that is how science tests predictions.",
                            hi: "समूह को नियंत्रण (बिना संगीत) और प्रयोगात्मक (संगीत के साथ) में विभाजित करो — इसी तरह विज्ञान भविष्यवाणियाँ परखता है।",
                            es: "Divide el grupo en control (sin música) y experimental (con música) — así prueba la ciencia las predicciones.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'c',
                action: {
                    en: "Let each student choose whether to use music or not — 20 free choices",
                    hi: "प्रत्येक छात्र को चुनने दो कि संगीत का उपयोग करना है या नहीं — 20 स्वतंत्र विकल्प",
                    es: "Dejar que cada estudiante elija si usar música o no — 20 elecciones libres",



                },
                emoji: '🙋',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "This introduces 'selection bias': students who prefer music may already be different from those who prefer silence. The groups are not comparable.",
                            hi: "यह 'चयन पूर्वाग्रह' लाता है: संगीत पसंद करने वाले छात्र शायद शांति पसंद करने वालों से पहले से अलग हों। समूह तुलनीय नहीं हैं।",
                            es: "Esto introduce 'sesgo de selección': los estudiantes que prefieren música pueden ya ser diferentes de los que prefieren silencio. Los grupos no son comparables.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "For a fair test, students should be RANDOMLY assigned to groups — not self-selected. Random assignment removes pre-existing differences.",
                            hi: "उचित परीक्षण के लिए, छात्रों को यादृच्छिक रूप से समूहों में सौंपा जाना चाहिए — स्वयं चयनित नहीं। यादृच्छिक सौंपना पूर्व-मौजूद अंतरों को हटाता है।",
                            es: "Para una prueba justa, los estudiantes deben ser asignados ALEATORIAMENTE a grupos — no por autoselección. La asignación aleatoria elimina diferencias preexistentes.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Best design: randomly assign 10 to music group, 10 to silence group. Then compare scores. That is the gold standard.",
                            hi: "सबसे अच्छा डिज़ाइन: यादृच्छिक रूप से 10 को संगीत समूह में, 10 को शांति समूह में सौंपो। फिर अंकों की तुलना करो। यह स्वर्ण मानक है।",
                            es: "Mejor diseño: asignar aleatoriamente 10 al grupo de música, 10 al de silencio. Luego comparar puntajes. Ese es el estándar de oro.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
            {
                id: 'd',
                action: {
                    en: "Survey students afterward to ask if they felt music helped their memory",
                    hi: "बाद में छात्रों से सर्वेक्षण करो कि क्या उन्हें लगा संगीत ने उनकी याददाश्त में मदद की",
                    es: "Encuestar a los estudiantes después para preguntarles si sintieron que la música ayudó a su memoria",



                },
                emoji: '📋',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Surveys capture opinions, not measurements. Students may BELIEVE music helped even if their scores do not show it.",
                            hi: "सर्वेक्षण राय कैप्चर करते हैं, माप नहीं। छात्रों को लग सकता है कि संगीत ने मदद की, भले ही उनके अंक यह न दिखाएं।",
                            es: "Las encuestas capturan opiniones, no mediciones. Los estudiantes pueden CREER que la música ayudó aunque sus notas no lo demuestren.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Science needs OBJECTIVE measurements (test scores), not just what people feel. This is the difference between subjective and objective evidence.",
                            hi: "विज्ञान को वस्तुनिष्ठ माप (परीक्षण अंक) चाहिए, केवल लोगों की भावना नहीं। यह व्यक्तिपरक और वस्तुनिष्ठ सबूत के बीच का अंतर है।",
                            es: "La ciencia necesita mediciones OBJETIVAS (puntajes de prueba), no solo lo que la gente siente. Esta es la diferencia entre evidencia subjetiva y objetiva.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Better: measure actual memory test scores with vs. without music. Compare the numbers — that is testable data.",
                            hi: "बेहतर: संगीत के साथ और बिना संगीत के वास्तविक स्मृति परीक्षण अंक मापो। संख्याओं की तुलना करो — यह परखने योग्य डेटा है।",
                            es: "Mejor: medir puntajes reales de prueba de memoria con vs. sin música. Comparar los números — esos son datos comprobables.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-812-003",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on kitchen science experiment. The rule is clear and one clue is true.", hi: "एक बच्चा kitchen science experiment पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en kitchen science experiment. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for kitchen science experiment.", hi: "यही kitchen science experiment के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para kitchen science experiment." },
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
                        text: { en: "That gives the most reasonable answer for kitchen science experiment.", hi: "यही kitchen science experiment के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para kitchen science experiment." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-812-004",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on sports performance. The rule is clear and one clue is true.", hi: "एक बच्चा sports performance पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en sports performance. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for sports performance.", hi: "यही sports performance के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para sports performance." },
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
                        text: { en: "That gives the most reasonable answer for sports performance.", hi: "यही sports performance के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para sports performance." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-812-005",
        ageBand: "8-12",
        difficulty: "easy",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on environmental observation. The rule is clear and one clue is true.", hi: "एक बच्चा environmental observation पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en environmental observation. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for environmental observation.", hi: "यही environmental observation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para environmental observation." },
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
                        text: { en: "That gives the most reasonable answer for environmental observation.", hi: "यही environmental observation के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para environmental observation." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // ── Ages 11-13 — Multi-variable hypotheses, null hypothesis ──────────────
    // Q1/5 — LOGIC_HYPOTHESIS 11-13 (ageBand '8-12', difficulty 'hard')
    {
        id: 'ld-hyp-812-003',
        ageBand: '8-12',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_HYPOTHESIS',
        domain: {
            primary: 'science',
            secondary: ['critical-thinking'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['hypothesis-refinement', 'confound-identification'],
                emotional: [],
                logical: ['null-hypothesis', 'alternative-hypothesis'],
                mathematical: ['data-interpretation'],
                scientific: ['experimental-design', 'variable-control'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['science'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "A researcher hypothesises: 'Students who eat breakfast score higher on tests.' She runs the experiment and finds: breakfast-eaters scored 68% on average; non-breakfast-eaters scored 65% on average. Is this enough to support the hypothesis?",
                hi: "एक शोधकर्ता परिकल्पना करती है: 'जो छात्र नाश्ता करते हैं वे परीक्षणों में अधिक अंक पाते हैं।' वह प्रयोग चलाती है और पाती है: नाश्ता खाने वालों ने औसतन 68% अंक पाए; बिना नाश्ते वालों ने औसतन 65% अंक पाए। क्या यह परिकल्पना का समर्थन करने के लिए पर्याप्त है?",
                es: "Una investigadora hipotetiza: 'Los estudiantes que desayunan obtienen puntajes más altos en las pruebas.' Ejecuta el experimento y encuentra: los que desayunan promediaron 68%; los que no desayunan promediaron 65%. ¿Es esto suficiente para apoyar la hipótesis?",



            },
            visualAssets: {
                background: 'bg/indoor/school/corridor',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: ['obj/school/notebook_blue'],
            },
        },
        challenge: {
            en: "How confident should the researcher be that breakfast CAUSES higher scores? What questions still need to be answered?",
            hi: "शोधकर्ता को कितना आश्वस्त होना चाहिए कि नाश्ता अधिक अंकों का कारण बनता है? कौन से प्रश्नों का उत्तर अभी भी देना है?",
            es: "¿Qué tan segura debe estar la investigadora de que el desayuno CAUSA puntajes más altos? ¿Qué preguntas aún necesitan responderse?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "What is the difference between 'the results support the hypothesis' and 'the hypothesis is proven'?",
                        hi: "'परिणाम परिकल्पना का समर्थन करते हैं' और 'परिकल्पना सिद्ध हो गई' में क्या अंतर है?",
                        es: "¿Cuál es la diferencia entre 'los resultados apoyan la hipótesis' y 'la hipótesis está probada'?",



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
                    en: "Somewhat confident — the 3% difference is consistent with the hypothesis, but may not be statistically significant; confounds also possible",
                    hi: "कुछ हद तक आश्वस्त — 3% का अंतर परिकल्पना के अनुरूप है, लेकिन सांख्यिकीय रूप से महत्वपूर्ण नहीं हो सकता; भ्रमित करने वाले चर भी संभव हैं",
                    es: "Algo segura — la diferencia del 3% es consistente con la hipótesis, pero puede no ser estadísticamente significativa; los factores de confusión también son posibles",



                },
                emoji: '📊🤔',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Nuanced thinking! 3% could be meaningful OR it could just be random variation. Statistical tests are needed to know.",
                            hi: "सूक्ष्म सोच! 3% सार्थक हो सकता है या यह केवल यादृच्छिक भिन्नता हो सकती है। जानने के लिए सांख्यिकीय परीक्षण आवश्यक हैं।",
                            es: "¡Pensamiento sutil! El 3% podría ser significativo O podría ser solo variación aleatoria. Se necesitan pruebas estadísticas para saberlo.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "Also, breakfast-eaters might differ in other ways (sleep, family income, overall health). These confounders could explain the difference.",
                            hi: "साथ ही, नाश्ता खाने वाले अन्य तरीकों से अलग हो सकते हैं (नींद, पारिवारिक आय, समग्र स्वास्थ्य)। ये भ्रमित करने वाले चर अंतर की व्याख्या कर सकते हैं।",
                            es: "Además, los que desayunan podrían diferir en otras formas (sueño, ingresos familiares, salud general). Estos factores de confusión podrían explicar la diferencia.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Good science: 'Results are consistent with the hypothesis but not conclusive. Further controlled studies are needed.'",
                            hi: "अच्छा विज्ञान: 'परिणाम परिकल्पना के अनुरूप हैं लेकिन निर्णायक नहीं हैं। आगे के नियंत्रित अध्ययन आवश्यक हैं।'",
                            es: "Buena ciencia: 'Los resultados son consistentes con la hipótesis pero no son concluyentes. Se necesitan más estudios controlados.'",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "Very confident — the data clearly supports the hypothesis; breakfast causes higher scores",
                    hi: "बहुत आश्वस्त — डेटा स्पष्ट रूप से परिकल्पना का समर्थन करता है; नाश्ता अधिक अंकों का कारण बनता है",
                    es: "Muy segura — los datos apoyan claramente la hipótesis; el desayuno causa puntajes más altos",



                },
                emoji: '✅100%',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "The results are CONSISTENT with the hypothesis — but 'consistent with' is not the same as 'proves'. More analysis is needed.",
                            hi: "परिणाम परिकल्पना के अनुरूप हैं — लेकिन 'अनुरूप' 'सिद्ध' के समान नहीं है। अधिक विश्लेषण आवश्यक है।",
                            es: "Los resultados son CONSISTENTES con la hipótesis — pero 'consistente con' no es lo mismo que 'prueba'. Se necesita más análisis.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "Is 3% a large enough difference? It might be within normal score variation. Sample size matters too.",
                            hi: "क्या 3% पर्याप्त बड़ा अंतर है? यह सामान्य अंक भिन्नता के भीतर हो सकता है। नमूना आकार भी मायने रखता है।",
                            es: "¿Es el 3% una diferencia lo suficientemente grande? Podría estar dentro de la variación normal de puntajes. El tamaño de la muestra también importa.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "Science uses 'p-values' to determine if results are statistically significant. Without that, we say 'suggests' not 'proves'.",
                            hi: "विज्ञान 'p-values' का उपयोग यह निर्धारित करने के लिए करता है कि परिणाम सांख्यिकीय रूप से महत्वपूर्ण हैं या नहीं। उसके बिना, हम 'सुझाव देता है' कहते हैं, 'सिद्ध करता है' नहीं।",
                            es: "La ciencia usa 'valores p' para determinar si los resultados son estadísticamente significativos. Sin eso, decimos 'sugiere' no 'prueba'.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-812-002",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on multi-variable biology experiment. The rule is clear and one clue is true.", hi: "एक बच्चा multi-variable biology experiment पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en multi-variable biology experiment. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for multi-variable biology experiment.", hi: "यही multi-variable biology experiment के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para multi-variable biology experiment." },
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
                        text: { en: "That gives the most reasonable answer for multi-variable biology experiment.", hi: "यही multi-variable biology experiment के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para multi-variable biology experiment." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-812-003",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on social science hypothesis. The rule is clear and one clue is true.", hi: "एक बच्चा social science hypothesis पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en social science hypothesis. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for social science hypothesis.", hi: "यही social science hypothesis के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para social science hypothesis." },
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
                        text: { en: "That gives the most reasonable answer for social science hypothesis.", hi: "यही social science hypothesis के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para social science hypothesis." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-812-004",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on null hypothesis reversal. The rule is clear and one clue is true.", hi: "एक बच्चा null hypothesis reversal पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en null hypothesis reversal. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for null hypothesis reversal.", hi: "यही null hypothesis reversal के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para null hypothesis reversal." },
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
                        text: { en: "That gives the most reasonable answer for null hypothesis reversal.", hi: "यही null hypothesis reversal के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para null hypothesis reversal." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-812-005",
        ageBand: "8-12",
        difficulty: "medium",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on designing a psychology study. The rule is clear and one clue is true.", hi: "एक बच्चा designing a psychology study पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en designing a psychology study. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for designing a psychology study.", hi: "यही designing a psychology study के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para designing a psychology study." },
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
                        text: { en: "That gives the most reasonable answer for designing a psychology study.", hi: "यही designing a psychology study के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para designing a psychology study." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    // ── Ages 14-17 — Advanced hypothesis, null hypothesis, p-values ──────────
    // Q1/5 — LOGIC_HYPOTHESIS 14-17
    {
        id: 'ld-hyp-1215-001',
        ageBand: '12-15',
        difficulty: 'hard',
        mainSkill: 'LOGIC',
        subSkill: 'LOGIC_HYPOTHESIS',
        domain: {
            primary: 'science',
            secondary: ['critical-thinking'],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ['null-hypothesis', 'falsifiability', 'replication'],
                emotional: [],
                logical: ['statistical-significance', 'type-i-error'],
                mathematical: ['statistics-advanced'],
                scientific: ['peer-review', 'scientific-consensus'],
                linguistic: [],
            },
        },
        tokenConfig: {
            earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
            domainMultiplier: DOMAINS['science'].tokenMultiplier,
        },
        scenario: {
            text: {
                en: "A pharmaceutical company runs a drug trial. The null hypothesis is: 'The drug has no effect.' Results show the drug worked better in 55% of cases vs. 50% for placebo (p = 0.04). Should the drug be approved?",
                hi: "एक दवा कंपनी दवा परीक्षण चलाती है। शून्य परिकल्पना है: 'दवा का कोई प्रभाव नहीं है।' परिणाम दिखाते हैं दवा 55% मामलों में बेहतर काम किया बनाम प्लेसबो के लिए 50% (p = 0.04)। क्या दवा को मंजूरी मिलनी चाहिए?",
                es: "Una compañía farmacéutica realiza un ensayo de medicamento. La hipótesis nula es: 'El medicamento no tiene efecto.' Los resultados muestran que el medicamento funcionó mejor en el 55% de los casos vs. 50% para el placebo (p = 0,04). ¿Debería aprobarse el medicamento?",



            },
            visualAssets: {
                background: 'bg/indoor/library',
                characters: { main: 'char/humans/emotions/child_thinking' },
                objects: [],
            },
        },
        challenge: {
            en: "What does p = 0.04 mean, and is this result strong enough to approve the drug?",
            hi: "p = 0.04 का क्या मतलब है, और क्या यह परिणाम दवा को मंजूर करने के लिए पर्याप्त मजबूत है?",
            es: "¿Qué significa p = 0,04 y es este resultado suficientemente sólido para aprobar el medicamento?",



        },
        rationalePrompt: { enabled: true, soft: true },
        reflectionGate: {
            triggersAfter: 3,
            questions: [
                {
                    text: {
                        en: "If the significance threshold is p < 0.05, the result qualifies as significant. But what if the drug has side effects? Does significance = good enough?",
                        hi: "अगर महत्व सीमा p < 0.05 है, तो परिणाम महत्वपूर्ण होता है। लेकिन अगर दवा के दुष्प्रभाव हैं? क्या महत्व = पर्याप्त अच्छा है?",
                        es: "Si el umbral de significancia es p < 0,05, el resultado califica como significativo. ¿Pero qué si el medicamento tiene efectos secundarios? ¿Significa significancia = suficientemente bueno?",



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
                    en: "p = 0.04 means only a 4% chance the result is random. The null hypothesis can be rejected — but the 5% improvement is modest; safety data also needed",
                    hi: "p = 0.04 का मतलब है केवल 4% संभावना कि परिणाम यादृच्छिक है। शून्य परिकल्पना को अस्वीकार किया जा सकता है — लेकिन 5% सुधार मामूली है; सुरक्षा डेटा भी चाहिए",
                    es: "p = 0,04 significa solo un 4% de posibilidad de que el resultado sea aleatorio. La hipótesis nula puede rechazarse — pero la mejora del 5% es modesta; también se necesitan datos de seguridad",



                },
                emoji: '💊📊',
                outcome: 'optimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Sharp! p = 0.04 is below the standard 0.05 threshold — statistically significant. But 'significant' ≠ 'large effect'.",
                            hi: "तेज़! p = 0.04 मानक 0.05 सीमा से नीचे है — सांख्यिकीय रूप से महत्वपूर्ण। लेकिन 'महत्वपूर्ण' ≠ 'बड़ा प्रभाव'।",
                            es: "¡Agudo! p = 0,04 está por debajo del umbral estándar de 0,05 — estadísticamente significativo. Pero 'significativo' ≠ 'gran efecto'.",



                        },
                        visual: 'vfx/insight',
                        sound: 'sfx/aha',
                    },
                    step2: {
                        text: {
                            en: "A drug that helps 55% vs. 50% is only 5% better than a sugar pill. This might not justify approval, especially if side effects exist.",
                            hi: "एक दवा जो 55% बनाम 50% मदद करती है वह एक चीनी की गोली से केवल 5% बेहतर है। यह मंजूरी को उचित नहीं ठहरा सकती, खासकर अगर दुष्प्रभाव हों।",
                            es: "Un medicamento que ayuda al 55% vs. 50% es solo un 5% mejor que una pastilla de azúcar. Esto puede no justificar la aprobación, especialmente si hay efectos secundarios.",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/insight',
                    },
                    step3: {
                        text: {
                            en: "Statistical significance and CLINICAL significance are different! Science requires both the statistics AND the real-world impact evaluation.",
                            hi: "सांख्यिकीय महत्व और नैदानिक महत्व अलग-अलग हैं! विज्ञान को सांख्यिकी और वास्तविक दुनिया के प्रभाव मूल्यांकन दोनों की आवश्यकता है।",
                            es: "¡La significancia estadística y la CLÍNICA son diferentes! La ciencia requiere tanto la estadística como la evaluación del impacto en el mundo real.",



                        },
                        visual: 'vfx/detective',
                        sound: 'sfx/complete',
                    },
                },
            },
            {
                id: 'b',
                action: {
                    en: "The drug should be approved — p < 0.05 is the standard for significance, and the result meets it",
                    hi: "दवा को मंजूरी मिलनी चाहिए — p < 0.05 महत्व के लिए मानक है, और परिणाम इसे पूरा करता है",
                    es: "El medicamento debería aprobarse — p < 0,05 es el estándar de significancia, y el resultado lo cumple",



                },
                emoji: '✅💊',
                outcome: 'suboptimal',
                attemptResult: {
                    step1: {
                        text: {
                            en: "Meeting the p < 0.05 threshold is necessary but not sufficient for drug approval. Effect size, safety, and replication are also required.",
                            hi: "p < 0.05 सीमा को पूरा करना दवा की मंजूरी के लिए आवश्यक है लेकिन पर्याप्त नहीं है। प्रभाव आकार, सुरक्षा और प्रतिकृति भी आवश्यक हैं।",
                            es: "Cumplir el umbral p < 0,05 es necesario pero no suficiente para la aprobación de medicamentos. También se requieren el tamaño del efecto, la seguridad y la replicación.",



                        },
                        visual: 'vfx/think',
                        sound: 'sfx/think',
                    },
                    step2: {
                        text: {
                            en: "A 5% improvement may be too small to justify risks if the drug has side effects. Medical decisions need CLINICAL significance, not just statistical.",
                            hi: "5% सुधार अगर दवा के दुष्प्रभाव हों तो जोखिम को उचित ठहराने के लिए बहुत कम हो सकता है। चिकित्सा निर्णयों को नैदानिक महत्व चाहिए, न केवल सांख्यिकीय।",
                            es: "Una mejora del 5% puede ser demasiado pequeña para justificar los riesgos si el medicamento tiene efectos secundarios. Las decisiones médicas necesitan significancia CLÍNICA, no solo estadística.",



                        },
                        visual: 'vfx/compare',
                        sound: 'sfx/compare',
                    },
                    step3: {
                        text: {
                            en: "p-values tell us: 'Is this result likely real or random?' They do NOT tell us: 'Is this result large enough to matter?'",
                            hi: "p-values हमें बताते हैं: 'क्या यह परिणाम वास्तविक है या यादृच्छिक?' वे हमें नहीं बताते: 'क्या यह परिणाम महत्व देने के लिए पर्याप्त बड़ा है?'",
                            es: "Los valores p nos dicen: '¿Es probable que este resultado sea real o aleatorio?' NO nos dicen: '¿Es este resultado lo suficientemente grande para importar?'",



                        },
                        visual: 'vfx/lightbulb',
                        sound: 'sfx/aha',
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-1215-002",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on climate change hypothesis and evidence. The rule is clear and one clue is true.", hi: "एक बच्चा climate change hypothesis and evidence पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en climate change hypothesis and evidence. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for climate change hypothesis and evidence.", hi: "यही climate change hypothesis and evidence के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para climate change hypothesis and evidence." },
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
                        text: { en: "That gives the most reasonable answer for climate change hypothesis and evidence.", hi: "यही climate change hypothesis and evidence के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para climate change hypothesis and evidence." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-1215-003",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on psychology replication crisis. The rule is clear and one clue is true.", hi: "एक बच्चा psychology replication crisis पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en psychology replication crisis. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for psychology replication crisis.", hi: "यही psychology replication crisis के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para psychology replication crisis." },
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
                        text: { en: "That gives the most reasonable answer for psychology replication crisis.", hi: "यही psychology replication crisis के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para psychology replication crisis." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-1215-004",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on economics hypothesis and natural experiments. The rule is clear and one clue is true.", hi: "एक बच्चा economics hypothesis and natural experiments पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en economics hypothesis and natural experiments. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for economics hypothesis and natural experiments.", hi: "यही economics hypothesis and natural experiments के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para economics hypothesis and natural experiments." },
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
                        text: { en: "That gives the most reasonable answer for economics hypothesis and natural experiments.", hi: "यही economics hypothesis and natural experiments के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para economics hypothesis and natural experiments." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
    {
        id: "ld-hyp-1215-005",
        ageBand: "12-15",
        difficulty: "hard",
        mainSkill: 'LOGIC',
        subSkill: "LOGIC_HYPOTHESIS",
        domain: {
            primary: 'critical-thinking',
            secondary: [],
            curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
            skills: {
                cognitive: ["scientific-thinking"],
                emotional: [],
                logical: ["testable-guess"],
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
            text: { en: "A child is working on AI model hypotheses and test accuracy. The rule is clear and one clue is true.", hi: "एक बच्चा AI model hypotheses and test accuracy पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।", es: "Un niño trabaja en AI model hypotheses and test accuracy. La regla es clara y una pista es verdadera." },
            visualAssets: {
                background: "bg/indoor/lab/science_lab",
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
                    text: { en: "How does testable guess help you choose the answer?", hi: "testable guess तुम्हें उत्तर चुनने में कैसे मदद करता है?", es: "¿Cómo te ayuda testable guess a elegir la respuesta?" },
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
                        text: { en: "First, notice the rule in this testable guess question.", hi: "पहले, इस testable guess प्रश्न में नियम को ध्यान से देखो।", es: "Primero, observa la regla en esta pregunta de testable guess." },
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
                        text: { en: "That gives the most reasonable answer for AI model hypotheses and test accuracy.", hi: "यही AI model hypotheses and test accuracy के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para AI model hypotheses and test accuracy." },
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
                        text: { en: "That gives the most reasonable answer for AI model hypotheses and test accuracy.", hi: "यही AI model hypotheses and test accuracy के लिए सबसे उचित उत्तर देता है।", es: "Eso da la respuesta más razonable para AI model hypotheses and test accuracy." },
                        visual: "vfx/detective",
                        sound: "sfx/complete",
                    },
                },
            },
        ],
    },
];

export const logicHypothesisQuestions = applyScenarioLocaleOverrides(
  baseLogicHypothesisQuestions,
  logicHypothesisQuestionsLocaleOverrides,
);

export default logicHypothesisQuestions;
