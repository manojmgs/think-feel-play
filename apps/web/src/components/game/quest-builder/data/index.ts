/**
 * Quest Builder — Sample quests (Set 1 of each age band — reference flows from blueprint §4).
 */
import type { Quest } from '../types/core';

export const allQuests: Quest[] = [
  // ── Flow 1 — Help Bear Cross the River (6-8 → '6-7' band) ──
  {
    id: 'qb-bear-river-5-7',
    title: { en: 'Help Bear Cross the River', hi: 'भालू को नदी पार करवाओ', es: 'Ayuda al oso a cruzar el río' },
    ageBand: '6-7',
    setId: 'qb-river-5-7-set1', setIndex: 1,
    subSkills: ['CREATE_DIVERGENT', 'LOGIC_CAUSE_EFFECT', 'EXEC_COMPLETION'],
    phases: [
      {
        phase: 'creative',
        prompt: { en: "Bear can't swim. Brainstorm 5 ways to get him across.", hi: 'भालू तैर नहीं सकता। पार करने के 5 तरीके सोचो।', es: 'El oso no sabe nadar. Piensa 5 formas de cruzar.' },
        timeBoxMs: 180_000, minOutputs: 5,
      },
      {
        phase: 'logic',
        prompt: { en: 'Bear has wood and rope. Pick the best idea. Why won\'t "fly" work?', hi: 'भालू के पास लकड़ी और रस्सी है। सबसे अच्छा तरीका चुनो। "उड़ना" क्यों काम नहीं करेगा?', es: 'El oso tiene madera y cuerda. Elige la mejor idea. ¿Por qué no funciona "volar"?' },
        timeBoxMs: 180_000,
      },
      {
        phase: 'execution',
        prompt: { en: 'Build a 4-step raft. Drag steps in order. Finish to ship!', hi: '4-कदम का बेड़ा बनाओ। कदम क्रम में रखो। पूरा करो!', es: 'Construye una balsa de 4 pasos. Pon los pasos en orden. ¡Termina para enviar!' },
        timeBoxMs: 240_000,
      },
    ],
  },
  // ── Flow 2 — Class Bake Sale (9-12 → '8-10' band) ──
  {
    id: 'qb-bake-sale-8-10',
    title: { en: 'Plan the Class Bake Sale', hi: 'क्लास के बेक सेल की योजना बनाओ', es: 'Planea la venta de pasteles de la clase' },
    ageBand: '8-10',
    setId: 'qb-bake-8-10-set1', setIndex: 1,
    subSkills: ['CREATE_DIVERGENT', 'LOGIC_SYSTEMS', 'EXEC_PLANNING'],
    phases: [
      {
        phase: 'creative',
        prompt: { en: 'Generate 10 fundraising ideas. Quantity over quality!', hi: '10 फ़ंडरेज़िंग विचार बनाओ। मात्रा पहले!', es: 'Genera 10 ideas para recaudar. ¡Cantidad antes que calidad!' },
        timeBoxMs: 240_000, minOutputs: 10,
      },
      {
        phase: 'logic',
        prompt: { en: 'Score each on cost, time, and kid-doable. Pick top 2 with reasons.', hi: 'हर एक को लागत, समय, और बच्चों के लिए संभव — के अनुसार आँको। 2 चुनो।', es: 'Califica cada idea por costo, tiempo y factibilidad. Elige las 2 mejores con razones.' },
        timeBoxMs: 240_000,
      },
      {
        phase: 'execution',
        prompt: { en: 'Build a 5-day plan with role assignments and a rain Plan B.', hi: '5-दिन की योजना बनाओ — किसका क्या काम, और बारिश में Plan B।', es: 'Arma un plan de 5 días con roles asignados y un Plan B para la lluvia.' },
        timeBoxMs: 600_000,
      },
    ],
  },
  // ── TODO: Quest 'qb-school-rule-13-17' (Design a New School Rule) — see blueprint §4 Flow 3
  // ── TODO: Sets 2..5 per age band (each Quest is one set; pool grows with content)
];

export function getQuests(ageBand?: string): Quest[] {
  return ageBand ? allQuests.filter((q) => q.ageBand === ageBand) : [...allQuests];
}

