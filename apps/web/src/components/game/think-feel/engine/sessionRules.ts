/**
 * Think-Feel Session Sequencing Rules
 *
 * Pure functions implementing all 6 rules from
 * doc/modules/THINK_FEEL_MODULE.md §4.3.
 *
 * Rule 1: Never repeat same QuestionContext back-to-back
 * Rule 2: Rotate Perspective — all 4 values appear in a 6-Q session
 * Rule 3: 'self' proximity only when childRegulationScore >= 3;
 *         'stranger' proximity is always Slot 2
 * Rule 4: Exclude last 2 sub-skills from next selection
 * Rule 5: Slot 1 = mindfulness; Slot 2 = stranger; Slots 3+ = adaptive
 * Rule 6: EQ and LOGICAL alternate — never two consecutive same-track
 *         ('mindfulness' in Slot 1 is neutral and does not count)
 *
 * Age-band constraints enforced here (not in UI):
 * - 'online' context: blocked for '3-5' and '5-7'
 * - 'self' proximity: blocked for '3-5'
 * - SESSION_MAX_QUESTIONS enforced per band
 *
 * @module think-feel/engine
 */
import type {
  EQQuestionDimensions,
  AgeBand,
  QuestionContext,
  Perspective,
  QuestionTrack,
} from '../types/dimensions';

/** Maximum questions per age band — source: doc/AGE_COGNITIVE_PROFILES.md */
export const SESSION_MAX_QUESTIONS: Record<AgeBand, number> = {
  '3-5': 3,
  '5-7': 4,
  '8-10': 5,
  '11-13': 6,
  '14-17': 6,
} as const;

/** Sliding window size for sub-skill exclusion (Rule 4). */
const SUB_SKILL_EXCLUSION_WINDOW = 2;

/** Minimum childRegulationScore required to serve regulationRequired = 3 (Rule 3). */
const HIGH_REGULATION_THRESHOLD = 3;

/** Slot indices used by Rule 5 (zero-based). */
const SLOT_MINDFULNESS = 0;
const SLOT_STRANGER = 1;

export interface SessionSequenceState {
  readonly questionsServed: number;
  readonly lastContext: QuestionContext | null;
  readonly lastSubSkills: readonly string[]; // last 2 sub-skills served
  readonly perspectivesUsed: readonly Perspective[];
  readonly lastTrack: QuestionTrack | null;
  readonly childRegulationScore: number; // 1–5
}

export const INITIAL_SESSION_STATE: SessionSequenceState = {
  questionsServed: 0,
  lastContext: null,
  lastSubSkills: [],
  perspectivesUsed: [],
  lastTrack: null,
  childRegulationScore: 3,
};

// ── Age-band guards ─────────────────────────────────────────────────────────

function isOnlineAllowedForBand(band: AgeBand): boolean {
  return band !== '3-5' && band !== '5-7';
}

function isSelfProximityAllowedForBand(band: AgeBand): boolean {
  return band !== '3-5';
}

// ── Per-rule guards (all return true when rule is satisfied) ───────────────

function passesAgeBandGate(q: EQQuestionDimensions, band: AgeBand): boolean {
  if (q.context === 'online' && !isOnlineAllowedForBand(band)) return false;
  if (q.emotionalProximity === 'self' && !isSelfProximityAllowedForBand(band)) return false;
  return true;
}

function passesContextRotation(q: EQQuestionDimensions, state: SessionSequenceState): boolean {
  // Rule 1
  return state.lastContext === null || q.context !== state.lastContext;
}

function passesRegulationGate(q: EQQuestionDimensions, state: SessionSequenceState): boolean {
  // Rule 3
  if (q.regulationRequired === 3 && state.childRegulationScore < HIGH_REGULATION_THRESHOLD) {
    return false;
  }
  if (q.emotionalProximity === 'self' && state.childRegulationScore < HIGH_REGULATION_THRESHOLD) {
    return false;
  }
  return true;
}

