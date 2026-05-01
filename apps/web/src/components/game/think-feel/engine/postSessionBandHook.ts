/**
 * Think-Feel — Post-Session Band Promotion Hook
 *
 * Called by the session engine immediately after endSession().
 * Checks if the child should be promoted or demoted and:
 *   1. Applies the band change via BandPromotionStrategy
 *   2. Publishes the analytics event to the event bus
 *   3. Returns the action so the UI can show parent-facing messaging (if any)
 *
 * NEVER show band labels or promotion/demotion UI to the child.
 * Parent messaging is handled by the dashboard, not by in-session UI.
 *
 * @see packages/pedagogy/src/strategies/BandPromotionStrategy.ts
 * @see apps/web/src/infra/LocalBandProgressStore.ts
 * @module think-feel/engine
 */

import { BandPromotionStrategy } from '@pequemente/pedagogy/strategies/BandPromotionStrategy';
import type { BandAction } from '@pequemente/pedagogy/strategies/BandPromotionStrategy';
import type { IBandProgressStore, SetQualityRecord } from '@pequemente/shared/ports/IBandProgressStore';
import type { EQSessionProgress } from './sessionContinuity';
import type { QualityRank } from '../types/dimensions';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SessionEndContext {
  readonly profileId: string;
  readonly sessionId: string;
  readonly completedSetId: string;
  readonly subSkillId: string;
  readonly ageBand: string;
  readonly qualityRanks: readonly QualityRank[];  // one per question answered
  readonly reflectionGateExitChosen: 'retry' | 'micro' | 'course' | null;
}

export interface PostSessionResult {
  readonly bandAction: BandAction;
  readonly updatedSetQualityRecord: SetQualityRecord;
}

// ── Hook ──────────────────────────────────────────────────────────────────────

/**
 * Run after every set completion.
 *
 * Steps:
 *   1. Build SetQualityRecord from the session context
 *   2. Append to the sliding window in IBandProgressStore
 *   3. Evaluate promotion / demotion
 *   4. Apply the band change (if any)
 *   5. Return the result for analytics event publishing
 */
export async function onSetCompleted(
  ctx: SessionEndContext,
  progress: EQSessionProgress,
  store: IBandProgressStore,
): Promise<PostSessionResult> {
  const strategy = new BandPromotionStrategy(store);

  // Build the quality record for this set
  const avgQualityRank =
    ctx.qualityRanks.length > 0
      ? ctx.qualityRanks.reduce((sum, r) => sum + r, 0) / ctx.qualityRanks.length
      : 0;

  const setRecord: SetQualityRecord = {
    setId: ctx.completedSetId,
    ageBand: ctx.ageBand,
    subSkillId: ctx.subSkillId,
    avgQualityRank,
    reflectionGateExitChosen: ctx.reflectionGateExitChosen,
    timestamp: Date.now(),
  };

  // Append to sliding window (also updates reflectionGateApprovedAt if constructive exit)
  await store.recordSetCompletion(ctx.profileId, setRecord);

  // Evaluate whether band should change
  const bandAction = await strategy.evaluate(ctx.profileId, [...progress.completedSetIds]);

  // Apply the change if needed
  if (bandAction.action !== 'continue') {
    await strategy.applyBandAction(ctx.profileId, bandAction);
  }

  return { bandAction, updatedSetQualityRecord: setRecord };
}

