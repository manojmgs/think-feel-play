/**
 * Santa's Delivery — Story Mission narration beats.
 *
 * Closes gap S-01/S-02 from `doc/modules/SANTA_DELIVERY_GAPS.md`.
 *
 * Pure data — no React, no I/O. Each beat is a `LocalizedString`
 * (en+hi+es) so it satisfies MODULE_BIBLE §13.2 AND can be auto-played
 * by the TTS hook for ages 3-7.
 *
 * Beats are addressed by `(phase, ageBand)` so we can keep the language
 * developmentally appropriate without introducing branching in the UI:
 *   • Ages 3-5  → 1 short sentence, identity-language ("You're helping Santa…")
 *   • Ages 5-7  → 1-2 sentences, gentle reasoning prompt
 *   • Ages 8-10 → strategic framing ("Plan your route — Santa trusts you.")
 *   • Ages 11-13→ trade-off framing ("Time, cost, distance — choose.")
 *   • Ages 14-17→ optimisation framing ("Find the elegant path.")
 *
 * Growth-mindset language only. Never "wrong" / "fail" / "lose".
 *
 * @see PEDAGOGY_REFERENCE.md §Constructivism
 * @see ARCHITECT.md Commandment #9 (Wow Moments)
 */

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { SantaAgeGroup } from '../types/core';

/** Story phase identifiers. Keyed off `SantaPhase` plus a `mission_intro` */
export type StoryPhase =
  | 'mission_intro'
  | 'planning'
  | 'executing'
  | 'success'
  | 'try_again'
  | 'reflection'
  | 'personal_best';

export interface StoryBeat {
  readonly phase: StoryPhase;
  readonly ageBand: SantaAgeGroup;
  readonly text: LocalizedString;
  /** Optional emoji shown next to the narration card. */
  readonly icon?: string;
}

// ── BEATS ───────────────────────────────────────────────────────────────────

