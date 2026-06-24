/**
 * Santa's Delivery — Mission Intro cutscene script.
 *
 * Rich, scripted opening narration shown ONCE (first-ever attempt) before the
 * board becomes interactive. Auto-skips on every replay via the `attempts`
 * gate in `SantaGame`.
 *
 * Pure data — no React, no I/O. Every line is a `LocalizedString` (en+hi+es)
 * so it satisfies MODULE_BIBLE §13.2 and can be auto-played by `useSantaTTS`
 * for ages 3-7 (non-readers).
 *
 * Lines scale with age:
 *   • 3-5  → 2 short, warm sentences (identity + invitation).
 *   • 5-7  → 3 gentle sentences (set the scene, then the goal).
 *   • 8-10 → 3 strategic sentences (stakes + planning framing).
 *   • 11-13→ 2 trade-off sentences (time vs. cost).
 *   • 14-17→ 2 optimisation sentences (elegant route).
 *
 * Growth-mindset language only. Never "wrong" / "fail" / "lose".
 *
 * @see storyBeats.ts (in-play narration — different job)
 * @see ARCHITECT.md Commandment #9 (Wow Moments)
 */

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { SantaAgeGroup } from '../types/core';

export interface CutsceneScript {
  readonly ageBand: SantaAgeGroup;
  /** Ordered narration lines. */
  readonly lines: readonly LocalizedString[];
  /** Per-line dwell (ms) before auto-advance / TTS pacing. */
  readonly dwellMs: number;
  readonly skipLabel: LocalizedString;
  readonly nextLabel: LocalizedString;
  /** CTA on the final line (older kids tap this; 3-7 auto-advance). */
  readonly startLabel: LocalizedString;
}

const SKIP: LocalizedString = { en: 'Skip', hi: 'छोड़ें', es: 'Saltar' };
const NEXT: LocalizedString = { en: 'Next', hi: 'आगे', es: 'Siguiente' };
const GO_YOUNG: LocalizedString = { en: "Let's go!", hi: 'चलो!', es: '¡Vamos!' };
const GO_OLD: LocalizedString = { en: 'Start mission', hi: 'मिशन शुरू करें', es: 'Iniciar misión' };

const LINES: Record<SantaAgeGroup, readonly LocalizedString[]> = {
  '3-5': [
    { en: "It's Christmas night, and every house is asleep.", hi: 'क्रिसमस की रात है, और हर घर सो रहा है।', es: 'Es Nochebuena y cada casa duerme.' },
    { en: 'You and Santa will bring a gift to every home. Ready?', hi: 'तुम और सांता हर घर तोहफ़ा पहुँचाओगे। तैयार?', es: 'Tú y Santa llevarán un regalo a cada hogar. ¿Listo?' },
  ],
  '5-7': [
    { en: 'Snow is falling and the village is quiet.', hi: 'बर्फ़ गिर रही है और गाँव शांत है।', es: 'Cae la nieve y el pueblo está en calma.' },
    { en: 'Every house needs a gift before morning.', hi: 'सुबह से पहले हर घर को तोहफ़ा चाहिए।', es: 'Cada casa necesita un regalo antes del amanecer.' },
    { en: 'Help Santa pick the best path. Ready to fly?', hi: 'सांता को सबसे अच्छा रास्ता चुनने में मदद करो। उड़ने को तैयार?', es: 'Ayuda a Santa a elegir el mejor camino. ¿Listo para volar?' },
  ],
  '8-10': [
    { en: 'Christmas night. Every second counts.', hi: 'क्रिसमस की रात। हर सेकंड मायने रखता है।', es: 'Nochebuena. Cada segundo cuenta.' },
    { en: 'Santa needs a smart route to reach every house.', hi: 'सांता को हर घर पहुँचने के लिए एक समझदार रास्ता चाहिए।', es: 'Santa necesita una ruta inteligente para llegar a cada casa.' },
    { en: 'Plan it well — the whole village is counting on you.', hi: 'अच्छे से योजना बनाओ — पूरा गाँव तुम पर भरोसा कर रहा है।', es: 'Planéala bien — todo el pueblo cuenta contigo.' },
  ],
  '11-13': [
    { en: 'One night. Every house. Limited time and budget.', hi: 'एक रात। हर घर। सीमित समय और बजट।', es: 'Una noche. Cada casa. Tiempo y presupuesto limitados.' },
    { en: 'Find the route that balances time against cost.', hi: 'ऐसा रास्ता खोजो जो समय और लागत के बीच संतुलन बनाए।', es: 'Encuentra la ruta que equilibra tiempo y costo.' },
  ],
  '14-17': [
    { en: 'The village graph is set and the clock is ticking.', hi: 'गाँव का ग्राफ़ तैयार है और घड़ी चल रही है।', es: 'El grafo del pueblo está listo y el reloj corre.' },
    { en: 'Find the most elegant route — minimise the total cost.', hi: 'सबसे सुंदर रास्ता खोजो — कुल लागत को न्यूनतम करो।', es: 'Encuentra la ruta más elegante — minimiza el costo total.' },
  ],
};

const DWELL_MS: Record<SantaAgeGroup, number> = {
  '3-5': 3200,
  '5-7': 2800,
  '8-10': 2400,
  '11-13': 2200,
  '14-17': 2000,
};

/** Ages that read the warm "Let's go!" CTA instead of "Start mission". */
const YOUNG_BANDS: ReadonlySet<SantaAgeGroup> = new Set(['3-5', '5-7']);

/** Resolve the full cutscene script for an age band. */
export function getCutsceneScript(ageBand: SantaAgeGroup): CutsceneScript {
  return {
    ageBand,
    lines: LINES[ageBand],
    dwellMs: DWELL_MS[ageBand],
    skipLabel: SKIP,
    nextLabel: NEXT,
    startLabel: YOUNG_BANDS.has(ageBand) ? GO_YOUNG : GO_OLD,
  };
}
