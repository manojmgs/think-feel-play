/** Focus Arena — Focus challenges. */
import type { ExecChallenge } from '../types/core';

export const focusChallenges: ExecChallenge[] = [
  {
    id: 'fa-foc-5-7-s1-q1',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set1', setIndex: 1,
    prompt: { en: 'Help Pup grow! Tap moving fish for 3 minutes. Don\'t tap birds.', hi: 'पप्पी को बड़ा करो! 3 मिनट तक मछलियाँ दबाओ। चिड़िया मत दबाओ।', es: 'Haz crecer al cachorro! Toca los peces 3 minutos. No los pájaros.' },
    timeBoxMs: 180_000, requiredSteps: 20,
  },
  {
    id: 'fa-foc-5-7-s1-q2',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set1', setIndex: 2,
    prompt: { en: 'Trace the maze without lifting your finger. Slow and steady.', hi: 'उँगली उठाए बिना भूलभुलैया से रास्ता बनाओ। धीरे और स्थिर।', es: 'Traza el laberinto sin levantar el dedo. Lento y firme.' },
    timeBoxMs: 120_000, requiredSteps: 1,
  },
  {
    id: 'fa-foc-5-7-s1-q3',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set1', setIndex: 3,
    prompt: { en: 'Listen to the story. Tap the bell every time you hear "moon".', hi: 'कहानी सुनो। जब भी "चाँद" सुनो, घंटी दबाओ।', es: 'Escucha la historia. Toca la campana cada vez que oigas "luna".' },
    timeBoxMs: 180_000, requiredSteps: 5,
  },
  {
    id: 'fa-foc-5-7-s1-q4',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set1', setIndex: 4,
    prompt: { en: 'Stack 10 blocks one by one. Don\'t let them fall.', hi: '10 ब्लॉक एक-एक करके लगाओ। गिरने मत दो।', es: 'Apila 10 bloques uno por uno. No los dejes caer.' },
    timeBoxMs: 240_000, requiredSteps: 10,
  },
  {
    id: 'fa-foc-5-7-s1-q5',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set1', setIndex: 5,
    prompt: { en: 'Find 10 hidden stars in this picture. Don\'t guess — really look.', hi: 'इस तस्वीर में 10 छिपे तारे ढूँढो। अंदाज़ा मत लगाओ — सच में देखो।', es: 'Encuentra 10 estrellas escondidas. No adivines — mira de verdad.' },
    timeBoxMs: 240_000, requiredSteps: 10,
  },
  // ── Set 2: "Listen & Spot" ──────────────────────────────────────────────────
  {
    id: 'fa-foc-5-7-s2-q1',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set2', setIndex: 1,
    prompt: { en: 'Count how many RED cars pass by. Ignore blue ones. Focus for 2 minutes!', hi: '2 मिनट में कितनी LAL गाड़ियाँ गुज़रीं गिनो। नीली को छोड़ो।', es: 'Cuenta cuántos autos ROJOS pasan. Ignora los azules. ¡Concéntrate 2 minutos!' },
    timeBoxMs: 120_000, requiredSteps: 10,
  },
  {
    id: 'fa-foc-5-7-s2-q2',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set2', setIndex: 2,
    prompt: { en: 'Copy this pattern of dots. Look carefully — one dot at a time.', hi: 'बिंदुओं का यह पैटर्न कॉपी करो। ध्यान से — एक-एक करके।', es: 'Copia este patrón de puntos. Mira con cuidado — uno a la vez.' },
    timeBoxMs: 180_000, requiredSteps: 8,
  },
  {
    id: 'fa-foc-5-7-s2-q3',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set2', setIndex: 3,
    prompt: { en: 'A bird sings every 10 seconds. Count how many songs in 2 minutes. Don\'t lose count!', hi: 'चिड़िया हर 10 सेकंड गाती है। 2 मिनट में कितनी बार गाई? गिनती मत भूलो!', es: 'Un pájaro canta cada 10 segundos. Cuenta cuántas canciones en 2 minutos. ¡No pierdas la cuenta!' },
    timeBoxMs: 120_000, requiredSteps: 12,
  },
  {
    id: 'fa-foc-5-7-s2-q4',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set2', setIndex: 4,
    prompt: { en: 'Colour inside the lines. When a bell rings, keep going — don\'t stop!', hi: 'लाइन के अंदर रंग भरो। जब घंटी बजे, रुको मत — लगे रहो!', es: 'Colorea dentro de las líneas. Cuando suene una campana, sigue — ¡no pares!' },
    timeBoxMs: 180_000, requiredSteps: 1,
  },
  {
    id: 'fa-foc-5-7-s2-q5',
    subSkill: 'EXEC_FOCUS', ageBand: '6-7',
    setId: 'fa-focus-5-7-set2', setIndex: 5,
    prompt: { en: 'Watch the caterpillar slowly cross the leaf. Don\'t look away until it reaches the other side!', hi: 'कँटर्पिलर को पत्ते पर धीरे चलते देखो। दूसरी तरफ़ पहुँचने तक नज़र मत हटाओ!', es: '¡Mira la oruga cruzar la hoja despacio. No apartes la vista hasta que llegue al otro lado!' },
    timeBoxMs: 120_000, requiredSteps: 1,
  },
  // ── TODO: sets 3..5 for 5-7; bands 8-10..14-17
];