const BEATS: readonly StoryBeat[] = [
  // ── 3-5 ──
  { phase: 'mission_intro', ageBand: '3-5', icon: '🎅', text: {
      en: "It's Christmas night! You and Santa will visit every house.",
      hi: 'क्रिसमस की रात है! तुम और सांता हर घर जाओगे।',
      es: '¡Es Nochebuena! Tú y Santa visitarán cada casa.',
  } },
  { phase: 'planning', ageBand: '3-5', icon: '🗺️', text: {
      en: 'Tap a house to plan where Santa goes first.',
      hi: 'घर पर टैप करो — सांता पहले वहीं जाएगा।',
      es: 'Toca una casa para que Santa vaya primero.',
  } },
  { phase: 'executing', ageBand: '3-5', icon: '🛷', text: {
      en: "Off you go! Santa's sleigh is flying!",
      hi: 'चलो! सांता की स्लीघ उड़ रही है!',
      es: '¡Vamos! ¡El trineo de Santa vuela!',
  } },
  { phase: 'success', ageBand: '3-5', icon: '🎁', text: {
      en: 'You did it! Every house got a gift.',
      hi: 'तुमने कर दिखाया! हर घर को तोहफा मिला।',
      es: '¡Lo lograste! Cada casa recibió un regalo.',
  } },
  { phase: 'try_again', ageBand: '3-5', icon: '✨', text: {
      en: "Let's try one more time — Santa is cheering for you!",
      hi: 'एक बार फिर कोशिश करते हैं — सांता तुम्हारा साथी है!',
      es: 'Probemos otra vez — ¡Santa te anima!',
  } },
  { phase: 'reflection', ageBand: '3-5', icon: '🤔', text: {
      en: 'Look at your map. Which house is closest to Santa?',
      hi: 'अपना नक्शा देखो। सांता के सबसे पास कौन सा घर है?',
      es: 'Mira tu mapa. ¿Qué casa está más cerca de Santa?',
  } },
  { phase: 'personal_best', ageBand: '3-5', icon: '⭐', text: {
      en: 'You are getting better and better!',
      hi: 'तुम और बेहतर हो रहे हो!',
      es: '¡Cada vez lo haces mejor!',
  } },

  // ── 5-7 ──
  { phase: 'mission_intro', ageBand: '5-7', icon: '🎅', text: {
      en: "It's Christmas night and the village is waiting. Help Santa visit every house.",
      hi: 'क्रिसमस की रात है और गाँव इंतज़ार कर रहा है। सांता को हर घर तक पहुँचाओ।',
      es: 'Es Nochebuena y el pueblo espera. Ayuda a Santa a visitar cada casa.',
  } },
  { phase: 'planning', ageBand: '5-7', icon: '🗺️', text: {
      en: 'Tap houses in the order you want to visit. Watch the path numbers.',
      hi: 'जिस क्रम में जाना है उन घरों पर टैप करो। रास्तों के नंबर देखो।',
      es: 'Toca las casas en el orden que quieras visitarlas. Mira los números de los caminos.',
  } },
  { phase: 'executing', ageBand: '5-7', icon: '🛷', text: {
      en: 'Off goes the sleigh! Watch where it lands.',
      hi: 'स्लीघ चली! देखो कहाँ रुकती है।',
      es: '¡Allá va el trineo! Mira dónde aterriza.',
  } },
  { phase: 'success', ageBand: '5-7', icon: '🎁', text: {
      en: 'Brilliant planning! Every house has a gift.',
      hi: 'बहुत बढ़िया योजना! हर घर में तोहफा है।',
      es: '¡Plan brillante! Cada casa tiene un regalo.',
  } },
  { phase: 'try_again', ageBand: '5-7', icon: '✨', text: {
      en: "Some houses are still waiting. Try a new path!",
      hi: 'कुछ घर अब भी इंतज़ार कर रहे हैं। नया रास्ता चुनो!',
      es: 'Algunas casas siguen esperando. ¡Prueba otro camino!',
  } },
  { phase: 'reflection', ageBand: '5-7', icon: '🤔', text: {
      en: 'Pause and think — which path took the longest? What would you change?',
      hi: 'रुको और सोचो — कौन सा रास्ता सबसे लंबा था? क्या बदलोगे?',
      es: 'Para y piensa — ¿qué camino tomó más tiempo? ¿Qué cambiarías?',
  } },
  { phase: 'personal_best', ageBand: '5-7', icon: '⭐', text: {
      en: "You're faster than your last try. Real growth!",
      hi: 'तुम पिछली बार से तेज़ हो। असली प्रगति!',
      es: '¡Más rápido que la vez pasada! Eso es crecer.',
  } },

  // ── 8-10 ──
  { phase: 'mission_intro', ageBand: '8-10', icon: '🎅', text: {
      en: 'Santa needs your strategy tonight. Every house, every gift, every second matters.',
      hi: 'आज रात सांता को तुम्हारी रणनीति चाहिए। हर घर, हर तोहफा, हर सेकंड मायने रखता है।',
      es: 'Santa necesita tu estrategia esta noche. Cada casa, cada regalo, cada segundo cuenta.',
  } },
  { phase: 'planning', ageBand: '8-10', icon: '🗺️', text: {
      en: 'Plan the full route before you press Start. Look for the shortest path.',
      hi: 'Start दबाने से पहले पूरा रास्ता बनाओ। सबसे छोटा रास्ता खोजो।',
      es: 'Planea la ruta completa antes de pulsar Empezar. Busca el camino más corto.',
  } },
  { phase: 'executing', ageBand: '8-10', icon: '🛷', text: {
      en: 'Watch your strategy come alive!',
      hi: 'अपनी रणनीति को जीवंत होते देखो!',
      es: '¡Mira tu estrategia cobrar vida!',
  } },
  { phase: 'success', ageBand: '8-10', icon: '🎁', text: {
      en: 'Every house delivered. That was clear strategic thinking.',
      hi: 'हर घर तक डिलीवरी हो गई। यह स्पष्ट रणनीतिक सोच थी।',
      es: 'Todas las casas entregadas. Eso fue pensamiento estratégico claro.',
  } },
  { phase: 'try_again', ageBand: '8-10', icon: '✨', text: {
      en: 'The route was incomplete. Re-plan and try once more — your brain is building skill.',
      hi: 'रास्ता अधूरा रह गया। फिर से योजना बनाओ — तुम्हारा दिमाग कौशल बना रहा है।',
      es: 'La ruta quedó incompleta. Replantea y vuelve a intentarlo — tu cerebro está creciendo.',
  } },
  { phase: 'reflection', ageBand: '8-10', icon: '🧠', text: {
      en: 'Stop and reflect. Which house should you visit first to save the most time?',
      hi: 'रुको और सोचो। सबसे ज़्यादा समय बचाने के लिए पहले किस घर जाना चाहिए?',
      es: 'Para y reflexiona. ¿A qué casa deberías ir primero para ahorrar más tiempo?',
  } },
  { phase: 'personal_best', ageBand: '8-10', icon: '⭐', text: {
      en: 'You beat your previous best. You ARE a careful planner.',
      hi: 'तुमने अपना पिछला रिकॉर्ड तोड़ा। तुम सच में सावधान योजनाकार हो।',
      es: 'Superaste tu mejor marca. ERES un planificador cuidadoso.',
  } },

  // ── 11-13 ──
  { phase: 'mission_intro', ageBand: '11-13', icon: '🎅', text: {
      en: "Time, cost, vehicles — tonight you're the route optimiser. Make every choice count.",
      hi: 'समय, लागत, वाहन — आज रात तुम रूट ऑप्टिमाइज़र हो। हर चुनाव मायने रखता है।',
      es: 'Tiempo, coste, vehículos — esta noche tú eres el optimizador. Que cada decisión cuente.',
  } },
  { phase: 'planning', ageBand: '11-13', icon: '🗺️', text: {
      en: 'Compare the trade-offs: a faster vehicle costs more. A toll road saves time but spends coins.',
      hi: 'विकल्पों की तुलना करो: तेज़ वाहन महंगा है। टोल रास्ता समय बचाता है पर सिक्के लेता है।',
      es: 'Compara los compromisos: un vehículo rápido cuesta más. Una autopista de peaje ahorra tiempo pero gasta monedas.',
  } },
  { phase: 'executing', ageBand: '11-13', icon: '🛷', text: {
      en: 'Executing your plan — let\'s see the numbers.',
      hi: 'अपनी योजना लागू कर रहे हैं — आँकड़े देखें।',
      es: 'Ejecutando tu plan — veamos los números.',
  } },
  { phase: 'success', ageBand: '11-13', icon: '🎁', text: {
      en: 'Delivered. Now check the stats — how close did you get to optimal?',
      hi: 'डिलीवरी पूरी। अब आँकड़े देखो — तुम optimal के कितने पास थे?',
      es: 'Entregado. Ahora mira las estadísticas — ¿qué tan cerca llegaste de lo óptimo?',
  } },
  { phase: 'try_again', ageBand: '11-13', icon: '✨', text: {
      en: 'Not quite. Re-think the trade-off — was a faster vehicle worth its cost?',
      hi: 'पूरी बात नहीं हुई। विकल्प पर फिर से सोचो — क्या तेज़ वाहन उसकी कीमत के लायक था?',
      es: 'No del todo. Reconsidera el compromiso — ¿valía la pena el vehículo rápido?',
  } },
  { phase: 'reflection', ageBand: '11-13', icon: '🧠', text: {
      en: 'Pause: was a hub-and-spoke route better than a circular one for this map?',
      hi: 'रुको: इस नक्शे के लिए hub-and-spoke रास्ता गोलाकार से बेहतर था?',
      es: 'Pausa: ¿una ruta de eje y radio era mejor que una circular para este mapa?',
  } },
  { phase: 'personal_best', ageBand: '11-13', icon: '⭐', text: {
      en: 'New personal best. Optimisation is a habit you are building.',
      hi: 'नया personal best। ऑप्टिमाइज़ेशन एक आदत है जो तुम बना रहे हो।',
      es: 'Nuevo récord personal. La optimización es un hábito que estás construyendo.',
  } },

  // ── 14-17 ──
  { phase: 'mission_intro', ageBand: '14-17', icon: '🎅', text: {
      en: "Tonight is a real-world TSP problem. Time-budget, cost-budget, weighted edges. Find an elegant path.",
      hi: 'आज रात असली TSP समस्या है। समय-बजट, लागत-बजट, weighted edges। एक elegant रास्ता खोजो।',
      es: 'Esta noche es un problema TSP real. Presupuesto de tiempo, de coste, aristas ponderadas. Encuentra un camino elegante.',
  } },
  { phase: 'planning', ageBand: '14-17', icon: '🗺️', text: {
      en: 'Plan with intent. Greedy choices are fast — but rarely optimal on weighted graphs.',
      hi: 'इरादे से योजना बनाओ। Greedy तेज़ है — पर weighted graphs पर शायद ही optimal।',
      es: 'Planea con intención. Las decisiones voraces son rápidas — rara vez óptimas en grafos ponderados.',
  } },
  { phase: 'executing', ageBand: '14-17', icon: '🛷', text: {
      en: 'Run the plan.',
      hi: 'योजना चलाओ।',
      es: 'Ejecuta el plan.',
  } },
  { phase: 'success', ageBand: '14-17', icon: '🎁', text: {
      en: 'Solved. The metrics tell the story of your decisions.',
      hi: 'हल हो गया। मेट्रिक्स तुम्हारे निर्णयों की कहानी कहते हैं।',
      es: 'Resuelto. Las métricas cuentan la historia de tus decisiones.',
  } },
  { phase: 'try_again', ageBand: '14-17', icon: '✨', text: {
      en: 'Constraints not met. Identify which constraint broke first and re-plan around it.',
      hi: 'Constraints पूरी नहीं हुईं। पहचानो कौन सी पहले टूटी और उसके आसपास योजना बनाओ।',
      es: 'Restricciones no cumplidas. Identifica cuál se rompió primero y replantea alrededor.',
  } },
  { phase: 'reflection', ageBand: '14-17', icon: '🧠', text: {
      en: 'Reflect: would Dijkstra-style nearest-first have helped, or did the cost constraint dominate?',
      hi: 'सोचो: Dijkstra-शैली nearest-first मदद करती, या cost constraint ने सब तय किया?',
      es: 'Reflexiona: ¿habría ayudado un enfoque tipo Dijkstra, o dominó la restricción de coste?',
  } },
  { phase: 'personal_best', ageBand: '14-17', icon: '⭐', text: {
      en: 'New best. Document what worked — that is how mastery compounds.',
      hi: 'नया best। नोट करो क्या काम आया — इसी तरह mastery बढ़ती है।',
      es: 'Nuevo récord. Anota qué funcionó — así se acumula la maestría.',
  } },
];

