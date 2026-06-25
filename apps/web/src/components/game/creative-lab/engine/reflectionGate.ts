/**
 * Creative Lab — Reflection Gate.
 *
 * Fires when qualityRank >= 2. Pattern mirrors Think-Feel gate:
 *   Step 1  VALIDATE: honour the child's effort
 *   Step 2  REFRAME:  reframe *within* creative thinking (not consequence-based)
 *   Step 3  INVITE:   spark curiosity for another attempt
 *
 * Under-7 Active Reflection Rule (MODULE_BIBLE §6):
 *   ages 3-5 and 5-7 → interactive exits only ('retry')
 *   ages 8+ → exits include 'retry', 'scaffold', 'different-prompt'
 *
 * @see doc/REFLECTION_GATE_SPECIFICATION_V1.1.md
 * @module creative-lab/engine/reflectionGate
 */

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { AgeBand } from '@pequemente/pedagogy';
import type { QualityRank } from './evaluator';

/* ── Types ────────────────────────────────────────────────────────────── */

export type CreativeGateExit = 'retry' | 'scaffold' | 'different-prompt';

export interface CreativeReflectionInput {
  readonly promptId: string;
  readonly subSkill: string;
  readonly qualityRank: QualityRank;
  readonly ageBand: AgeBand;
  readonly ideaCount: number;
  readonly hadOwnIdea: boolean;
  readonly profileId: string;
  readonly sessionId: string;
}

export interface CreativeReflectionOutput {
  readonly shouldFire: boolean;
  readonly gateLanguage: {
    readonly validate: LocalizedString;
    readonly reframe: LocalizedString;
    readonly invite: LocalizedString;
  };
  readonly exits: readonly CreativeGateExit[];
  readonly isInteractive: boolean;
  readonly scaffoldHint: LocalizedString | null;
}

export interface CreativeReflectionEvent {
  readonly profileId: string;
  readonly sessionId: string;
  readonly promptId: string;
  readonly subSkill: string;
  readonly ageBand: AgeBand;
  readonly qualityRank: QualityRank;
  readonly ideaCount: number;
  readonly exitChosen: CreativeGateExit;
  readonly postRetryIdeaCount: number | null;
  readonly timestamp: number;
}

/* ── Gate logic ───────────────────────────────────────────────────────── */

/** Determine whether to fire the reflection gate. Pure function. */
export function evaluateCreativeReflection(input: CreativeReflectionInput): CreativeReflectionOutput {
  const { qualityRank, ageBand, ideaCount } = input;

  const shouldFire = qualityRank >= 2;
  if (!shouldFire) {
    return { shouldFire: false, gateLanguage: EMPTY_LANG, exits: [], isInteractive: false, scaffoldHint: null };
  }

  const isYoung = ageBand === '3-5' || ageBand === '6-7';
  const exits: CreativeGateExit[] = isYoung ? ['retry'] : ['retry', 'scaffold', 'different-prompt'];
  const lang = GATE_LANGUAGE[qualityRank >= 3 ? 'noIdeas' : 'fewIdeas'][ageBand];
  const scaffold = ideaCount === 0 ? SCAFFOLD_HINTS[ageBand] : null;

  return {
    shouldFire: true,
    gateLanguage: lang,
    exits,
    isInteractive: isYoung,
    scaffoldHint: scaffold,
  };
}

/* ── Gate language by scenario × age ──────────────────────────────────── */

const EMPTY_LANG = {
  validate: { en: '', hi: '', es: '' },
  reframe:  { en: '', hi: '', es: '' },
  invite:   { en: '', hi: '', es: '' },
};

type Scenario = 'noIdeas' | 'fewIdeas';

