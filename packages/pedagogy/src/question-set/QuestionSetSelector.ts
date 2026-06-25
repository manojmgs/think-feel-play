/**
 * Question Set Selector — Pure Logic
 *
 * Selects the next question set for a child based on:
 * - Age-band eligibility (child must meet sub-skill min age)
 * - Non-repetition (completed sets are excluded)
 * - Session continuity (resume in-progress set if exists)
 * - Cognitive progression (sets ordered by setIndex for gradual complexity)
 *
 * Teacher/Psychologist/Brain-Trainer principles applied:
 * - Scaffolded progression: sets within a sub-skill increase in complexity
 * - Zone of Proximal Development: select sets matching current ability
 * - Spaced exposure: rotate sub-skills rather than drilling one
 * - Emotional safety: never overwhelm with too-hard content
 *
 * Pure functions — no I/O, no storage, no side effects.
 * All state is passed in as arguments.
 *
 * @module @pequemente/pedagogy/question-set
 */

import type { QuestionSetDefinition, SetProgress } from './types';
import { QUESTIONS_PER_SET } from './types';
import { AGE_BAND_ORDER, getAgeBandFromAge } from '@pequemente/config/ageBands';

// ── Age-Band Helpers ──────────────────────────────────────────────────────────

/** Standard age bands used across all modules */
const AGE_BAND_RANGES: Record<string, { min: number; max: number }> = {
  '3-5':   { min: 3, max: 5 },
  '6-7':   { min: 6, max: 7 },
  '8-10':  { min: 8, max: 10 },
  '11-13': { min: 11, max: 13 },
  '14-18': { min: 14, max: 18 },
};

// Ordered age bands for progression navigation are imported from the canonical package

/**
 * Resolve a player's age to the matching age band string.
 * @param playerAge - Player age (years, possibly decimal — floor applied)
 * @returns The age band string (e.g., '3-5', '8-10')
 */
export function resolveAgeBand(playerAge: number): string {
  return getAgeBandFromAge(Math.floor(playerAge));
}

/**
 * Policy for what happens when all sets for a sub-skill × age-band are exhausted.
 * - 'advance': move to next age-band (default)
 * - 'cooldown-replay': re-enable completed sets after cooldownMs
 * - 'custom-only': only serve custom (teacher/parent) sets
 */
export type ExhaustionPolicy = 'advance' | 'cooldown-replay' | 'custom-only';

/** Default cooldown for replay policy (30 days) */
const COOLDOWN_REPLAY_MS = 30 * 24 * 60 * 60 * 1000;

// ── Age-Band Progression ──────────────────────────────────────────────────────

/**
 * Get the next age band above the current one.
 * Returns null if already at the highest band.
 *
 * Used when: all sets for a sub-skill in current age-band are exhausted
 * (child has mastered all content at this level).
 *
 * @param currentAgeBand - Current age band (e.g., '6-7')
 * @returns Next age band (e.g., '8-10'), or null if at '14-18'
 */
export function getNextAgeBand(currentAgeBand: string): string | null {
  const idx = AGE_BAND_ORDER.indexOf(currentAgeBand as typeof AGE_BAND_ORDER[number]);
  if (idx < 0 || idx >= AGE_BAND_ORDER.length - 1) return null;
  return AGE_BAND_ORDER[idx + 1];
}

/**
 * Get the previous age band below the current one.
 * Returns null if already at the youngest band.
 *
 * Used when: child is struggling at current age-band's easy difficulty
 * → fall back to harder difficulty of previous age-band.
 *
 * @param currentAgeBand - Current age band (e.g., '8-10')
 * @returns Previous age band (e.g., '6-7'), or null if at '3-5'
 */
export function getPreviousAgeBand(currentAgeBand: string): string | null {
  const idx = AGE_BAND_ORDER.indexOf(currentAgeBand as typeof AGE_BAND_ORDER[number]);
  if (idx <= 0) return null;
  return AGE_BAND_ORDER[idx - 1];
}

