/** Focus Arena — Time Mgmt challenges. */
import type { ExecChallenge } from '../types/core';

export const timeMgmtChallenges: ExecChallenge[] = [
  {
    id: 'fa-tim-8-10-s1-q1',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set1', setIndex: 1,
    prompt: { en: 'You have 30 minutes for 3 tasks: drawing, reading, snack. Slide the time bars to allocate.', hi: 'तुम्हारे पास 30 मिनट हैं 3 काम के लिए: चित्र, पढ़ाई, नाश्ता। समय बाँटो।', es: 'Tienes 30 minutos para 3 tareas: dibujar, leer, bocadillo. Distribuye el tiempo.' },
    timeBoxMs: 60_000, requiredSteps: 3,
  },
  {
    id: 'fa-tim-8-10-s1-q2',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set1', setIndex: 2,
    prompt: { en: 'You guessed homework would take 20 min. It took 35. What does that tell you?', hi: 'तुमने सोचा था होमवर्क 20 मिनट लगेगा। लगा 35। यह क्या बताता है?', es: 'Pensaste que la tarea tomaría 20 min. Tomó 35. ¿Qué te dice eso?' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-tim-8-10-s1-q3',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set1', setIndex: 3,
    prompt: { en: 'You have 1 hour after school. Plan it: rest, snack, homework, play. How many minutes for each?', hi: 'स्कूल के बाद 1 घंटा है। योजना बनाओ: आराम, नाश्ता, होमवर्क, खेल। हर एक के कितने मिनट?', es: 'Tienes 1 hora después de la escuela. Planea: descanso, bocadillo, tarea, juego. ¿Cuántos minutos para cada uno?' },
    timeBoxMs: 90_000, requiredSteps: 4,
  },
  {
    id: 'fa-tim-8-10-s1-q4',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set1', setIndex: 4,
    prompt: { en: 'Halfway through your 20-min task you\'re only 30% done. What do you do?', hi: '20-मिनट के काम के बीच में, तुम सिर्फ़ 30% कर पाए। क्या करोगे?', es: 'A mitad de tu tarea de 20 min sólo llevas 30%. ¿Qué haces?' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-tim-8-10-s1-q5',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set1', setIndex: 5,
    prompt: { en: 'You have 3 chores and 1 hour. Two take 20 min each, one takes 30. Make it fit!', hi: 'तुम्हारे पास 3 काम और 1 घंटा है। दो में 20-20 मिनट, एक में 30। फ़िट करो!', es: 'Tienes 3 quehaceres y 1 hora. Dos toman 20 min, uno 30. ¡Hazlo encajar!' },
    timeBoxMs: 90_000, requiredSteps: 1,
  },
  // ── Set 2: "Beat the Clock" ─────────────────────────────────────────────────
  {
    id: 'fa-tim-8-10-s2-q1',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set2', setIndex: 1,
    prompt: { en: 'Estimate: how long does brushing your teeth take? 1 min, 3 min, or 10 min?', hi: 'अनुमान लगाओ: दाँत साफ़ करने में कितना समय? 1 मिनट, 3 मिनट, या 10 मिनट?', es: '¿Cuánto tardas en cepillarte los dientes? ¿1 min, 3 min o 10 min?' },
    timeBoxMs: 30_000, requiredSteps: 1,
  },
  {
    id: 'fa-tim-8-10-s2-q2',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set2', setIndex: 2,
    prompt: { en: 'You have 45 min for: maths (20 min), science (15 min), snack (10 min). Does it fit?', hi: '45 मिनट हैं: गणित (20 मिनट), विज्ञान (15 मिनट), नाश्ता (10 मिनट)। फ़िट होगा?', es: 'Tienes 45 min para: mates (20 min), ciencias (15 min), bocadillo (10 min). ¿Cabe?' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-tim-8-10-s2-q3',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set2', setIndex: 3,
    prompt: { en: 'It\'s 3 PM. Football practice is at 4 PM. You need 15 min to get ready. When must you start getting ready?', hi: '3 बजे हैं। फुटबॉल 4 बजे है। तैयारी में 15 मिनट। कब शुरू करोगे?', es: 'Son las 3 PM. El fútbol es a las 4 PM. Necesitas 15 min para prepararte. ¿Cuándo empiezas?' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-tim-8-10-s2-q4',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set2', setIndex: 4,
    prompt: { en: 'You always think reading takes 10 min but it takes 25. How would you plan differently next time?', hi: 'पढ़ाई हमेशा 10 मिनट लगेगी सोचते हो, लगती है 25। अगली बार कैसे प्लान करोगे?', es: 'Siempre piensas que leer toma 10 min pero toma 25. ¿Cómo planearías diferente?' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-tim-8-10-s2-q5',
    subSkill: 'EXEC_TIME_MGMT', ageBand: '8-10',
    setId: 'fa-timemgmt-8-10-set2', setIndex: 5,
    prompt: { en: 'Race against your own estimate! Guess how long this puzzle takes, then try it. How close were you?', hi: 'अपने अनुमान से रेस करो! पहेली कितनी देर लगेगी अंदाज़ा लगाओ, फिर करो। कितने करीब थे?', es: '¡Compite contra tu propio cálculo! Adivina cuánto tarda este puzzle, luego inténtalo. ¿Qué tan cerca estuviste?' },
    timeBoxMs: 120_000, requiredSteps: 1,
  },
  // ── TODO: sets 3..5 for 8-10; bands 11-13, 14-17
];

