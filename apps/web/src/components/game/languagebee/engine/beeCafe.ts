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
import type { AgeBand, CEFRLevel, MistakeType, TargetLanguage } from '@pequemente/shared/types/languagebee';
import { isBloomAllowedForAge } from '@pequemente/shared/types/bloom';

/** Bee Café trains APPLY — using language in a real interaction. */
export const BEE_CAFE_BLOOM = 'APPLY' as const;

/**
 * Social warmth of a phrase the child can say — the consequence axis.
 * Deliberately NOT right/wrong: 'shy' is shy, not "wrong" (Commandment #4).
 */
export type ChoiceWarmth = 'warm' | 'neutral' | 'shy';

/**
 * Goal-fit / grammar axis — independent of warmth (BEE_CAFE_ADAPTIVE_SPEC §4).
 *
 * - `on-target` : the utterance achieves Bee's goal and respects the language
 *                 rule. The scene advances; warmth colours the reaction.
 * - `off-target`: a real-life miss (wrong product, wrong gender/article, …).
 *                 The café reflects it back with a KIND repair (never "wrong",
 *                 never a dead-end) and offers a retry. Carries the
 *                 `mistakeType` so the renderer can plant a Mistake Garden event.
 *
 * Absent on a choice ⇒ treated as `on-target` (backward-compatible default).
 */
export type ChoiceOutcome =
  | { readonly kind: 'on-target' }
  | {
      readonly kind: 'off-target';
      /** WHAT went wrong — reuses the Mistake Garden taxonomy. */
      readonly mistakeType: MistakeType;
      /** Gentle, in-fiction repair narration (support language). */
      readonly repair: string;
    };

/** One thing the child can say in a beat. `conceptId` is the SRS key. */
export interface BeeCafeChoice {
  readonly id: string;
  /** The target word/phrase this choice practises (feeds spaced repetition). */
  readonly conceptId: string;
  /** The target-language phrase shown/spoken (already localized). */
  readonly phrase: string;
  readonly warmth: ChoiceWarmth;
  /** Goal-fit axis. Omitted ⇒ on-target (fully forgiving — e.g. the 5–7 band). */
  readonly outcome?: ChoiceOutcome;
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
  /**
   * Open, data-driven scenario context id (e.g. 'cafe', 'school', 'birthday').
   * Catalog-defined — NOT a closed union — so new contexts are pure content
   * additions with no engine change (copilot-instructions §24).
   */
  readonly context: string;
  readonly targetLanguage: TargetLanguage;
  /** CEFR floor at which this scene becomes available. */
  readonly minCefr: CEFRLevel;
  readonly beats: readonly BeeCafeBeat[];
}

/** One completed turn (what the child chose, how warm it was, and how it landed). */
export interface BeeCafeTurn {
  readonly beatId: string;
  readonly choiceId: string;
  readonly conceptId: string;
  readonly warmth: ChoiceWarmth;
  /** Goal-fit of this attempt. The renderer plants a Mistake Garden event
   *  iff `outcome.kind === 'off-target'` (never off warmth alone). */
  readonly outcome: ChoiceOutcome;
  /** Spacing signal for this attempt (0 best … 3 needs scaffolding). */
  readonly qualityRank: 0 | 1 | 2 | 3;
}

/** Immutable run state. */
export interface BeeCafeState {
  readonly scenario: BeeCafeScenario;
  readonly ageBand: AgeBand;
  readonly beatIndex: number;
  /** Attempts spent on the current beat (drives the retry ceiling). */
  readonly beatAttempts: number;
  readonly transcript: readonly BeeCafeTurn[];
}

export interface BeeCafeTurnResult {
  readonly consequence: BeeCafeConsequence;
  readonly state: BeeCafeState;
  /** True once the final beat has been played. */
  readonly done: boolean;
  /** True when the child stayed on the same beat to try again (off-target,
   *  retry still available). Never a dead-end — the scene always continues. */
  readonly retry: boolean;
}

/**
 * On-screen choice ceiling per band (working-memory cap, §17). Roleplay stays
 * deliberately focused, at or below the documented working-memory limits.
 */
export const BEE_CAFE_CHOICES_BY_BAND: Record<AgeBand, number> = {
  '3-5': 2,
  '6-7': 3,
  '8-10': 3,
  '11-13': 4,
  '14-18': 4,
};

/**
 * Beats per scene per band — the attention-span ceiling (§17 / SPEC §5). A scene
 * authored long is trimmed to this length so younger children get a shorter
 * arc. (3–5 is APPLY-gated out of the Café, but carries a value for totality.)
 */