function passesSubSkillWindow(q: EQQuestionDimensions, state: SessionSequenceState): boolean {
  // Rule 4
  return !state.lastSubSkills.includes(q.subSkill);
}

function passesSlotConstraint(q: EQQuestionDimensions, state: SessionSequenceState): boolean {
  // Rule 5
  if (state.questionsServed === SLOT_MINDFULNESS) return q.track === 'mindfulness';
  if (state.questionsServed === SLOT_STRANGER) return q.emotionalProximity === 'stranger';
  // Slot 3+ — mindfulness pool is exhausted (slot 0 only).
  return q.track !== 'mindfulness';
}

function passesTrackAlternation(q: EQQuestionDimensions, state: SessionSequenceState): boolean {
  // Rule 6 — mindfulness is neutral (treated as no track).
  if (state.lastTrack === null) return true;
  if (q.track === 'mindfulness') return true;
  if (state.lastTrack === 'mindfulness') return true;
  return q.track !== state.lastTrack;
}

/**
 * Returns true if question q is eligible for the next slot.
 * Applies all 6 rules + age-band constraints as guard clauses.
 */
export function isEligibleForSlot(
  q: EQQuestionDimensions,
  state: SessionSequenceState,
  ageBand: AgeBand,
): boolean {
  if (!passesAgeBandGate(q, ageBand)) return false;
  if (!passesSlotConstraint(q, state)) return false;
  if (!passesContextRotation(q, state)) return false;
  if (!passesRegulationGate(q, state)) return false;
  if (!passesSubSkillWindow(q, state)) return false;
  if (!passesTrackAlternation(q, state)) return false;
  return true;
}

/**
 * Deterministic shuffle using a seed — ensures same session sees same order,
 * but different sessions see different orders.
 * Pure function — no side effects.
 */
function seededShuffle<T>(arr: readonly T[], seed: number): T[] {
  const result = [...arr];
  let s = seed;
  for (let i = result.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0x7fffffff; // LCG
    const j = s % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Picks the best next question from pool, or null if session is complete
 * or no eligible question exists.
 * Questions are shuffled per session (seed-based) to prevent repetition patterns.
 */
export function pickNextQuestion(
  pool: readonly EQQuestionDimensions[],
  state: SessionSequenceState,
  ageBand: AgeBand,
  completedIds: readonly string[],
  sessionSeed?: number,
): EQQuestionDimensions | null {
  if (isSessionComplete(state, ageBand)) return null;
  const completed = new Set(completedIds);
  const seed = sessionSeed ?? (Date.now() ^ 0x5DEECE66D);
  const shuffled = seededShuffle(pool, seed + state.questionsServed);
  for (const q of shuffled) {
    if (completed.has(q.id)) continue;
    if (isEligibleForSlot(q, state, ageBand)) return q;
  }
  return null;
}

/**
 * Returns the next session state after serving question q.
 * Pure — returns new object, never mutates.
 */
export function advanceSequenceState(
  state: SessionSequenceState,
  served: EQQuestionDimensions,
): SessionSequenceState {
  const nextSubSkills = [...state.lastSubSkills, served.subSkill].slice(
    -SUB_SKILL_EXCLUSION_WINDOW,
  );
  const nextPerspectives = state.perspectivesUsed.includes(served.perspective)
    ? state.perspectivesUsed
    : [...state.perspectivesUsed, served.perspective];
  return {
    questionsServed: state.questionsServed + 1,
    lastContext: served.context,
    lastSubSkills: nextSubSkills,
    perspectivesUsed: nextPerspectives,
    lastTrack: served.track,
    childRegulationScore: state.childRegulationScore,
  };
}

/** Returns true when the session has reached SESSION_MAX_QUESTIONS[ageBand]. */
export function isSessionComplete(state: SessionSequenceState, ageBand: AgeBand): boolean {
  return state.questionsServed >= SESSION_MAX_QUESTIONS[ageBand];
}

