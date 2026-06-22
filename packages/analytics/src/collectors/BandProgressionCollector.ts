/**
 * BandProgressionCollector — Analytics collector for band promotion & demotion events
 *
 * Subscribes to 'band.promoted' and 'band.demoted' events published by
 * BandPromotionStrategy.applyBandAction().
 *
 * LANGUAGE RULES (non-negotiable):
 *   - 'band.demoted' eventType is for internal analytics only.
 *   - Parent-facing copy comes from the parentMessage field (already localised positive).
 *   - Band labels (e.g. "8-10") are NEVER surfaced to children.
 *
 * @see packages/pedagogy/src/strategies/BandPromotionStrategy.ts
 * @see doc/modules/THINK_FEEL_MODULE.md §13
 */

import type { IAnalyticsSink, AnalyticsEvent } from '../ports';

// ── Payload contracts ─────────────────────────────────────────────────────────

export interface BandPromotedPayload {
  readonly profileId: string;
  readonly sessionId: string;
  readonly fromBand: string;
  readonly toBand: string;
  readonly setsCompletedInBand: number;
  /** Already-localised, parent-positive message (from BandAction.parentMessage) */
  readonly parentMessage: string;
  readonly timestamp: number;
}

export interface BandDemotedPayload {
  readonly profileId: string;
  readonly sessionId: string;
  readonly fromBand: string;
  readonly toBand: string;
  readonly failedSetIds: readonly string[];
  /** Already-localised, parent-positive message (from BandAction.parentMessage) */
  readonly parentMessage: string;
  readonly timestamp: number;
}

// ── Collector ─────────────────────────────────────────────────────────────────

export class BandProgressionCollector {
  constructor(private readonly sink: IAnalyticsSink) {}

  async collectPromotion(payload: BandPromotedPayload): Promise<void> {
    const event: AnalyticsEvent = {
      eventType: 'eq.band.promoted',
      profileId: payload.profileId,
      sessionId: payload.sessionId,
      timestamp: payload.timestamp,
      payload: {
        fromBand: payload.fromBand,
        toBand: payload.toBand,
        setsCompletedInBand: payload.setsCompletedInBand,
        parentMessage: payload.parentMessage,
      },
    };
    await this.sink.write(event);
  }

  async collectDemotion(payload: BandDemotedPayload): Promise<void> {
    const event: AnalyticsEvent = {
      eventType: 'eq.band.demoted',
      profileId: payload.profileId,
      sessionId: payload.sessionId,
      timestamp: payload.timestamp,
      payload: {
        fromBand: payload.fromBand,
        toBand: payload.toBand,
        failedSetCount: payload.failedSetIds.length,
        // NOTE: failedSetIds intentionally omitted from parent payload
        parentMessage: payload.parentMessage,
      },
    };
    await this.sink.write(event);
  }
}

