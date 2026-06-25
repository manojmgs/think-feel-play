/** Focus Arena — Flexibility challenges. */
import type { ExecChallenge } from '../types/core';

export const flexibilityChallenges: ExecChallenge[] = [
  {
    id: 'fa-flx-5-7-s1-q1',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set1', setIndex: 1,
    prompt: { en: 'Sort by COLOUR. Now — switch! Sort by SHAPE instead.', hi: 'रंग के हिसाब से छाँटो। अब — बदलो! आकार के हिसाब से छाँटो।', es: 'Ordena por COLOR. Ahora — ¡cambia! Ordena por FORMA.' },
    timeBoxMs: 90_000, requiredSteps: 2,
  },
  {
    id: 'fa-flx-5-7-s1-q2',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set1', setIndex: 2,
    prompt: { en: 'The cat won\'t come down from the tree. Plan A didn\'t work. Try a totally NEW way.', hi: 'बिल्ली पेड़ से नीचे नहीं आ रही। पहली योजना से काम नहीं बना। अब बिल्कुल नया तरीका सोचो।', es: 'El gato no baja del árbol. El Plan A no funcionó. Prueba algo TOTALMENTE distinto.' },
    timeBoxMs: 120_000, requiredSteps: 1,
  },
  {
    id: 'fa-flx-5-7-s1-q3',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set1', setIndex: 3,
    prompt: { en: 'You always brush your teeth before bed. Today the rule is — brush AFTER pyjamas. Switch!', hi: 'तुम हमेशा सोने से पहले दाँत साफ़ करते हो। आज नियम है — पजामा पहनकर साफ़ करो। बदलो!', es: 'Siempre te cepillas antes de dormir. Hoy la regla es — cepilla DESPUÉS del pijama. ¡Cambia!' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-flx-5-7-s1-q4',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set1', setIndex: 4,
    prompt: { en: 'Match by ANIMAL. Now — match by SOUND they make instead.', hi: 'जानवर के हिसाब से मिलाओ। अब आवाज़ के हिसाब से मिलाओ।', es: 'Empareja por ANIMAL. Ahora — empareja por SONIDO que hacen.' },
    timeBoxMs: 90_000, requiredSteps: 2,
  },
  {
    id: 'fa-flx-5-7-s1-q5',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set1', setIndex: 5,
    prompt: { en: 'You wanted to play outside but it\'s raining. What\'s a fun INDOOR plan?', hi: 'तुम बाहर खेलना चाहते थे पर बारिश हो रही है। घर के अंदर मज़ेदार क्या करोगे?', es: 'Querías jugar afuera pero llueve. ¿Qué plan ADENTRO es divertido?' },
    timeBoxMs: 90_000, requiredSteps: 1,
  },
  // ── Set 2: "Change the Rules" ───────────────────────────────────────────────
  {
    id: 'fa-flx-5-7-s2-q1',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set2', setIndex: 1,
    prompt: { en: 'Draw circles. Now — switch to drawing SQUARES. Can you change right away?', hi: 'गोले बनाओ। अब — चौकोर बनाओ। तुरंत बदल सकते हो?', es: 'Dibuja círculos. Ahora — cambia a CUADRADOS. ¿Puedes cambiar de inmediato?' },
    timeBoxMs: 60_000, requiredSteps: 2,
  },
  {
    id: 'fa-flx-5-7-s2-q2',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set2', setIndex: 2,
    prompt: { en: 'You were building a tall tower. Now make it WIDE instead. What changes?', hi: 'ऊँचा टॉवर बना रहे थे। अब चौड़ा बनाओ। क्या बदलेगा?', es: 'Estabas haciendo una torre alta. Ahora hazla ANCHA. ¿Qué cambia?' },
    timeBoxMs: 90_000, requiredSteps: 1,
  },
  {
    id: 'fa-flx-5-7-s2-q3',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set2', setIndex: 3,
    prompt: { en: 'Say "day" when you see MOON. Say "night" when you see SUN. Switch the rule!', hi: 'चाँद देखो तो "दिन" कहो। सूरज देखो तो "रात"। नियम पलटो!', es: 'Di "día" cuando veas LUNA. Di "noche" cuando veas SOL. ¡Invierte la regla!' },
    timeBoxMs: 60_000, requiredSteps: 5,
  },
  {
    id: 'fa-flx-5-7-s2-q4',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set2', setIndex: 4,
    prompt: { en: 'You usually walk to school. Today the road is blocked. What is a different way?', hi: 'तुम स्कूल पैदल जाते हो। आज रास्ता बंद है। दूसरा रास्ता क्या?', es: 'Normalmente caminas al colegio. Hoy el camino está bloqueado. ¿Cuál es otra ruta?' },
    timeBoxMs: 90_000, requiredSteps: 1,
  },
  {
    id: 'fa-flx-5-7-s2-q5',
    subSkill: 'EXEC_FLEXIBILITY', ageBand: '6-7',
    setId: 'fa-flexibility-5-7-set2', setIndex: 5,
    prompt: { en: 'Count forward: 1, 2, 3. Now count BACKWARDS: 10, 9, 8. Switch!', hi: 'आगे गिनो: 1, 2, 3। अब उल्टा: 10, 9, 8। बदलो!', es: 'Cuenta adelante: 1, 2, 3. Ahora al REVÉS: 10, 9, 8. ¡Cambia!' },
    timeBoxMs: 60_000, requiredSteps: 2,
  },
  // ── TODO: sets 3..5 for 5-7; bands 8-10..14-17
];