/**
 * Select the next set with age-band exhaustion handling.
 *
 * Flow:
 * 1. Try current age-band → if sets available, return one
 * 2. If exhausted AND policy='advance' → try next age-band (easy difficulty sets first)
 * 3. If struggling (caller indicates) → try previous age-band (hard difficulty sets)
 * 4. Returns null only if ALL age-bands are exhausted
 *
 * This integrates with AgeBandAdvisor's recommendation:
 * - AgeBandAdvisor says "level-up" → selectWithProgression uses advance
 * - AgeBandAdvisor says "younger-age-band" → selectWithProgression uses fallback
 *
 * @param allSets - All sets for the module (across ALL age bands)
 * @param completedSetIds - Completed set IDs for this child
 * @param playerAge - Child's age
 * @param subSkillMinAge - Sub-skill age gating map
 * @param direction - 'advance' to move up, 'fallback' to move down, 'current' for same band
 * @param exhaustionPolicy - What to do when current band is exhausted
 */
export function selectWithProgression(
  allSets: readonly QuestionSetDefinition[],
  completedSetIds: readonly string[],
  playerAge: number,
  subSkillMinAge: Readonly<Record<string, number>>,
  direction: 'advance' | 'fallback' | 'current' = 'current',
  exhaustionPolicy: ExhaustionPolicy = 'advance',
): QuestionSetDefinition | null {
  const currentBand = resolveAgeBand(playerAge);
  const completedSet = new Set(completedSetIds);

  // Helper: try to find a set in a specific age band
  const findInBand = (ageBand: string, preferDifficulty?: string): QuestionSetDefinition | null => {
    const age = Math.floor(playerAge);
    const candidates = allSets.filter(set => {
      if (set.ageBand !== ageBand) return false;
      const minAge = subSkillMinAge[set.subSkillId];
      if (minAge !== undefined && age < minAge) return false;
      if (set.questionIds.length < QUESTIONS_PER_SET) return false;
      if (completedSet.has(set.id)) return false;
      return true;
    });

    if (candidates.length === 0) return null;

    // Sort: prefer requested difficulty, then by setIndex
    const diffOrder = preferDifficulty
      ? (s: QuestionSetDefinition) => s.difficulty === preferDifficulty ? 0 : 1
      : () => 0;

    candidates.sort((a, b) => {
      const dA = diffOrder(a);
      const dB = diffOrder(b);
      if (dA !== dB) return dA - dB;
      return a.setIndex - b.setIndex;
    });

    return candidates[0];
  };

  // Direction: fallback to previous age band (struggling child)
  if (direction === 'fallback') {
    const prevBand = getPreviousAgeBand(currentBand);
    if (prevBand) {
      const result = findInBand(prevBand, 'hard');
      if (result) return result;
    }
    // If no prev band or no sets, stay current
    return findInBand(currentBand);
  }

  // Try current band first
  const current = findInBand(currentBand);
  if (current) return current;

  // Current band exhausted — apply policy
  if (exhaustionPolicy === 'advance' || direction === 'advance') {
    const nextBand = getNextAgeBand(currentBand);
    if (nextBand) {
      return findInBand(nextBand, 'easy');
    }
  }

  // custom-only: caller should check ICustomSetStore separately
  // cooldown-replay: would need completedAt timestamps (not implemented here)

  return null;
}

// ── Core Selection Logic ──────────────────────────────────────────────────────

/**
 * Filter sets eligible for a child based on age band and sub-skill min age.
 *
 * @param allSets - All set definitions for the module
 * @param playerAge - Child's current age
 * @param subSkillMinAge - Map of subSkillId → minimum age (from module's levelAgeGating)
 * @returns Sets the child is eligible to attempt
 */
