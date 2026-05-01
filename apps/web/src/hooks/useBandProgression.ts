/**
 * useBandProgression — Teaching-Band Lifecycle Hook
 *
 * Manages the child's TEACHING band (may differ from biological age band).
 * Called at two points:
 *  1. Session START: `getTeachingBand(profileId)` → determines which sets to serve.
 *  2. Session END: `recordSetCompletion(...)` → persists result and evaluates band change.
 *
 * Uses LocalBandProgressStore (offline-safe) as the front-end adapter.
 * BandPromotionStrategy runs pure logic — store I/O happens here via the port.
 *
 * Parent notification is handled by EQDashboardService on the API side.
 * The child NEVER sees band labels, promotions, or demotions.
 *
 * @see packages/pedagogy/src/strategies/BandPromotionStrategy.ts
 * @see apps/web/src/infra/LocalBandProgressStore.ts
 * @see doc/modules/THINK_FEEL_MODULE.md §12
 */

import { useCallback, useRef } from 'react';
import { BandPromotionStrategy } from '@pequemente/pedagogy';
import { LocalBandProgressStore } from '../infra/LocalBandProgressStore';
import type { BandAction } from '@pequemente/pedagogy';
import type { SetQualityRecord } from '@pequemente/shared/ports/IBandProgressStore';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SetCompletionInput {
  /** The set definition ID that was just completed */
  setId: string;
  /** Teaching band active during the set */
  ageBand: string;
  /** Sub-skill covered in this set */
  subSkillId: string;
  /** Average qualityRank across all answered questions (0 = best, 3 = worst) */
  avgQualityRank: number;
  /** Reflection gate exit chosen (null if gate never fired) */
  reflectionGateExitChosen: 'retry' | 'micro' | 'course' | null;
  /** All set IDs the child has ever completed in this module's current band */
  completedSetIdsThisBand: readonly string[];
}

export interface BandProgressionResult {
  /** The band action decided by the strategy */
  action: BandAction;
  /** New teaching band to use for the NEXT set (after any transition) */
  nextTeachingBand: string;
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useBandProgression() {
  // Stable instances — created once
  const storeRef = useRef(new LocalBandProgressStore());
  const strategyRef = useRef(new BandPromotionStrategy(storeRef.current));

  /**
   * Get the teaching band for a profile.
   * Falls back to biological age band on first session.
   *
   * @param profileId   Child profile ID
   * @param biologicalBand  The band derived from the child's profile age (fallback)
   */
  const getTeachingBand = useCallback(
    async (profileId: string, biologicalBand: string): Promise<string> => {
      const state = await storeRef.current.getBandProgress(profileId);

      if (state) return state.currentBand;

      // First session: create initial state seeded with biological band
      const initial = BandPromotionStrategy.createInitialState(
        profileId,
        biologicalBand as Parameters<typeof BandPromotionStrategy.createInitialState>[1],
      );
      await storeRef.current.saveBandProgress(initial);
      return initial.currentBand;
    },
    [],
  );

  /**
   * Record a completed set and evaluate whether a band change should happen.
   * Call this after every set completion (the child is NOT informed of the result).
   *
   * @returns BandProgressionResult with the action and the next teaching band.
   */
  const recordSetCompletion = useCallback(
    async (
      profileId: string,
      input: SetCompletionInput,
    ): Promise<BandProgressionResult> => {
      const record: SetQualityRecord = {
        setId: input.setId,
        ageBand: input.ageBand,
        subSkillId: input.subSkillId,
        avgQualityRank: input.avgQualityRank,
        reflectionGateExitChosen: input.reflectionGateExitChosen,
        timestamp: Date.now(),
      };

      // Atomically append to sliding window
      const updatedState = await storeRef.current.recordSetCompletion(profileId, record);

      // Evaluate whether a band transition should happen
      const action = await strategyRef.current.evaluate(
        profileId,
        input.completedSetIdsThisBand,
      );

      // Apply the transition (persists the new band if action !== 'continue')
      await strategyRef.current.applyBandAction(profileId, action);

      // Determine the teaching band for the next session
      let nextTeachingBand = updatedState.currentBand;
      if (action.action === 'promote' || action.action === 'demote') {
        nextTeachingBand = action.to;
      }

      return { action, nextTeachingBand };
    },
    [],
  );

  /**
   * Read the current band progress state (for debugging / parent API calls).
   */
  const getBandState = useCallback(async (profileId: string) => {
    return storeRef.current.getBandProgress(profileId);
  }, []);

  return { getTeachingBand, recordSetCompletion, getBandState };
}

