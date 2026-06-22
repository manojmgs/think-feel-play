/** Focus Arena — Inhibition challenges. */
import type { ExecChallenge } from '../types/core';

export const inhibitionChallenges: ExecChallenge[] = [
  {
    id: 'fa-inh-3-5-s1-q1',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set1', setIndex: 1,
    prompt: { en: 'Tap GREEN. Don\'t tap RED. Ready?', hi: 'हरा दबाओ। लाल मत दबाओ। तैयार?', es: 'Toca VERDE. No toques ROJO. ¿Listo?' },
    timeBoxMs: 60_000, requiredSteps: 5,
  },
  {
    id: 'fa-inh-3-5-s1-q2',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set1', setIndex: 2,
    prompt: { en: 'Wait for the BELL before you eat the cookie. Can you wait?', hi: 'घंटी बजने तक रुको, फिर बिस्किट खाओ। रुक सकते हो?', es: 'Espera la CAMPANA antes de comer la galleta. ¿Puedes esperar?' },
    timeBoxMs: 30_000, requiredSteps: 1,
  },
  {
    id: 'fa-inh-3-5-s1-q3',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set1', setIndex: 3,
    prompt: { en: 'Freeze when the music stops! Move when it plays.', hi: 'संगीत रुके तो रुक जाओ! बजे तो हिलो।', es: '¡Quédate quieto cuando pare la música! Muévete cuando suene.' },
    timeBoxMs: 90_000, requiredSteps: 3,
  },
  {
    id: 'fa-inh-3-5-s1-q4',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set1', setIndex: 4,
    prompt: { en: 'Whisper time. Speak softly even when excited. Try for 1 minute!', hi: 'फुसफुसाओ। उत्साहित होने पर भी धीरे बोलो। 1 मिनट कोशिश करो!', es: 'Hora de susurrar. Habla bajito incluso cuando estés emocionado. ¡Intenta 1 minuto!' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-inh-3-5-s1-q5',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set1', setIndex: 5,
    prompt: { en: 'Touch your nose only when I say "go". Not before!', hi: 'जब मैं "जाओ" कहूं तभी नाक छुओ। पहले नहीं!', es: 'Toca tu nariz solo cuando yo diga "ya". ¡Antes no!' },
    timeBoxMs: 30_000, requiredSteps: 1,
  },
  // ── Set 2: "Patience Games" ────────────────────────────────────────────────
  {
    id: 'fa-inh-3-5-s2-q1',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set2', setIndex: 1,
    prompt: { en: 'Clap when you hear "cat". DON\'T clap for "bat". Listen!', hi: '"बिल्ली" सुनो तो ताली बजाओ। "चमगादड़" पर नहीं। सुनो!', es: 'Aplaude cuando oigas "gato". NO aplaudas para "murciélago". ¡Escucha!' },
    timeBoxMs: 90_000, requiredSteps: 5,
  },
  {
    id: 'fa-inh-3-5-s2-q2',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set2', setIndex: 2,
    prompt: { en: 'The candy is on the table. Wait until Mama says "now" before you take it!', hi: 'टॉफ़ी मेज़ पर है। जब तक माँ "अब" न कहें, मत उठाओ!', es: 'El caramelo está en la mesa. ¡Espera hasta que Mamá diga "ahora"!' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-inh-3-5-s2-q3',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set2', setIndex: 3,
    prompt: { en: 'Simon says touch your head. Simon says touch your toes. Touch your ears — Simon DIDN\'T say!', hi: 'साइमन कहता है सिर छुओ। साइमन कहता है पैर छुओ। कान छुओ — साइमन ने नहीं कहा!', es: 'Simón dice toca tu cabeza. Simón dice toca tus pies. Toca tus orejas — ¡Simón NO dijo!' },
    timeBoxMs: 90_000, requiredSteps: 3,
  },
  {
    id: 'fa-inh-3-5-s2-q4',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set2', setIndex: 4,
    prompt: { en: 'A big shiny button appears. DON\'T press it for 30 seconds. You choose what to do!', hi: 'एक बड़ा चमकीला बटन दिखा। 30 सेकंड तक मत दबाओ!', es: '¡Aparece un botón grande y brillante! NO lo presiones por 30 segundos.' },
    timeBoxMs: 30_000, requiredSteps: 1,
  },
  {
    id: 'fa-inh-3-5-s2-q5',
    subSkill: 'EXEC_INHIBITION', ageBand: '3-5',
    setId: 'fa-inhibition-3-5-set2', setIndex: 5,
    prompt: { en: 'Walk slowly like a turtle. Even though you WANT to run. Can you do slow for 1 minute?', hi: 'कछुए की तरह धीरे चलो। भले ही दौड़ना चाहो। 1 मिनट धीरे चल सकते हो?', es: 'Camina lento como una tortuga. Aunque QUIERAS correr. ¿Puedes ir lento 1 minuto?' },
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  // ── TODO: sets 3..5 for 3-5; bands 5-7..14-17
];