export function filterEligibleSets(
  allSets: readonly QuestionSetDefinition[],
  playerAge: number,
  subSkillMinAge: Readonly<Record<string, number>>,
): QuestionSetDefinition[] {
  const age = Math.floor(playerAge);
  const ageBand = resolveAgeBand(playerAge);

  return allSets.filter(set => {
    // Age band must match child's current band
    if (set.ageBand !== ageBand) return false;

    // Sub-skill must be age-appropriate
    const minAge = subSkillMinAge[set.subSkillId];
    if (minAge !== undefined && age < minAge) return false;

    // Set must have exactly QUESTIONS_PER_SET questions to be valid
    return set.questionIds.length >= QUESTIONS_PER_SET;
  });
}

/**
 * Select the next unattempted set for a child.
 *
 * Algorithm (Teacher/Psychologist perspective):
 * 1. Filter eligible sets (age-band + sub-skill gating)
 * 2. Exclude already-completed sets
 * 3. If a specific sub-skill is requested, prioritize it
 * 4. Otherwise, rotate sub-skills for breadth (coverage principle)
 * 5. Within a sub-skill, pick the lowest-index unfinished set (scaffolded progression)
 *
 * @param allSets - All set definitions for the module
 * @param completedSetIds - IDs of sets already completed by this child
 * @param playerAge - Child's current age
 * @param subSkillMinAge - Map of subSkillId → minimum age
 * @param preferredSubSkillId - Optional: focus on a specific sub-skill
 * @param coveredSubSkillsThisSession - Sub-skills already covered in current session (for rotation)
 * @returns Next set to assign, or null if all eligible sets are completed
 */
export function selectNextSet(
  allSets: readonly QuestionSetDefinition[],
  completedSetIds: readonly string[],
  playerAge: number,
  subSkillMinAge: Readonly<Record<string, number>>,
  preferredSubSkillId?: string,
  coveredSubSkillsThisSession?: readonly string[],
): QuestionSetDefinition | null {
  const completedSet = new Set(completedSetIds);

  // Step 1: Filter eligible
  const eligible = filterEligibleSets(allSets, playerAge, subSkillMinAge);

  // Step 2: Exclude completed
  const available = eligible.filter(set => !completedSet.has(set.id));

  if (available.length === 0) return null;

  // Step 3: Prefer specific sub-skill if requested
  if (preferredSubSkillId) {
    const preferred = available
      .filter(set => set.subSkillId === preferredSubSkillId)
      .sort((a, b) => a.setIndex - b.setIndex);
    if (preferred.length > 0) return preferred[0];
  }

  // Step 4: Rotate sub-skills for breadth
  const covered = new Set(coveredSubSkillsThisSession ?? []);
  const uncoveredSets = available.filter(set => !covered.has(set.subSkillId));
  const candidates = uncoveredSets.length > 0 ? uncoveredSets : available;

  // Step 5: Pick lowest-index set (scaffolded progression)
  candidates.sort((a, b) => {
    // Primary: group by sub-skill, secondary: by set index
    if (a.subSkillId !== b.subSkillId) return a.subSkillId.localeCompare(b.subSkillId);
    return a.setIndex - b.setIndex;
  });

  return candidates[0];
}

// ── Resume or Assign ──────────────────────────────────────────────────────────

/**
 * Resume an in-progress set or assign the next available one.
 *
 * Session Continuity Logic (Brain-Trainer perspective):
 * - If child has an in-progress set → resume it (no context-switching penalty)
 * - If the set is completed → select and assign the next one
 * - Maintains psychological flow and reduces cognitive load
 *
 * @param activeProgress - Current in-progress set (null if none)
 * @param allSets - All set definitions for the module
 * @param completedSetIds - IDs of completed sets
 * @param playerAge - Child's current age
 * @param subSkillMinAge - Map of subSkillId → minimum age
 * @returns The set to use and its progress state, or null if exhausted
 */
