// @languagebee-mode
/**
 * SREngine — Pure Spaced Repetition Logic
 *
 * Design principles applied:
 *   - Strategy Pattern (GoF): SR_STAGE_TRANSITION_RULES from types — per-stage
 *     behavior is data, not conditionals. Engine just reads the table.
 *   - SRP (SOLID): Each exported function does exactly one thing.
 *   - OCP (SOLID): New stages = extend SR_STAGE_TRANSITION_RULES. No engine changes.
 *   - DRY: Shared logic factored into private helpers; no repeated date arithmetic.
 *   - Cyclomatic complexity ≤ 5 per function (enforced by extracting step helpers).
 *   - Cognitive complexity minimised: no nested ternaries, no deep nesting.
 *
 * I/O contract: ZERO side effects. All functions are pure and deterministic.
 * SRRepository calls these functions; game components NEVER import from here.
 *
 * ⚠️ Play tab MUST NOT call this engine. See Decision D3 in spacedRepetition.ts.
 */

import type { AgeBand } from '@pequemente/shared/types/languagebee';
import {
  SR_STAGES_ORDER,
  SR_STAGE_INTERVALS_DAYS,
  SR_STAGE_TRANSITION_RULES,
  SR_FORMAT_ROTATION,
  SR_FORMATS_BY_AGE_BAND,
  SR_SESSION_CONFIG_BY_AGE_BAND,
  SR_QUALITY_VERDICT,
  type SRStage,
  type SRGameFormat,
  type SRQueueItem,
  type SRConceptResult,
  type ConceptSRState,
  type Concept,
  type TargetLanguage,
} from '../types/spacedRepetition';

// ── Date helpers (injectable for testing) ─────────────────────────────────────

export function getTodayISO(now = new Date()): string {
  return now.toISOString().split('T')[0];
}

