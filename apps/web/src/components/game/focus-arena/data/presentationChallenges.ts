/** Focus Arena — Presentation challenges. */
import type { ExecChallenge } from '../types/core';

export const presentationChallenges: ExecChallenge[] = [
  {
    id: 'fa-pre-8-10-s1-q1',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set1', setIndex: 1,
    prompt: { en: 'Your project is done. Tell me in 3 sentences: what it does, why you made it, what you learned.', hi: 'तुम्हारा प्रोजेक्ट तैयार है। 3 वाक्यों में बताओ: क्या करता है, क्यों बनाया, क्या सीखा।', es: 'Tu proyecto está listo. Dime en 3 frases: qué hace, por qué lo hiciste, qué aprendiste.' },
    timeBoxMs: 120_000, requiredSteps: 3,
  },
  {
    id: 'fa-pre-8-10-s1-q2',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set1', setIndex: 2,
    prompt: { en: '60-second demo for a friend. Pick ONE cool thing to show first — why that one?', hi: 'दोस्त के लिए 60-सेकंड डेमो। पहले एक रोचक चीज़ चुनो — वह क्यों?', es: 'Demo de 60 segundos para un amigo. Elige UNA cosa genial para mostrar primero — ¿por qué esa?' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-pre-8-10-s1-q3',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set1', setIndex: 3,
    prompt: { en: 'Explain your idea to a 5-year-old. Now to a teacher. What changes?', hi: 'अपना विचार 5 साल के बच्चे को समझाओ। फिर शिक्षक को। क्या बदलता है?', es: 'Explica tu idea a un niño de 5 años. Ahora a un maestro. ¿Qué cambia?' },
    timeBoxMs: 180_000, requiredSteps: 2,
  },
  {
    id: 'fa-pre-8-10-s1-q4',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set1', setIndex: 4,
    prompt: { en: 'Give your project a one-line title that makes someone curious. Try 3 versions.', hi: 'अपने प्रोजेक्ट को एक पंक्ति का शीर्षक दो जो जिज्ञासा जगाए। 3 रूप बनाओ।', es: 'Dale a tu proyecto un título de una línea que despierte curiosidad. Prueba 3 versiones.' },
    timeBoxMs: 120_000, requiredSteps: 3,
  },
  {
    id: 'fa-pre-8-10-s1-q5',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set1', setIndex: 5,
    prompt: { en: 'Someone asks "but why?" after your demo. Have ONE good answer ready.', hi: 'डेमो के बाद कोई पूछे "पर क्यों?"। एक अच्छा जवाब तैयार रखो।', es: 'Alguien pregunta "¿pero por qué?" después de tu demo. Ten UNA buena respuesta lista.' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  // ── Set 2: "Pitch Practice" ─────────────────────────────────────────────────
  {
    id: 'fa-pre-8-10-s2-q1',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set2', setIndex: 1,
    prompt: { en: 'You made a poster about space. Tell a friend what it says in 2 sentences.', hi: 'तुमने अंतरिक्ष का पोस्टर बनाया। दोस्त को 2 वाक्यों में बताओ।', es: 'Hiciste un póster del espacio. Cuéntale a un amigo en 2 frases.' },
    timeBoxMs: 60_000, requiredSteps: 2,
  },
  {
    id: 'fa-pre-8-10-s2-q2',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set2', setIndex: 2,
    prompt: { en: 'Show your drawing. Start with WHY you drew it, then WHAT it shows.', hi: 'अपनी ड्राइंग दिखाओ। पहले बताओ क्यों बनाई, फिर क्या दिखाती है।', es: 'Muestra tu dibujo. Empieza con POR QUÉ lo dibujaste, luego QUÉ muestra.' },
    timeBoxMs: 90_000, requiredSteps: 2,
  },
  {
    id: 'fa-pre-8-10-s2-q3',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set2', setIndex: 3,
    prompt: { en: 'Your friend asks 3 questions about your project. Answer each one clearly.', hi: 'दोस्त ने तुम्हारे प्रोजेक्ट पर 3 सवाल पूछे। हर एक का साफ़ जवाब दो।', es: 'Tu amigo hace 3 preguntas sobre tu proyecto. Responde cada una claramente.' },
    timeBoxMs: 120_000, requiredSteps: 3,
  },
  {
    id: 'fa-pre-8-10-s2-q4',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set2', setIndex: 4,
    prompt: { en: 'Record a 30-second voice note about what you built. What\'s most important to say?', hi: '30-सेकंड का वॉइस नोट बनाओ। सबसे ज़रूरी बात क्या कहोगे?', es: 'Graba una nota de voz de 30 segundos. ¿Qué es lo más importante que dirías?' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-pre-8-10-s2-q5',
    subSkill: 'EXEC_PRESENTATION', ageBand: '8-10',
    setId: 'fa-presentation-8-10-set2', setIndex: 5,
    prompt: { en: 'Name your project. Try 3 different titles. Which one makes people curious?', hi: 'प्रोजेक्ट का नाम रखो। 3 अलग शीर्षक बनाओ। कौन सा जिज्ञासा जगाता है?', es: 'Ponle nombre a tu proyecto. Prueba 3 títulos. ¿Cuál despierta curiosidad?' },
    timeBoxMs: 90_000, requiredSteps: 3,
  },
  // ── TODO: sets 3..5 for 8-10; bands 11-13, 14-17
];