export function resumeOrAssign(
  activeProgress: SetProgress | null,
  allSets: readonly QuestionSetDefinition[],
  completedSetIds: readonly string[],
  playerAge: number,
  subSkillMinAge: Readonly<Record<string, number>>,
): { set: QuestionSetDefinition; progress: SetProgress } | null {
  // Resume in-progress set
  if (activeProgress && activeProgress.status === 'in-progress') {
    const set = allSets.find(s => s.id === activeProgress.setId);
    if (set) {
      return { set, progress: activeProgress };
    }
    // Set definition was removed — fall through to assign new
  }

  // Assign next set
  const nextSet = selectNextSet(allSets, completedSetIds, playerAge, subSkillMinAge);
  if (!nextSet) return null;

  const progress: SetProgress = {
    setId: nextSet.id,
    profileId: activeProgress?.profileId ?? '',
    status: 'not-started',
    currentIndex: 0,
    attemptedQuestionIds: [],
    startedAt: Date.now(),
    completedAt: null,
    moduleId: nextSet.moduleId,
  };

  return { set: nextSet, progress };
}

// ── Progress Advancement ──────────────────────────────────────────────────────

/**
 * Advance set progress after a question is answered.
 *
 * @param progress - Current set progress
 * @param answeredQuestionId - The question that was just answered
 * @param setDefinition - The set definition (to check completion)
 * @returns Updated progress (immutable — new object)
 */
export function advanceSetProgress(
  progress: SetProgress,
  answeredQuestionId: string,
  setDefinition: QuestionSetDefinition,
): SetProgress {
  const newAttempted = progress.attemptedQuestionIds.includes(answeredQuestionId)
    ? progress.attemptedQuestionIds
    : [...progress.attemptedQuestionIds, answeredQuestionId];

  const newIndex = Math.min(progress.currentIndex + 1, setDefinition.questionIds.length);
  const isComplete = newAttempted.length >= setDefinition.questionIds.length;

  return {
    ...progress,
    currentIndex: newIndex,
    attemptedQuestionIds: newAttempted,
    status: isComplete ? 'completed' : 'in-progress',
    completedAt: isComplete ? Date.now() : null,
  };
}

/**
 * Get the next unattempted question ID from a set.
 *
 * @param setDefinition - The set definition
 * @param progress - Current progress
 * @returns Next question ID to serve, or null if set is complete
 */
export function getNextQuestionId(
  setDefinition: QuestionSetDefinition,
  progress: SetProgress,
): string | null {
  const attempted = new Set(progress.attemptedQuestionIds);

  for (const qId of setDefinition.questionIds) {
    if (!attempted.has(qId)) return qId;
  }

  return null; // All questions attempted
}

// ── Validation ────────────────────────────────────────────────────────────────

/**
 * Validate a set definition against MODULE_BIBLE rules.
 *
 * @param set - Set definition to validate
 * @returns Array of validation error messages (empty = valid)
 */
export function validateSetDefinition(set: QuestionSetDefinition): string[] {
  const errors: string[] = [];

  if (set.questionIds.length !== QUESTIONS_PER_SET) {
    errors.push(`Set ${set.id}: expected ${QUESTIONS_PER_SET} questions, got ${set.questionIds.length}`);
  }

  const uniqueIds = new Set(set.questionIds);
  if (uniqueIds.size !== set.questionIds.length) {
    errors.push(`Set ${set.id}: contains duplicate question IDs`);
  }

  const themeText = typeof set.theme === 'string' ? set.theme : (set.theme as any)?.en ?? '';
  if (!themeText || themeText.trim().length === 0) {
    errors.push(`Set ${set.id}: missing theme`);
  }

  const cogText = typeof (set as any).cognitiveObjective === 'string'
    ? (set as any).cognitiveObjective
    : ((set as any).cognitiveObjective?.en ?? '');
  if (!cogText || cogText.trim().length === 0) {
    errors.push(`Set ${set.id}: missing cognitiveObjective`);
  }

  if (!AGE_BAND_RANGES[set.ageBand]) {
    errors.push(`Set ${set.id}: invalid ageBand '${set.ageBand}'`);
  }

  return errors;
}