// ── ACCESSORS ───────────────────────────────────────────────────────────────

const indexBy = new Map<string, StoryBeat>();
for (const beat of BEATS) {
  indexBy.set(`${beat.phase}::${beat.ageBand}`, beat);
}

/**
 * Look up a story beat by `(phase, ageBand)`.
 * Falls back to `8-10` band when an exact match is missing — the language
 * for that band is broadly acceptable and prevents `undefined` cards.
 *
 * @complexity O(1)
 */
export const getStoryBeat = (
  phase: StoryPhase,
  ageBand: SantaAgeGroup,
): StoryBeat => {
  const exact = indexBy.get(`${phase}::${ageBand}`);
  if (exact) return exact;
  const fallback = indexBy.get(`${phase}::8-10`);
  if (fallback) return fallback;
  // Final guard — shouldn't happen because all phases have 8-10 entries.
  return {
    phase,
    ageBand,
    text: { en: '', hi: '', es: '' },
  };
};

/** Exposed for compliance tests. */
export const ALL_STORY_BEATS: readonly StoryBeat[] = BEATS;

/** All phases that must be authored for every age band. */
export const REQUIRED_PHASES: readonly StoryPhase[] = [
  'mission_intro',
  'planning',
  'executing',
  'success',
  'try_again',
  'reflection',
  'personal_best',
];

/** All age bands that must have full beat coverage. */
export const REQUIRED_BANDS: readonly SantaAgeGroup[] = [
  '3-5',
  '5-7',
  '8-10',
  '11-13',
  '14-17',
];