const GATE_LANGUAGE: Record<Scenario, Record<AgeBand, { validate: LocalizedString; reframe: LocalizedString; invite: LocalizedString }>> = {
  noIdeas: {
    '3-5': {
      validate: { en: 'It is okay to think for a while!',          hi: 'Thoda sochna okay hai!',             es: 'Esta bien pensar un rato!' },
      reframe:  { en: 'Even grown-ups need time for new ideas.',   hi: 'Bade logon ko bhi ideas ke liye waqt chahiye.', es: 'Incluso los adultos necesitan tiempo para nuevas ideas.' },
      invite:   { en: 'Want to try with a little hint this time?', hi: 'Ek chhoti si hint ke saath try karein?', es: 'Quieres intentar con una pequeña pista?' },
    },
    '6-7': {
      validate: { en: 'Thinking is hard work — you tried!',       hi: 'Sochna mushkil kaam hai — tumne try kiya!', es: 'Pensar es trabajo duro — lo intentaste!' },
      reframe:  { en: 'Creative thinkers often start slow, then ideas rush in.', hi: 'Creative thinkers aksar dhire shuru karte hain, phir ideas aa jaate hain.', es: 'Los pensadores creativos empiezan lento, luego las ideas llegan de golpe.' },
      invite:   { en: 'What if we try something silly first?',    hi: 'Pehle kuch funny try karein?', es: 'Y si intentamos algo tonto primero?' },
    },
    '8-10': {
      validate: { en: 'A blank page is just a starting line.',    hi: 'Khaali page bas starting line hai.',  es: 'Una pagina en blanco es solo la linea de salida.' },
      reframe:  { en: 'Research shows: the FIRST idea is always obvious. Push past it.', hi: 'Research kehta hai: PEHLA idea hamesha obvious hota hai. Usse paar jao.', es: 'Investigacion muestra: la PRIMERA idea siempre es obvia. Ve mas alla.' },
      invite:   { en: 'Try: what is the WEIRDEST answer you can think of?', hi: 'Try: sabse AJEEB answer kya ho sakta hai?', es: 'Intenta: cual es la respuesta MAS RARA que puedes pensar?' },
    },
    '11-13': {
      validate: { en: 'Experienced creators hit blocks too.',     hi: 'Experienced creators ko bhi blocks aate hain.', es: 'Los creadores experimentados tambien se bloquean.' },
      reframe:  { en: 'Constraint breeds creativity. What if you could ONLY use things from your room?', hi: 'Constraint creativity laata hai. Agar SIRF apne kamre ki cheezein use kar sako?', es: 'Las restricciones generan creatividad. Y si SOLO pudieras usar cosas de tu habitacion?' },
      invite:   { en: 'Try a forced connection: pick any random object and link it to the prompt.', hi: 'Forced connection try karo: koi random object uthao aur prompt se jodo.', es: 'Intenta una conexion forzada: elige cualquier objeto al azar y conectalo al tema.' },
    },
    '14-18': {
      validate: { en: 'Creative paralysis is a documented phenomenon.',         hi: 'Creative paralysis ek documented phenomenon hai.', es: 'La paralisis creativa es un fenomeno documentado.' },
      reframe:  { en: 'Use lateral thinking: what would a 5-year-old say? What would an alien say?', hi: 'Lateral thinking use karo: 5 saal ka bachcha kya bolega? Alien kya bolega?', es: 'Usa pensamiento lateral: que diria un nino de 5? Que diria un extraterrestre?' },
      invite:   { en: 'Try SCAMPER on the most boring answer you can think of.', hi: 'Sabse boring answer pe SCAMPER try karo.', es: 'Prueba SCAMPER en la respuesta mas aburrida que puedas pensar.' },
    },
  },
  fewIdeas: {
    '3-5': {
      validate: { en: 'You already have an idea — that is great!', hi: 'Ek idea aa gaya — bahut acchha!', es: 'Ya tienes una idea — genial!' },
      reframe:  { en: 'What if your idea could do something ELSE too?', hi: 'Agar tumhara idea kuch AUR bhi kar sake?', es: 'Y si tu idea tambien pudiera hacer OTRA cosa?' },
      invite:   { en: 'Can you think of one more? Just one!',          hi: 'Ek aur soch sakte ho? Bas ek!', es: 'Puedes pensar en una mas? Solo una!' },
    },
    '6-7': {
      validate: { en: 'Good start! You ARE thinking creatively.',     hi: 'Acchhi shuruaat! Tum creatively soch rahe ho.', es: 'Buen comienzo! ESTAS pensando creativamente.' },
      reframe:  { en: 'Your first ideas opened a door. What is behind it?', hi: 'Tumhare pehle ideas ne ek darwaza khola. Uske peeche kya hai?', es: 'Tus primeras ideas abrieron una puerta. Que hay detras?' },
      invite:   { en: 'Try a FUNNY one next — silly ideas count!',   hi: 'Ab ek FUNNY try karo — silly ideas bhi count hoti hain!', es: 'Intenta una GRACIOSA — las ideas tontas cuentan!' },
    },
    '8-10': {
      validate: { en: 'You showed you can think differently.',       hi: 'Tumne dikhaya ki tum differently soch sakte ho.', es: 'Mostraste que puedes pensar diferente.' },
      reframe:  { en: 'Great thinkers push PAST the first few ideas. The best ones are often idea #4 or #5.', hi: 'Great thinkers pehle kuch ideas ke AAGE jaate hain. Best ideas aksar #4 ya #5 hote hain.', es: 'Los grandes pensadores van MAS ALLA de las primeras ideas. Las mejores suelen ser la #4 o #5.' },
      invite:   { en: 'Challenge: think in a DIFFERENT category now.', hi: 'Challenge: ab ek ALAG category mein socho.', es: 'Reto: piensa en una categoria DIFERENTE ahora.' },
    },
    '11-13': {
      validate: { en: 'Your ideas show real thought.',               hi: 'Tumhare ideas mein real thought dikhi.', es: 'Tus ideas muestran pensamiento real.' },
      reframe:  { en: 'Flexibility = ideas from different domains. You have depth — now add breadth.', hi: 'Flexibility = different domains se ideas. Depth hai — ab breadth add karo.', es: 'Flexibilidad = ideas de diferentes dominios. Tienes profundidad — ahora agrega amplitud.' },
      invite:   { en: 'What would seem RIDICULOUS? Start there.',    hi: 'Kya RIDICULOUS lagega? Wahan se shuru karo.', es: 'Que pareceria RIDICULO? Empieza por ahi.' },
    },
    '14-18': {
      validate: { en: 'Solid foundation of ideas.',                  hi: 'Ideas ki achhi foundation.', es: 'Buena base de ideas.' },
      reframe:  { en: 'Originality research shows: the first 30% of ideas are conventional. Breakthroughs live in the second half.', hi: 'Originality research: pehle 30% ideas conventional hote hain. Breakthroughs second half mein hote hain.', es: 'La investigacion de originalidad muestra: el primer 30% de ideas son convencionales. Los avances estan en la segunda mitad.' },
      invite:   { en: 'Try: combine two of your existing ideas into something new.', hi: 'Try: apne do existing ideas ko combine karke kuch naya banao.', es: 'Intenta: combina dos de tus ideas existentes en algo nuevo.' },
    },
  },
};

