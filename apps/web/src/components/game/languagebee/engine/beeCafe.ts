// @languagebee-mode
/**
 * LanguageBee — Bee Café Roleplay engine (PRD Phase 2, "Bee Café" world).
 *
 * The child plays a short, friendly café scene: they help Bee greet, order, and
 * get around in the target language. It trains the *speaking / interaction*
 * brain-skill at Bloom APPLY — using language in a real situation, not recalling
 * it in isolation.
 *
 * Pedagogy contract (PRD AC2.1–2.5, MODULE_BIBLE Commandments #1/#4):
 *   - AC2.1  No dead-ends. EVERY choice advances the scene with a kind, gentle
 *            consequence. There is no "game over", no losing path.
 *   - AC2.2  No A/B/C/D quiz framing and never "correct/incorrect". Choices vary
 *            by social *warmth*, and the café reacts in-fiction.
 *   - AC2.3  On-screen choices respect the working-memory ceiling (§17) via
 *            `cappedChoices`.
 *   - AC2.4  Prompt TTS is a UI concern — apply `resolvePromptTtsConfig` at the
 *            render layer (auto/blocking 3–7, tap 8+). The engine stays pure.
 *   - AC2.5  Each turn yields an SRS signal (`toSrSignals`) so practised phrases
 *            re-enter the spacing schedule.
 *
 * STRICTLY pure: no React, no storage, no `Math.random`, no `Date`. State is
 * immutable; every transition returns a fresh state (mirrors `wordChallenge`).
 * Beats carry already-localized CONTENT strings (resolved by the content
 * provider for the active target/support languages, like the `tField` data
 * layer) — never hardcoded UI chrome (that stays in `tUI`).
 */
import type { AgeBand, CEFRLevel, TargetLanguage } from '@pequemente/shared/types/languagebee';
import { isBloomAllowedForAge } from '@pequemente/shared/types/bloom';

/** Bee Café trains APPLY — using language in a real interaction. */
export const BEE_CAFE_BLOOM = 'APPLY' as const;

/**
 * Social warmth of a phrase the child can say — the consequence axis.
 * Deliberately NOT right/wrong: 'shy' is shy, not "wrong" (Commandment #4).
 */
export type ChoiceWarmth = 'warm' | 'neutral' | 'shy';

/** One thing the child can say in a beat. `conceptId` is the SRS key. */
export interface BeeCafeChoice {
  readonly id: string;
  /** The target word/phrase this choice practises (feeds spaced repetition). */
  readonly conceptId: string;
  /** The target-language phrase shown/spoken (already localized). */
  readonly phrase: string;
  readonly warmth: ChoiceWarmth;
}

/** How the café reacts — always kind, never a dead-end. */
export interface BeeCafeConsequence {
  readonly warmth: ChoiceWarmth;
  /** Bee's gentle, in-fiction reaction (support-language narration). */
  readonly reaction: string;
}

/** A single moment in the scene. */
export interface BeeCafeBeat {
  readonly id: string;
  /** The situation prompt ("Bee reaches the counter…"), support-language. */
  readonly prompt: string;
  readonly choices: readonly BeeCafeChoice[];
  /** A kind reaction exists for every warmth so no choice can dead-end. */
  readonly consequenceByWarmth: Record<ChoiceWarmth, BeeCafeConsequence>;
}

export interface BeeCafeScenario {
  readonly id: string;
  readonly theme: 'order' | 'greet' | 'travel';
  readonly targetLanguage: TargetLanguage;
  /** CEFR floor at which this scene becomes available. */
  readonly minCefr: CEFRLevel;
  readonly beats: readonly BeeCafeBeat[];
}

/** One completed turn (what the child chose, and how warm it was). */
export interface BeeCafeTurn {
  readonly beatId: string;
  readonly choiceId: string;
  readonly conceptId: string;
  readonly warmth: ChoiceWarmth;
}

/** Immutable run state. */
export interface BeeCafeState {
  readonly scenario: BeeCafeScenario;
  readonly ageBand: AgeBand;
  readonly beatIndex: number;
  readonly transcript: readonly BeeCafeTurn[];
}