export function addDaysToDate(dateISO: string, days: number): string {
  const d = new Date(dateISO);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function isDateDueOrPast(dateISO: string, now = new Date()): boolean {
  return dateISO <= getTodayISO(now);
}

// ── Factory (GoF): initial SR state ──────────────────────────────────────────

export function createInitialSRState(
  profileId: string,
  conceptId: string,
  targetLanguage: TargetLanguage,
  now = new Date(),
): ConceptSRState {
  return {
    profileId,
    conceptId,
    targetLanguage,
    stage:          'new',
    nextReviewDate: null,       // null = available immediately
    correctStreak:  0,
    totalExposures: 0,
    totalCorrect:   0,
    introducedAt:   now.toISOString(),
    lastSeenAt:     now.toISOString(),
    lastCorrectAt:  null,
    seenInFormats:  [],
    _syncStatus:    'pending',
    _lastSyncedAt:  null,
  };
}

// ── Stage transition helpers (private) ────────────────────────────────────────

/** Compute the next review date given the landing stage and today's ISO string. */
function computeNextReviewDate(landingStage: SRStage, todayISO: string): string | null {
  const interval = SR_STAGE_INTERVALS_DAYS[landingStage];
  return interval > 0 ? addDaysToDate(todayISO, interval) : null;
}

/** Compute next review date after a wrong answer — minimum 1 day buffer. */
function computeNextReviewDateAfterWrong(demotedStage: SRStage, todayISO: string): string {
  const interval = Math.max(1, SR_STAGE_INTERVALS_DAYS[demotedStage]);
  return addDaysToDate(todayISO, interval);
}

// ── Core SR transitions (Strategy pattern consumers) ─────────────────────────
//
// Both functions delegate to SR_STAGE_TRANSITION_RULES (the Strategy table).
// Cyclomatic complexity: applyCorrectAnswer = 3, applyWrongAnswer = 1.

/**
 * Given a correct-path answer (qualityRank 0 or 1), advance the concept's stage.
 *
 * Promotion rules (from SR_STAGE_TRANSITION_RULES):
 *   new         → learning    (1 correct)
 *   learning    → practising  (1 correct)
 *   practising  → remembering (2 consecutive)
 *   remembering → mastered    (3 consecutive)
 *   mastered    → mastered    (streak continues for analytics)
 */
export function applyCorrectAnswer(
  state: ConceptSRState,
  now = new Date(),
): ConceptSRState {
  const todayISO  = getTodayISO(now);
  const rule      = SR_STAGE_TRANSITION_RULES[state.stage];
  const newStreak = state.correctStreak + 1;
  const promotes  = newStreak >= rule.promotionThreshold;
  const nextStage = promotes ? rule.promotedTo : state.stage;

  return {
    ...state,
    stage:          nextStage,
    nextReviewDate: computeNextReviewDate(nextStage, todayISO),
    correctStreak:  promotes ? 0 : newStreak,   // reset on promotion
    totalExposures: state.totalExposures + 1,
    totalCorrect:   state.totalCorrect + 1,
    lastSeenAt:     now.toISOString(),
    lastCorrectAt:  now.toISOString(),
    _syncStatus:    'pending',
  };
}

/**
 * Given a wrong-path answer (qualityRank 2 or 3), demote the concept's stage.
 *
 * Demotion rules (from SR_STAGE_TRANSITION_RULES):
 *   new         → new         (floor — can't go below)
 *   learning    → learning    (floor — introduction is permanent)
 *   practising  → learning
 *   remembering → practising
 *   mastered    → remembering
 *
 * After demotion, concept returns after a minimum 1-day interval.
 */
export function applyWrongAnswer(
  state: ConceptSRState,
  now = new Date(),
): ConceptSRState {
  const todayISO    = getTodayISO(now);
  const demotedStage = SR_STAGE_TRANSITION_RULES[state.stage].demotedTo;

  return {
    ...state,
    stage:          demotedStage,
    nextReviewDate: computeNextReviewDateAfterWrong(demotedStage, todayISO),
    correctStreak:  0,
    totalExposures: state.totalExposures + 1,
    lastSeenAt:     now.toISOString(),
    _syncStatus:    'pending',
  };
}

// ── Format rotation ───────────────────────────────────────────────────────────

/**
 * Pick the best game format for a concept.
 * Strategy: round-robin through SR_FORMAT_ROTATION, age-band restricted,
 * avoiding the 2 most recently seen formats for variety.
 * CC = 2 (find + fallback).
 */
export function pickFormat(
  srState: ConceptSRState,
  ageBand: AgeBand,
): SRGameFormat {
  const allowed  = SR_FORMATS_BY_AGE_BAND[ageBand];
  const recent   = srState.seenInFormats.slice(-2);
  const candidate = SR_FORMAT_ROTATION.find(f => allowed.includes(f) && !recent.includes(f));
  return candidate ?? allowed[0];
}

// ── Session queue builder — step helpers (each CC ≤ 4) ───────────────────────
//
// buildSessionQueue delegates to these four pure helpers.
// This keeps buildSessionQueue's own CC at 2 (two helper calls + mastery check).

/** Step 1: collect all concepts with a due/overdue review, sorted most-overdue first. */
function collectDueReviews(
  concepts: Concept[],
  srStateById: Map<string, ConceptSRState>,
  ageBand: AgeBand,
  now: Date,
): SRQueueItem[] {
  const due: SRQueueItem[] = [];

  for (const concept of concepts) {
    const srState = srStateById.get(concept.conceptId);
    if (!srState || srState.stage === 'new') continue;

    const isDue = srState.nextReviewDate === null || isDateDueOrPast(srState.nextReviewDate, now);
    if (!isDue) continue;

    due.push({ concept, srState, format: pickFormat(srState, ageBand), reason: 'review' });
  }

  return due.sort((a, b) => {
    const da = a.srState.nextReviewDate ?? '0000-00-00';
    const db = b.srState.nextReviewDate ?? '0000-00-00';
    return da < db ? -1 : da > db ? 1 : 0;
  });
}

/** Step 2: collect concepts not yet introduced (no SR state). */
function collectNewConcepts(
  concepts: Concept[],
  srStateById: Map<string, ConceptSRState>,
): Concept[] {
  return concepts.filter(c => !srStateById.has(c.conceptId));
}

/** Step 3: build review + new queue with ratio enforcement. */
function buildRatioQueue(
  dueReviews: SRQueueItem[],
  newConcepts: Concept[],
  profileId: string,
  targetLanguage: TargetLanguage,
  ageBand: AgeBand,
  maxItems: number,
  maxNew: number,
  minRatio: number,
  now: Date,
): { queue: SRQueueItem[]; reviewsAdded: number; newAdded: number } {
  const queue: SRQueueItem[] = [];
  let reviewsAdded = 0;
  let newAdded     = 0;

  // Reserve one slot for new concepts if any exist
  const reviewCap = Math.min(dueReviews.length, maxItems - (newConcepts.length > 0 ? 1 : 0));

  for (const item of dueReviews) {
    if (queue.length >= reviewCap) break;
    queue.push(item);
    reviewsAdded++;
  }

  for (const concept of newConcepts) {
    if (newAdded >= maxNew || queue.length >= maxItems) break;

    const ratioSatisfied = reviewsAdded === 0 || (reviewsAdded / (newAdded + 1)) >= minRatio;
    if (!ratioSatisfied) break;

    const newSRState = createInitialSRState(profileId, concept.conceptId, targetLanguage, now);
    queue.push({ concept, srState: newSRState, format: pickFormat(newSRState, ageBand), reason: 'new-introduction' });
    newAdded++;
  }

  return { queue, reviewsAdded, newAdded };
}

/** Step 4: append re-shows of new concepts in different formats. */
function appendReshows(
  queue: SRQueueItem[],
  ageBand: AgeBand,
  reShowCount: number,
  softCap: number,
): SRQueueItem[] {
  const newIntros   = queue.filter(item => item.reason === 'new-introduction');
  const result      = [...queue];

  for (let i = 0; i < reShowCount; i++) {
    for (const item of newIntros) {
      if (result.length >= softCap + newIntros.length) break;
      const reShowFormat = pickFormat({ ...item.srState, seenInFormats: [item.format] }, ageBand);
      result.push({ ...item, format: reShowFormat, reason: 'new-reshow' });
    }
  }

  return result;
}

// ── Session queue builder — public API ────────────────────────────────────────

export interface BuildSessionQueueInput {
  readonly profileId:         string;
  readonly ageBand:           AgeBand;
  readonly targetLanguage:    TargetLanguage;
  /** All SR states for this profile + language, loaded from repo. */
  readonly allSRStates:       ConceptSRState[];
  /** All concepts for the child's current set + level, loaded from repo. */
  readonly availableConcepts: Concept[];
  readonly now?:              Date;
}

export interface BuildSessionQueueOutput {
  /** Ordered items to show this session. */
  readonly queue: SRQueueItem[];
  /** Summary for the session-header UI ("3 reviews · 1 new word"). */
  readonly summary: {
    readonly totalItems:       number;
    readonly reviewCount:      number;
    readonly newCount:         number;
    /** true when the set is fully mastered — trigger next-set unlock. */
    readonly setFullyMastered: boolean;
  };
}

/**
 * Build the session queue for the Learn tab.
 *
 * Priority order:
 *   1. Due reviews (overdue first)
 *   2. New introductions (ratio-gated, capped at maxNewPerSession)
 *   3. Re-shows of newly-introduced concepts (within same session)
 *
 * CC = 3 (delegates entirely to step helpers above).
 */
export function buildSessionQueue(input: BuildSessionQueueInput): BuildSessionQueueOutput {
  const now    = input.now ?? new Date();
  const config = SR_SESSION_CONFIG_BY_AGE_BAND[input.ageBand];

  const srStateById = new Map<string, ConceptSRState>(
    input.allSRStates.map(s => [s.conceptId, s]),
  );

  const dueReviews  = collectDueReviews(input.availableConcepts, srStateById, input.ageBand, now);
  const newConcepts = collectNewConcepts(input.availableConcepts, srStateById);

  const { queue, reviewsAdded, newAdded } = buildRatioQueue(
    dueReviews,
    newConcepts,
    input.profileId,
    input.targetLanguage,
    input.ageBand,
    config.maxItems,
    config.maxNewPerSession,
    config.minReviewToNewRatio,
    now,
  );

  const finalQueue    = appendReshows(queue, input.ageBand, config.reShowNewCount, config.maxItems);
  const masteredCount = input.allSRStates.filter(s => s.stage === 'mastered').length;
  const totalInSet    = input.availableConcepts.length;

  return {
    queue: finalQueue,
    summary: {
      totalItems:       finalQueue.length,
      reviewCount:      reviewsAdded,
      newCount:         newAdded,
      setFullyMastered: totalInSet > 0 && masteredCount >= totalInSet,
    },
  };
}

// ── Apply session results ─────────────────────────────────────────────────────

/**
 * Given a list of session results, return updated SR states.
 *
 * Uses SR_QUALITY_VERDICT to resolve qualityRank → promote/demote.
 * Decision D1/D2: qualityRank 0-1 = promote, 2-3 = demote.
 *
 * Multiple results for the same concept (re-shows) are processed in order —
 * final state reflects the complete answer sequence.
 *
 * ⚠️ Learn tab only. Play tab MUST NOT call this function. (Decision D3)
 *
 * CC = 3 (loop + verdict branch + format append).
 */
export function applySessionResults(
  results: SRConceptResult[],
  currentStates: ConceptSRState[],
  now = new Date(),
): ConceptSRState[] {
  const stateMap = new Map<string, ConceptSRState>(
    currentStates.map(s => [s.conceptId, s]),
  );

  for (const result of results) {
    const current = stateMap.get(result.conceptId);
    if (!current) continue;

    const withFormat: ConceptSRState = {
      ...current,
      seenInFormats: [...current.seenInFormats.slice(-4), result.format],
    };

    const verdict = SR_QUALITY_VERDICT[result.qualityRank];
    const next    = verdict === 'promote'
      ? applyCorrectAnswer(withFormat, now)
      : applyWrongAnswer(withFormat, now);

    stateMap.set(result.conceptId, next);
  }

  return Array.from(stateMap.values());
}

// ── Statistics helpers (parent/teacher reports) ───────────────────────────────

export interface ConceptMasteryStats {
  readonly totalConcepts:    number;
  readonly byStage:          Record<SRStage, number>;
  readonly masteryPercent:   number;
  readonly averageAccuracy:  number;
  readonly conceptsDueToday: number;
  readonly conceptsOverdue:  number;
}

/**
 * Compute mastery statistics for a concept set.
 * Used by parent dashboard (weekly summary) and teacher reports (heatmap).
 * CC = 4 (loop + 2 date comparisons + accuracy guard).
 */
export function computeMasteryStats(
  srStates: ConceptSRState[],
  totalConceptsInSet: number,
  now = new Date(),
): ConceptMasteryStats {
  const todayISO = getTodayISO(now);

  const byStage: Record<SRStage, number> = {
    new: 0, learning: 0, practising: 0, remembering: 0, mastered: 0,
  };

  let totalCorrect   = 0;
  let totalExposures = 0;
  let dueToday       = 0;
  let overdue        = 0;

  for (const s of srStates) {
    byStage[s.stage]++;
    totalCorrect   += s.totalCorrect;
    totalExposures += s.totalExposures;

    if (s.nextReviewDate === todayISO)       dueToday++;
    else if (s.nextReviewDate !== null && s.nextReviewDate < todayISO) overdue++;
  }

  return {
    totalConcepts:    totalConceptsInSet,
    byStage,
    masteryPercent:   totalConceptsInSet > 0
      ? Math.round((byStage.mastered / totalConceptsInSet) * 100)
      : 0,
    averageAccuracy:  totalExposures > 0
      ? Math.round((totalCorrect / totalExposures) * 100)
      : 0,
    conceptsDueToday: dueToday,
    conceptsOverdue:  overdue,
  };
}

// ── Re-export stage order for consumers that need it ─────────────────────────
export { SR_STAGES_ORDER };

