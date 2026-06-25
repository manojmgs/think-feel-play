/** Focus Arena — Planning challenges. */
import type { ExecChallenge } from '../types/core';

export const planningChallenges: ExecChallenge[] = [
  {
    id: 'fa-pln-5-7-s1-q1',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set1', setIndex: 1,
    prompt: { en: 'Make a sandwich. Drag the 3 steps into order. Which is FIRST?', hi: 'सैंडविच बनाओ। 3 कदम क्रम में रखो। पहला कौन सा?', es: 'Haz un sándwich. Arrastra los 3 pasos en orden. ¿Cuál va PRIMERO?' },
    timeBoxMs: 60_000, requiredSteps: 3,
  },
  {
    id: 'fa-pln-5-7-s1-q2',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set1', setIndex: 2,
    prompt: { en: 'Pack a school bag. What goes in first, second, third?', hi: 'स्कूल बैग पैक करो। पहले, दूसरे, तीसरे क्या रखेंगे?', es: 'Arma la mochila escolar. ¿Qué va primero, segundo, tercero?' },
    timeBoxMs: 60_000, requiredSteps: 3,
  },
  {
    id: 'fa-pln-5-7-s1-q3',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set1', setIndex: 3,
    prompt: { en: 'Plan a tea party for 3 friends. Pick the 3 things to do first.', hi: '3 दोस्तों के लिए चाय पार्टी की योजना बनाओ। पहले करने के 3 काम चुनो।', es: 'Planea una merienda para 3 amigos. Elige las 3 cosas a hacer primero.' },
    timeBoxMs: 90_000, requiredSteps: 3,
  },
  {
    id: 'fa-pln-5-7-s1-q4',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set1', setIndex: 4,
    prompt: { en: 'Get ready for bed. Put the 3 steps in order: brush teeth, change clothes, read story.', hi: 'सोने की तैयारी। क्रम में लगाओ: दाँत साफ़, कपड़े बदलो, कहानी पढ़ो।', es: 'Prepárate para dormir. Pon los 3 pasos en orden: cepillar dientes, cambiarte, leer cuento.' },
    timeBoxMs: 60_000, requiredSteps: 3,
  },
  {
    id: 'fa-pln-5-7-s1-q5',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set1', setIndex: 5,
    prompt: { en: 'Plan a trip to the park. What 3 things do you need to bring?', hi: 'पार्क जाने की योजना। तुम्हें कौन सी 3 चीज़ें ले जानी हैं?', es: 'Planea un paseo al parque. ¿Qué 3 cosas necesitas llevar?' },
    timeBoxMs: 90_000, requiredSteps: 3,
  },
  // ── Set 2: "Adventure Planner" ──────────────────────────────────────────────
  {
    id: 'fa-pln-5-7-s2-q1',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set2', setIndex: 1,
    prompt: { en: 'You want to build a fort. What 3 things do you need? Put them in order.', hi: 'किला बनाना है। 3 चीज़ें क्या चाहिए? क्रम में रखो।', es: 'Quieres construir un fuerte. ¿Qué 3 cosas necesitas? Ponlas en orden.' },
    timeBoxMs: 90_000, requiredSteps: 3,
  },
  {
    id: 'fa-pln-5-7-s2-q2',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set2', setIndex: 2,
    prompt: { en: 'Brush your pet dog. What 3 steps? First, next, last.', hi: 'अपने कुत्ते को ब्रश करो। 3 कदम? पहला, अगला, आख़िरी।', es: 'Cepilla a tu perro. ¿Cuáles son los 3 pasos? Primero, siguiente, último.' },
    timeBoxMs: 60_000, requiredSteps: 3,
  },
  {
    id: 'fa-pln-5-7-s2-q3',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set2', setIndex: 3,
    prompt: { en: 'Help Maya plant a sunflower. Put these in order: dig hole, put seed, water it.', hi: 'माया को सूरजमुखी लगाने में मदद करो। क्रम: गड्ढा खोदो, बीज डालो, पानी दो।', es: 'Ayuda a Maya a plantar un girasol. Ordena: cavar hoyo, poner semilla, regar.' },
    timeBoxMs: 60_000, requiredSteps: 3,
  },
  {
    id: 'fa-pln-5-7-s2-q4',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set2', setIndex: 4,
    prompt: { en: 'You have 3 errands: buy milk, post letter, return book. Which order makes shortest walk?', hi: 'तुम्हें 3 काम करने हैं: दूध, चिट्ठी, किताब। कम चलने के लिए कौन सा क्रम?', es: 'Tienes 3 mandados: comprar leche, enviar carta, devolver libro. ¿Qué orden es más corto?' },
    timeBoxMs: 90_000, requiredSteps: 3,
  },
  {
    id: 'fa-pln-5-7-s2-q5',
    subSkill: 'EXEC_PLANNING', ageBand: '6-7',
    setId: 'fa-planning-5-7-set2', setIndex: 5,
    prompt: { en: 'Draw a house in 3 steps: roof, walls, door. Drag them into the right order!', hi: 'घर बनाओ 3 कदमों में: छत, दीवारें, दरवाज़ा। सही क्रम में खींचो!', es: 'Dibuja una casa en 3 pasos: techo, paredes, puerta. ¡Arrástralos al orden correcto!' },
    timeBoxMs: 60_000, requiredSteps: 3,
  },
  // ── TODO: sets 3..5 for 5-7; bands 8-10..14-17
];