export interface BeeCafeTurnResult {
  readonly consequence: BeeCafeConsequence;
  readonly state: BeeCafeState;
  /** True once the final beat has been played. */
  readonly done: boolean;
}

/**
 * On-screen choice ceiling per band (working-memory cap, §17). Roleplay stays
 * deliberately focused, at or below the documented working-memory limits.
 */
export const BEE_CAFE_CHOICES_BY_BAND: Record<AgeBand, number> = {
  '3-5': 2,
  '5-7': 3,
  '8-10': 3,
  '11-13': 4,
  '14-17': 4,
};

/** SRS feed: warmth → qualityRank (0 = best). Never 3 — roleplay never "fails". */
export const WARMTH_TO_QUALITY_RANK: Record<ChoiceWarmth, 0 | 1 | 2> = {
  warm: 0,
  neutral: 1,
  shy: 2,
};

/** One concept the child practised this run, with its spacing-quality signal. */
export interface BeeCafeSrSignal {
  readonly conceptId: string;
  readonly qualityRank: 0 | 1 | 2;
}

/**
 * Is Bee Café age-eligible? Gated by the shared APPLY Bloom rule (single source
 * of truth) — APPLY is not served below 5–7, so neither is Bee Café.
 */
export function isBeeCafeAvailable(ageBand: AgeBand): boolean {
  return isBloomAllowedForAge(BEE_CAFE_BLOOM, ageBand);
}

/** Trim a beat's choices to the band's working-memory ceiling (§17). */
export function cappedChoices(
  choices: readonly BeeCafeChoice[],
  ageBand: AgeBand,
): readonly BeeCafeChoice[] {
  return choices.slice(0, BEE_CAFE_CHOICES_BY_BAND[ageBand] ?? BEE_CAFE_CHOICES_BY_BAND['8-10']);
}

/** Begin a scenario at its first beat with an empty transcript. */
export function startScenario(scenario: BeeCafeScenario, ageBand: AgeBand): BeeCafeState {
  return { scenario, ageBand, beatIndex: 0, transcript: [] };
}

/** True once every beat has been played. */
export function isComplete(state: BeeCafeState): boolean {
  return state.beatIndex >= state.scenario.beats.length;
}

/**
 * The beat to show now, with its choices already capped to the band. Returns
 * null when the scenario is complete.
 */
export function currentBeat(state: BeeCafeState): BeeCafeBeat | null {
  const beat = state.scenario.beats[state.beatIndex];
  if (!beat) return null;
  return { ...beat, choices: cappedChoices(beat.choices, state.ageBand) };
}

/**
 * Play a choice. Always advances (AC2.1): returns the café's kind reaction, the
 * next immutable state, and whether the scene is finished.
 */
export function chooseOption(state: BeeCafeState, choiceId: string): BeeCafeTurnResult {
  const beat = state.scenario.beats[state.beatIndex];
  if (!beat) {
    throw new Error('beeCafe: scenario already complete — no beat to play.');
  }
  const choice = beat.choices.find((c) => c.id === choiceId);
  if (!choice) {
    throw new Error(`beeCafe: unknown choice "${choiceId}" for beat "${beat.id}".`);
  }
  const consequence = beat.consequenceByWarmth[choice.warmth];
  const turn: BeeCafeTurn = {
    beatId: beat.id,
    choiceId: choice.id,
    conceptId: choice.conceptId,
    warmth: choice.warmth,
  };
  const nextState: BeeCafeState = {
    ...state,
    beatIndex: state.beatIndex + 1,
    transcript: [...state.transcript, turn],
  };
  return { consequence, state: nextState, done: isComplete(nextState) };
}

/** Map the run's transcript into spaced-repetition signals (AC2.5). */
export function toSrSignals(state: BeeCafeState): readonly BeeCafeSrSignal[] {
  return state.transcript.map((turn) => ({
    conceptId: turn.conceptId,
    qualityRank: WARMTH_TO_QUALITY_RANK[turn.warmth],
  }));
}
