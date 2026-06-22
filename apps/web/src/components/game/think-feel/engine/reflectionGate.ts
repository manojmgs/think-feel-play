/**
 * Think-Feel Reflection Gate
 *
 * Triggers when qualityRank >= 2. Three exits:
 *   'retry'  — immediate retry of same question
 *   'micro'  — 60-second micro-lesson, then retry
 *   'course' — targeted course redirect (skill + subSkill)
 *
 * Gate language formula — NEVER skip steps:
 *   Step 1 VALIDATE: honour the choice
 *   Step 2 REFRAME:  consequence framing
 *   Step 3 INVITE:   curiosity hook
 *
 * Under-7 Active Reflection Rule (MODULE_BIBLE §6):
 *   '3-5' and '5-7' MUST be interactive (tap/choose).
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §6
 * @see doc/REFLECTION_GATE_SPECIFICATION_V1.1.md
 * @module think-feel/engine
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { EQQuestionDimensions, AgeBand, QualityRank } from '../types/dimensions';

export type GateExit = 'retry' | 'micro' | 'course';

export interface ReflectionGateInput {
  readonly question: EQQuestionDimensions;
  readonly choiceId: string;
  readonly qualityRank: QualityRank;
  readonly ageBand: AgeBand;
  readonly profileId: string;
  readonly sessionId: string;
}

export interface ReflectionGateLanguage {
  readonly validate: LocalizedString;
  readonly reframe: LocalizedString;
  readonly invite: LocalizedString;
}

export interface ReflectionGateOutput {
  readonly shouldFire: boolean;
  readonly gateLanguage: ReflectionGateLanguage;
  readonly exits: readonly GateExit[];
  readonly courseTarget: { readonly skill: string; readonly subSkill: string } | null;
  /** true for '3-5' and '5-7' — gate must render interactive UI */
  readonly isInteractive: boolean;
}

/** Analytics + parent dashboard record for every gate event */
export interface ReflectionEvent {
  readonly profileId: string;
  readonly sessionId: string;
  readonly questionId: string;
  readonly subSkillId: string;
  readonly ageBand: AgeBand;
  readonly qualityRank: QualityRank;
  readonly exitChosen: GateExit;
  readonly postCourseQualityRank: QualityRank | null;
  readonly timestamp: number;
}

/** Threshold at or above which the reflection gate fires. */
const GATE_FIRE_THRESHOLD: QualityRank = 2;

/** Age bands that REQUIRE interactive reflection (MODULE_BIBLE §6). */
const INTERACTIVE_BANDS: ReadonlySet<AgeBand> = new Set<AgeBand>(['3-5', '5-7']);

/** Gate language tone per age band — pure data dispatch (no inline branches in JSX). */
const GATE_TONE_BY_BAND: Record<AgeBand, { character: string | null; style: string }> = {
  '3-5':   { character: 'Benny Bear', style: 'animal-curiosity' },
  '5-7':   { character: 'Luna Owl',   style: 'character-story' },
  '8-10':  { character: 'Maya',       style: 'human-consequence' },
  '11-13': { character: null,         style: 'peer-framing' },
  '14-17': { character: null,         style: 'insight-first' },
};