export const BEE_CAFE_BEATS_BY_BAND: Record<AgeBand, number> = {
  '3-5': 3,
  '6-7': 3,
  '8-10': 4,
  '11-13': 5,
  '14-18': 6,
};

/** Retries offered per beat on an off-target choice before accept-and-advance. */
export const BEE_CAFE_RETRY_LIMIT = 1 as const;

/** SRS feed: warmth → qualityRank (0 = best). Never 3 — roleplay never "fails". */
export const WARMTH_TO_QUALITY_RANK: Record<ChoiceWarmth, 0 | 1 | 2> = {
  warm: 0,
  neutral: 1,
  shy: 2,
};

/** One concept the child practised this run, with its spacing-quality signal. */
export interface BeeCafeSrSignal {
  readonly conceptId: string;
  readonly qualityRank: 0 | 1 | 2 | 3;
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

/** Trim a scene's beats to the band's attention-span ceiling (§17 / SPEC §5). */
export function cappedBeats(
  beats: readonly BeeCafeBeat[],
  ageBand: AgeBand,
): readonly BeeCafeBeat[] {
  return beats.slice(0, BEE_CAFE_BEATS_BY_BAND[ageBand] ?? BEE_CAFE_BEATS_BY_BAND['8-10']);
}

/** Begin a scenario at its first beat with an empty transcript. */
export function startScenario(scenario: BeeCafeScenario, ageBand: AgeBand): BeeCafeState {
  const beats = cappedBeats(scenario.beats, ageBand);
  return {
    scenario: { ...scenario, beats },
    ageBand,
    beatIndex: 0,
    beatAttempts: 0,
    transcript: [],
  };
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
 * Quality of a single attempt. On-target maps warmth → rank (0–2). Off-target is
 * a real miss: rank 2 while a retry remains (soft, "try again"), rank 3 once it
 * is accepted without repair (the strongest scaffolding signal).
 */
function attemptQualityRank(
  outcome: ChoiceOutcome,
  warmth: ChoiceWarmth,
  willRetry: boolean,
): 0 | 1 | 2 | 3 {
  if (outcome.kind === 'on-target') return WARMTH_TO_QUALITY_RANK[warmth];
  return willRetry ? 2 : 3;
}

/**
 * Play a choice. Always continues (AC2.1):
 *   - on-target  → the café's kind warmth reaction; advance to the next beat.
 *   - off-target → a gentle repair; stay on the beat for a retry until the
 *                  per-beat limit, then accept-and-advance (kind ending).
 * Returns the reaction, the next immutable state, whether the scene finished,
 * and whether the child is being offered a retry on this beat.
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
  const outcome: ChoiceOutcome = choice.outcome ?? { kind: 'on-target' };
  const attemptsNow = state.beatAttempts + 1;
  const willRetry = outcome.kind === 'off-target' && attemptsNow <= BEE_CAFE_RETRY_LIMIT;
  const qualityRank = attemptQualityRank(outcome, choice.warmth, willRetry);

  // Off-target → gentle in-fiction repair; on-target → the warmth reaction.
  const consequence: BeeCafeConsequence =
    outcome.kind === 'off-target'
      ? { warmth: choice.warmth, reaction: outcome.repair }
      : beat.consequenceByWarmth[choice.warmth];

  const turn: BeeCafeTurn = {
    beatId: beat.id,
    choiceId: choice.id,
    conceptId: choice.conceptId,
    warmth: choice.warmth,
    outcome,
    qualityRank,
  };

  if (willRetry) {
    // Stay on this beat — the child may try again. No advance, never a dead-end.
    const nextState: BeeCafeState = {
      ...state,
      beatAttempts: attemptsNow,
      transcript: [...state.transcript, turn],
    };
    return { consequence, state: nextState, done: false, retry: true };
  }

  // Advance: on-target, or off-target accepted after the retry limit (kind ending).
  const nextState: BeeCafeState = {
    ...state,
    beatIndex: state.beatIndex + 1,
    beatAttempts: 0,
    transcript: [...state.transcript, turn],
  };
  return { consequence, state: nextState, done: isComplete(nextState), retry: false };
}

/** Map the run's transcript into spaced-repetition signals (AC2.5). */
export function toSrSignals(state: BeeCafeState): readonly BeeCafeSrSignal[] {
  return state.transcript.map((turn) => ({
    conceptId: turn.conceptId,
    qualityRank: turn.qualityRank,
  }));
}
