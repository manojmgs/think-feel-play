/**
 * BandPromotionStrategy — Age-Band Promotion & Demotion Engine
 *
 * Decides when to promote a child to a harder age band (after reflection gate
 * approval + sufficient set coverage) and when to demote (3-of-5 set failures
 * in the sliding window).
 *
 * DESIGN RULES:
 *  - Called AFTER endSession(), NOT during live question answering.
 *  - AgeBandAdvisor handles within-session difficulty adjustment (separate SRP).
 *  - Teaching band ≠ biological age band. Neither is ever shown to the child.
 *  - Demotion uses parent-positive language ("deepening foundations"), never "demoted".
 *  - Pure functions: all side effects happen via IBandProgressStore (injected).
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §12
 * @see packages/shared/src/ports/IBandProgressStore.ts
 * @see packages/pedagogy/src/strategies/AgeBandAdvisor.ts
 */

import type {
  IBandProgressStore,
  BandProgressState,
  SetQualityRecord,
} from '@pequemente/shared/ports/IBandProgressStore';

// ── Constants ─────────────────────────────────────────────────────────────────

const AGE_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;
type AgeBand = typeof AGE_BANDS[number];

/** A set whose avgQualityRank is above this threshold counts as a "failed" set. */
const SET_FAIL_THRESHOLD = 1.5;

/** How many sets in the sliding window must fail to trigger demotion. */
const DEMOTION_FAIL_COUNT = 3;

/** Sliding window size for demotion detection. */
const SLIDING_WINDOW_SIZE = 5;

/** Minimum proportion of the current band's sets that must be completed before promotion. */
const PROMOTION_COVERAGE_RATIO = 0.7;

/** Minimum number of constructive reflection-gate exits (micro|course) needed for promotion. */
const PROMOTION_MIN_CONSTRUCTIVE_EXITS = 3;

/** Demotion cooldown duration (48h). Prevents band-bounce after a hard day. */
const DEMOTION_COOLDOWN_MS = 48 * 60 * 60 * 1000;

/** Promotion cooldown (24h). Prevents false-positive on a single great day. */
const PROMOTION_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/** Total sets per band per module (10 sub-skills × 6 sets = 60). */
const TOTAL_SETS_PER_BAND = 60; // TODO: import from sets/index.ts when available

// ── Result types ──────────────────────────────────────────────────────────────

export type BandAction =
  | { action: 'promote'; from: AgeBand; to: AgeBand; reason: string; parentMessage: string }
  | { action: 'demote';  from: AgeBand; to: AgeBand; reason: string; parentMessage: string; failedSetIds: string[] }
  | { action: 'continue'; reason: string };

// ── Pure helpers ──────────────────────────────────────────────────────────────

function nextBand(band: AgeBand): AgeBand | null {
  const idx = AGE_BANDS.indexOf(band);
  return idx < 0 || idx >= AGE_BANDS.length - 1 ? null : AGE_BANDS[idx + 1];
}

function previousBand(band: AgeBand): AgeBand | null {
  const idx = AGE_BANDS.indexOf(band);
  return idx <= 0 ? null : AGE_BANDS[idx - 1];
}

function isBand(value: string): value is AgeBand {
  return AGE_BANDS.includes(value as AgeBand);
}

// ── Strategy class ────────────────────────────────────────────────────────────

export class BandPromotionStrategy {
  constructor(private readonly store: IBandProgressStore) {}

  /**
   * Evaluate whether a band change should happen after a session ends.
   *
   * @param profileId   The child profile being evaluated.
   * @param completedSetIdsThisBand  All set IDs the child has completed in their current band.
   * @returns BandAction — persist via applyBandAction() if action !== 'continue'.
   */
  async evaluate(
    profileId: string,
    completedSetIdsThisBand: readonly string[],
  ): Promise<BandAction> {
    const state = await this.store.getBandProgress(profileId);
    if (!state) return { action: 'continue', reason: 'No band progress record yet' };

    const demotion = this.evaluateDemotion(state);
    if (demotion.action !== 'continue') return demotion;

    return this.evaluatePromotion(state, completedSetIdsThisBand);
  }

  /**
   * Apply a band action to the persisted state.
   * No-op for action='continue'.
   */
  async applyBandAction(profileId: string, action: BandAction): Promise<void> {
    if (action.action === 'continue') return;

    const state = await this.store.getBandProgress(profileId);
    if (!state) return;

    const now = Date.now();

    const updated: BandProgressState = {
      ...state,
      currentBand: action.to,
      recentSetResults: [], // reset window after band change
      reflectionGateApprovedAt: null,
      demotionCooldownUntil:  action.action === 'demote'  ? now + DEMOTION_COOLDOWN_MS  : state.demotionCooldownUntil,
      promotionCooldownUntil: action.action === 'promote' ? now + PROMOTION_COOLDOWN_MS : state.promotionCooldownUntil,
      updatedAt: now,
    };

    await this.store.saveBandProgress(updated);
  }

  // ── Demotion (3-of-5 sliding window) ───────────────────────────────────────