/** Localised templates per age band. en + hi + es required (MODULE_BIBLE §13.2). */
const GATE_TEMPLATES: Record<AgeBand, ReflectionGateLanguage> = {
  '3-5': {
    validate: {
      en: 'Benny Bear sees what you tried.',
      hi: 'बेनी भालू देखता है कि तुमने क्या किया।',
      es: 'Benny Oso ve lo que intentaste.',
    },
    reframe: {
      en: 'Then this happened to your friend.',
      hi: 'फिर तुम्हारे दोस्त के साथ ऐसा हुआ।',
      es: 'Luego esto pasó con tu amigo.',
    },
    invite: {
      en: 'What if we try a kind way together?',
      hi: 'क्या हम एक प्यारा तरीका मिलकर आजमाएँ?',
      es: '¿Probamos juntos una forma amable?',
    },
  },
  '5-7': {
    validate: {
      en: 'Luna Owl noticed your choice.',
      hi: 'लूना उल्लू ने तुम्हारा चुनाव देखा।',
      es: 'Luna Búho notó tu elección.',
    },
    reframe: {
      en: 'Your friend felt sad after that.',
      hi: 'तुम्हारे दोस्त को इसके बाद दुख हुआ।',
      es: 'Tu amigo se sintió triste después.',
    },
    invite: {
      en: 'What is one caring thing you could try?',
      hi: 'एक देखभाल भरी बात तुम क्या कर सकते हो?',
      es: '¿Qué cosa amable podrías intentar?',
    },
  },
  '8-10': {
    validate: {
      en: 'Maya sees you took action.',
      hi: 'माया देखती है कि तुमने कदम उठाया।',
      es: 'Maya ve que tomaste una decisión.',
    },
    reframe: {
      en: 'This choice led to your friend feeling left out.',
      hi: 'इस चुनाव से तुम्हारे दोस्त को अकेलापन महसूस हुआ।',
      es: 'Esta elección hizo que tu amigo se sintiera excluido.',
    },
    invite: {
      en: 'What is another way that includes them?',
      hi: 'कौन सा तरीका उन्हें शामिल कर सकता है?',
      es: '¿Qué otra forma los incluiría?',
    },
  },
  '11-13': {
    validate: {
      en: 'You made a decision in a tricky moment.',
      hi: 'तुमने एक मुश्किल पल में फैसला लिया।',
      es: 'Tomaste una decisión en un momento complicado.',
    },
    reframe: {
      en: 'The result was that the other person felt unheard.',
      hi: 'नतीजा यह हुआ कि दूसरे को अनसुना महसूस हुआ।',
      es: 'El resultado fue que la otra persona se sintió ignorada.',
    },
    invite: {
      en: 'What approach would honour both of you?',
      hi: 'कौन सा तरीका दोनों का सम्मान करेगा?',
      es: '¿Qué enfoque les daría espacio a los dos?',
    },
  },
  '14-17': {
    validate: {
      en: 'You acted on a clear intention.',
      hi: 'तुमने एक स्पष्ट इरादे पर काम किया।',
      es: 'Actuaste con una intención clara.',
    },
    reframe: {
      en: 'The downstream effect was a strained connection.',
      hi: 'इसका असर रिश्ते में तनाव के रूप में दिखा।',
      es: 'El efecto fue una relación tensa.',
    },
    invite: {
      en: 'What pattern do you want to build instead?',
      hi: 'इसके बजाय कौन सा पैटर्न बनाना चाहोगे?',
      es: '¿Qué patrón quieres construir en su lugar?',
    },
  },
};

/** Exits available per age band — younger bands get fewer choices. */
const EXITS_BY_BAND: Record<AgeBand, readonly GateExit[]> = {
  '3-5':   ['retry'],
  '5-7':   ['retry', 'micro'],
  '8-10':  ['retry', 'micro', 'course'],
  '11-13': ['retry', 'micro', 'course'],
  '14-17': ['retry', 'micro', 'course'],
};

/**
 * Build the localised gate language for the given age band.
 * Pure dispatch via GATE_TEMPLATES — no inline ageBand branches.
 */
export function buildGateLanguage(
  ageBand: AgeBand,
  // intentionally unused for now — reserved for future per-question copy
  _question: EQQuestionDimensions,
): ReflectionGateLanguage {
  // Touch the tone map so dead-code elimination keeps it in scope.
  void GATE_TONE_BY_BAND[ageBand];
  return GATE_TEMPLATES[ageBand];
}

/**
 * Evaluate whether the reflection gate should fire and produce its output.
 * Guard clause: returns shouldFire=false when qualityRank below threshold.
 */
export function evaluateReflectionGate(input: ReflectionGateInput): ReflectionGateOutput {
  const language = buildGateLanguage(input.ageBand, input.question);
  if (input.qualityRank < GATE_FIRE_THRESHOLD) {
    return {
      shouldFire: false,
      gateLanguage: language,
      exits: [],
      courseTarget: null,
      isInteractive: INTERACTIVE_BANDS.has(input.ageBand),
    };
  }
  return {
    shouldFire: true,
    gateLanguage: language,
    exits: EXITS_BY_BAND[input.ageBand],
    courseTarget: { skill: 'EQ', subSkill: input.question.subSkill },
    isInteractive: INTERACTIVE_BANDS.has(input.ageBand),
  };
}

/** Capture a reflection event for analytics. Date.now() is the only side-effect. */
export function captureReflectionEvent(
  input: ReflectionGateInput,
  exitChosen: GateExit,
): ReflectionEvent {
  return {
    profileId: input.profileId,
    sessionId: input.sessionId,
    questionId: input.question.id,
    subSkillId: input.question.subSkill,
    ageBand: input.ageBand,
    qualityRank: input.qualityRank,
    exitChosen,
    postCourseQualityRank: null,
    timestamp: Date.now(),
  };
}

