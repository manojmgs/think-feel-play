/** Focus Arena — Completion challenges. */
import type { ExecChallenge } from '../types/core';

export const completionChallenges: ExecChallenge[] = [
  {
    id: 'fa-com-5-7-s1-q1',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set1', setIndex: 1,
    prompt: { en: 'You started colouring this page. Finish JUST this one before switching.', hi: 'तुमने यह पन्ना रंगना शुरू किया। दूसरा शुरू करने से पहले यह पूरा करो।', es: 'Empezaste a colorear esta página. Termina SOLO esta antes de cambiar.' },
    timeBoxMs: 300_000, requiredSteps: 1,
  },
  {
    id: 'fa-com-5-7-s1-q2',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set1', setIndex: 2,
    prompt: { en: 'Build a 5-block tower. Don\'t stop until block 5 is on top.', hi: '5 ब्लॉक का टॉवर बनाओ। 5वाँ ब्लॉक ऊपर लगने तक मत रुको।', es: 'Construye una torre de 5 bloques. No pares hasta que el 5to esté arriba.' },
    timeBoxMs: 120_000, requiredSteps: 5,
  },
  {
    id: 'fa-com-5-7-s1-q3',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set1', setIndex: 3,
    prompt: { en: 'Read this 3-page mini-book. Tap "done" only after the last page.', hi: 'यह 3-पन्नों की किताब पढ़ो। आख़िरी पन्ने के बाद ही "हो गया" दबाओ।', es: 'Lee este mini-libro de 3 páginas. Toca "listo" solo al terminar.' },
    timeBoxMs: 240_000, requiredSteps: 3,
  },
  {
    id: 'fa-com-5-7-s1-q4',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set1', setIndex: 4,
    prompt: { en: 'Plant the seed. Then water. Then put it in the sun. All 3 steps!', hi: 'बीज बोओ। फिर पानी। फिर धूप में रखो। तीनों कदम!', es: 'Planta la semilla. Riega. Ponla al sol. ¡Los 3 pasos!' },
    timeBoxMs: 180_000, requiredSteps: 3,
  },
  {
    id: 'fa-com-5-7-s1-q5',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set1', setIndex: 5,
    prompt: { en: 'Sing the whole song from start to end. No stopping in the middle!', hi: 'पूरा गाना शुरू से अंत तक गाओ। बीच में मत रुको!', es: 'Canta toda la canción de principio a fin. ¡No te detengas en medio!' },
    timeBoxMs: 120_000, requiredSteps: 1,
  },
  // ── Set 2: "Finish What You Started" ────────────────────────────────────────
  {
    id: 'fa-com-5-7-s2-q1',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set2', setIndex: 1,
    prompt: { en: 'You have 4 puzzle pieces left. Put all 4 in before doing anything else.', hi: 'पहेली के 4 टुकड़े बचे हैं। कुछ भी करने से पहले चारों लगाओ।', es: 'Quedan 4 piezas del rompecabezas. Coloca las 4 antes de hacer otra cosa.' },
    timeBoxMs: 180_000, requiredSteps: 4,
  },
  {
    id: 'fa-com-5-7-s2-q2',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set2', setIndex: 2,
    prompt: { en: 'Wash your hands: soap, scrub, rinse, dry. All 4 steps — no skipping!', hi: 'हाथ धोओ: साबुन, रगड़ो, धोओ, सुखाओ। चारों कदम — कोई छोड़ना नहीं!', es: 'Lávate las manos: jabón, frota, enjuaga, seca. ¡Los 4 pasos — sin saltar!' },
    timeBoxMs: 120_000, requiredSteps: 4,
  },
  {
    id: 'fa-com-5-7-s2-q3',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set2', setIndex: 3,
    prompt: { en: 'You drew half a rainbow. Can you finish ALL the colours before stopping?', hi: 'तुमने आधा इंद्रधनुष बनाया। रुकने से पहले सब रंग पूरे कर सकते हो?', es: 'Dibujaste medio arcoíris. ¿Puedes terminar TODOS los colores antes de parar?' },
    timeBoxMs: 240_000, requiredSteps: 1,
  },
  {
    id: 'fa-com-5-7-s2-q4',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set2', setIndex: 4,
    prompt: { en: 'Help ant carry 5 crumbs home. One by one. Don\'t give up at crumb 3!', hi: 'चींटी को 5 टुकड़े घर ले जाने में मदद करो। एक-एक करके। तीसरे पर हार मत मानो!', es: 'Ayuda a la hormiga a llevar 5 migas a casa. Una a una. ¡No te rindas en la 3!' },
    timeBoxMs: 180_000, requiredSteps: 5,
  },
  {
    id: 'fa-com-5-7-s2-q5',
    subSkill: 'EXEC_COMPLETION', ageBand: '6-7',
    setId: 'fa-completion-5-7-set2', setIndex: 5,
    prompt: { en: 'Tell a story with a beginning, a middle, AND an end. All three!', hi: 'एक कहानी सुनाओ जिसमें शुरुआत, बीच और अंत हो। तीनों!', es: 'Cuenta una historia con inicio, medio Y final. ¡Los tres!' },
    timeBoxMs: 180_000, requiredSteps: 3,
  },
  // ── TODO: sets 3..5 for 5-7; bands 8-10..14-17
];

