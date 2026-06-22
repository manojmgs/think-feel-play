/**
 * Focus Arena — Initiation challenges. Set 1 / 4-5 (mapped to '3-5' module band).
 * @see narrativePrompts pattern for coverage rule.
 */
import type { ExecChallenge } from '../types/core';

export const initiationChallenges: ExecChallenge[] = [
  {
    id: 'fa-init-3-5-s1-q1',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set1', setIndex: 1,
    prompt: { en: "Bear must pack his bag. What's the FIRST thing he picks up? Just one!", hi: 'भालू को बैग पैक करना है। सबसे पहले वह क्या उठाएगा? बस एक चीज़!', es: 'El oso debe armar su mochila. ¿Qué cosa toma PRIMERO? ¡Solo una!' },
    stepChoices: [
      { emoji: '👕', label: 'T-shirt' },
      { emoji: '🧸', label: 'Teddy bear' },
      { emoji: '🥪', label: 'Sandwich' },
    ],
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-init-3-5-s1-q2',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set1', setIndex: 2,
    prompt: { en: "Tap GO when you see the green light. Just begin.", hi: 'हरी बत्ती दिखे तो GO दबाओ। बस शुरू करो।', es: 'Toca COMENZAR cuando veas la luz verde. Solo empieza.' },
    stepChoices: [
      { emoji: '🟢', label: 'GO!' },
    ],
    timeBoxMs: 30_000, requiredSteps: 1,
  },
  {
    id: 'fa-init-3-5-s1-q3',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set1', setIndex: 3,
    prompt: { en: "Time to clean up! Pick up just ONE toy first. Which one?", hi: 'सफाई का समय! पहले एक खिलौना उठाओ। कौन सा?', es: '¡Hora de ordenar! Toma UN juguete primero. ¿Cuál?' },
    stepChoices: [
      { emoji: '🚗', label: 'Toy car' },
      { emoji: '🧩', label: 'Puzzle piece' },
      { emoji: '🪀', label: 'Ball' },
    ],
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-init-3-5-s1-q4',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set1', setIndex: 4,
    prompt: { en: "It's drawing time. What colour do you reach for first?", hi: 'चित्र बनाने का समय। पहले कौन सा रंग उठाओगे?', es: 'Hora de dibujar. ¿Qué color tomas primero?' },
    stepChoices: [
      { emoji: '🔴', label: 'Red' },
      { emoji: '🔵', label: 'Blue' },
      { emoji: '🟡', label: 'Yellow' },
    ],
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-init-3-5-s1-q5',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set1', setIndex: 5,
    prompt: { en: "Snack time! What is the first thing you do?", hi: 'नाश्ते का समय! पहले क्या करोगे?', es: '¡Hora del bocadillo! ¿Qué haces primero?' },
    stepChoices: [
      { emoji: '🧼', label: 'Wash hands' },
      { emoji: '🍎', label: 'Open snack' },
    ],
    timeBoxMs: 30_000, requiredSteps: 1,
  },
  // ── Set 2: "Kitchen Helper Start" ──────────────────────────────────────────
  {
    id: 'fa-init-3-5-s2-q1',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set2', setIndex: 1,
    prompt: { en: 'Rani wants to help make juice. What is the FIRST step she does?', hi: 'रानी जूस बनाने में मदद करना चाहती है। पहला कदम क्या है?', es: 'Rani quiere ayudar a hacer jugo. ¿Cuál es el PRIMER paso?' },
    stepChoices: [
      { emoji: '🍊', label: 'Get the fruit' },
      { emoji: '🥤', label: 'Get a glass' },
      { emoji: '🔌', label: 'Plug in mixer' },
    ],
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-init-3-5-s2-q2',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set2', setIndex: 2,
    prompt: { en: 'Breakfast is ready! What do you do first?', hi: 'नाश्ता तैयार है! पहले क्या करोगे?', es: '¡El desayuno está listo! ¿Qué haces primero?' },
    stepChoices: [
      { emoji: '🪑', label: 'Sit down' },
      { emoji: '🍴', label: 'Pick up fork' },
      { emoji: '🧼', label: 'Wash hands' },
    ],
    timeBoxMs: 30_000, requiredSteps: 1,
  },
  {
    id: 'fa-init-3-5-s2-q3',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set2', setIndex: 3,
    prompt: { en: 'The puppy needs a walk. What is the very first thing you pick up?', hi: 'पिल्ले को टहलना है। सबसे पहले क्या उठाओगे?', es: 'El cachorro necesita un paseo. ¿Qué es lo primero que tomas?' },
    stepChoices: [
      { emoji: '🦮', label: 'The leash' },
      { emoji: '👟', label: 'My shoes' },
      { emoji: '🔑', label: 'The keys' },
    ],
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  {
    id: 'fa-init-3-5-s2-q4',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set2', setIndex: 4,
    prompt: { en: 'Story time! What do you do first?', hi: 'कहानी का समय! पहले क्या करोगे?', es: '¡Hora del cuento! ¿Qué haces primero?' },
    stepChoices: [
      { emoji: '📖', label: 'Open the book' },
      { emoji: '🛋️', label: 'Sit comfy' },
      { emoji: '💡', label: 'Turn on lamp' },
    ],
    timeBoxMs: 30_000, requiredSteps: 1,
  },
  {
    id: 'fa-init-3-5-s2-q5',
    subSkill: 'EXEC_INITIATION', ageBand: '3-5',
    setId: 'fa-initiation-3-5-set2', setIndex: 5,
    prompt: { en: 'You want to water the plant. What tiny thing do you do FIRST?', hi: 'पौधे को पानी देना है। सबसे पहले छोटा सा क्या करोगे?', es: 'Quieres regar la planta. ¿Qué cosita haces PRIMERO?' },
    stepChoices: [
      { emoji: '🚰', label: 'Fill the can' },
      { emoji: '🌱', label: 'Go to plant' },
      { emoji: '🫗', label: 'Pour water' },
    ],
    timeBoxMs: 60_000, requiredSteps: 1,
  },
  // ── TODO: sets 3..5 for 3-5; bands 5-7..14-17
];