/** Scaffold hints shown when ideaCount === 0, by age band. */
const SCAFFOLD_HINTS: Record<AgeBand, LocalizedString> = {
  '3-5':   { en: 'Hint: What would be SILLY? What would be BIG? What would be TINY?', hi: 'Hint: Kya FUNNY hoga? Kya BADA hoga? Kya CHHOTA hoga?', es: 'Pista: Que seria TONTO? Que seria GRANDE? Que seria PEQUENO?' },
  '6-7':   { en: 'Hint: Think about things at HOME, at SCHOOL, or OUTSIDE.',           hi: 'Hint: GHAR, SCHOOL ya BAHAR ki cheezein socho.', es: 'Pista: Piensa en cosas en CASA, en la ESCUELA o AFUERA.' },
  '8-10':  { en: 'Hint: Try thinking in categories: food, animals, machines, sports.', hi: 'Hint: Categories mein socho: khaana, animals, machines, sports.', es: 'Pista: Intenta pensar en categorias: comida, animales, maquinas, deportes.' },
  '11-13': { en: 'Hint: Use opposites — what would DESTROY it? Now reverse that.', hi: 'Hint: Opposites use karo — kya ise DESTROY karega? Ab usse reverse karo.', es: 'Pista: Usa opuestos — que lo DESTRUIRIA? Ahora invierte eso.' },
  '14-18': { en: 'Hint: Apply random input — open a dictionary, pick a word, and force a connection.', hi: 'Hint: Random input use karo — dictionary kholo, ek word chuno, aur forced connection banao.', es: 'Pista: Aplica entrada aleatoria — abre un diccionario, elige una palabra y fuerza una conexion.' },
};