  /**
   * Evaluate demotion: if 3+ of the last 5 sets are "failed", demote.
   * Pure — reads from state only, no I/O.
   *
   * A "failed" set has avgQualityRank > SET_FAIL_THRESHOLD (majority rank-2 or rank-3).
   * The technique mirrors the "fail-safe" pedagogy: children need 5-set exposure for
   * randomness before we conclude the band is genuinely too hard.
   */
  evaluateDemotion(state: BandProgressState): BandAction {
    if (!isBand(state.currentBand)) {
      return { action: 'continue', reason: 'Invalid currentBand in state' };
    }
    const band = state.currentBand as AgeBand;

    // Guard: can't demote from youngest band
    if (band === '3-5') {
      return { action: 'continue', reason: 'Already at youngest band — scaffolding will be added' };
    }

    // Guard: demotion cooldown — prevents bounce after a hard day
    if (Date.now() < state.demotionCooldownUntil) {
      return { action: 'continue', reason: 'Demotion cooldown active' };
    }

    // Need a full window before deciding
    const window = state.recentSetResults.slice(-SLIDING_WINDOW_SIZE);
    if (window.length < SLIDING_WINDOW_SIZE) {
      return { action: 'continue', reason: `Need ${SLIDING_WINDOW_SIZE} sets before demotion check` };
    }

    const failedSets = window.filter(r => r.avgQualityRank > SET_FAIL_THRESHOLD);
    if (failedSets.length < DEMOTION_FAIL_COUNT) {
      return { action: 'continue', reason: `Only ${failedSets.length}/${DEMOTION_FAIL_COUNT} sets failed` };
    }

    const prevBand = previousBand(band);
    if (!prevBand) return { action: 'continue', reason: 'No previous band available' };

    return {
      action: 'demote',
      from: band,
      to: prevBand,
      reason: `${failedSets.length} of last ${SLIDING_WINDOW_SIZE} sets failed (threshold: avg rank > ${SET_FAIL_THRESHOLD})`,
      // NEVER show "demoted" language — always framed as deeper foundations
      // TODO: localise via tUI() once i18n keys are added
      parentMessage: 'Sofia is deepening her emotional foundations with perfectly pitched scenarios',
      failedSetIds: failedSets.map(r => r.setId),
    };
  }

  /**
   * Evaluate promotion: gate on reflection-gate quality + band coverage.
   * Pure — reads from state and completedSetIds only.
   */
  evaluatePromotion(
    state: BandProgressState,
    completedSetIdsThisBand: readonly string[],
  ): BandAction {
    if (!isBand(state.currentBand)) {
      return { action: 'continue', reason: 'Invalid currentBand in state' };
    }
    const band = state.currentBand as AgeBand;

    // Guard: no promotion from highest band
    if (band === '14-17') {
      return { action: 'continue', reason: 'Already at highest band' };
    }

    // Guard: promotion cooldown
    if (Date.now() < state.promotionCooldownUntil) {
      return { action: 'continue', reason: 'Promotion cooldown active' };
    }

    // Gate 1: Must have completed enough of the current band's sets (breadth)
    const coverageRatio = completedSetIdsThisBand.length / TOTAL_SETS_PER_BAND;
    if (coverageRatio < PROMOTION_COVERAGE_RATIO) {
      return {
        action: 'continue',
        reason: `Band coverage ${Math.round(coverageRatio * 100)}% < required ${PROMOTION_COVERAGE_RATIO * 100}%`,
      };
    }

    // Gate 2: Reflection gate must have been constructively engaged
    if (!state.reflectionGateApprovedAt) {
      return { action: 'continue', reason: 'No constructive reflection gate exits yet' };
    }

    const constructiveExits = state.recentSetResults.filter(
      r => r.reflectionGateExitChosen === 'micro' || r.reflectionGateExitChosen === 'course',
    );
    if (constructiveExits.length < PROMOTION_MIN_CONSTRUCTIVE_EXITS) {
      return {
        action: 'continue',
        reason: `Only ${constructiveExits.length}/${PROMOTION_MIN_CONSTRUCTIVE_EXITS} constructive reflection exits`,
      };
    }

    const nextB = nextBand(band);
    if (!nextB) return { action: 'continue', reason: 'No next band available' };

    return {
      action: 'promote',
      from: band,
      to: nextB,
      reason: `${Math.round(coverageRatio * 100)}% band coverage + ${constructiveExits.length} constructive exits`,
      // TODO: localise via tUI() once i18n keys are added
      parentMessage: 'Sofia is ready for more challenging emotional thinking!',
    };
  }

  /**
   * Create an initial BandProgressState for a new child.
   * The starting band matches the child's biological age band.
   */
  static createInitialState(profileId: string, biologicalAgeBand: AgeBand): BandProgressState {
    return {
      profileId,
      currentBand: biologicalAgeBand,
      recentSetResults: [],
      reflectionGateApprovedAt: null,
      demotionCooldownUntil: 0,
      promotionCooldownUntil: 0,
      cycleCount: 0,
      updatedAt: Date.now(),
    };
  }
}

