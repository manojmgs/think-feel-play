/**
 * Adaptive Zone Engine — Engine
 *
 * Replaces static ZPD thresholds with dynamic 4-zone model.
 * Uses confidence scoring + recent accuracy to determine zone.
 * Zone boundaries shift based on recent interactions (not fixed rules).
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  AdaptiveZone,
  ZoneAction,
  ZoneState,
  ZoneTransition,
  ZoneThresholds,
  ZoneAssessment,
} from './types';
import { DEFAULT_ZONE_THRESHOLDS, ZONE_ACTION_MAP } from './types';
import type { ConfidenceScore } from '../confidence-scoring/types';

/** Max transitions to keep in history */
const MAX_TRANSITION_HISTORY = 10;
/** Minimum interactions before zone assessment is reliable */
const MIN_DATA_POINTS = 3;
/** Time (ms) in same zone to be considered "stable" */
const STABILITY_THRESHOLD_MS = 60_000;

export class AdaptiveZoneEngine {
  /**
   * Assess which zone the child is currently in.
   * Uses last N confidence scores + accuracy to compute composite score.
   */
  assess(
    confidenceScores: readonly ConfidenceScore[],
    recentAccuracy: number,
    previousState: ZoneState | null,
  ): ZoneAssessment {
    if (confidenceScores.length < MIN_DATA_POINTS) {
      return this.defaultAssessment(previousState);
    }

    const thresholds = this.computeDynamicThresholds(confidenceScores);
    const compositeScore = this.computeComposite(confidenceScores, recentAccuracy);
    const zone = this.classifyZone(compositeScore, thresholds);
    const action = ZONE_ACTION_MAP[zone];
    const transitioned = previousState !== null && previousState.currentZone !== zone;

    return {
      zone,
      action,
      compositeScore,
      thresholds,
      explanation: this.explain(zone, compositeScore, action),
      transitioned,
    };
  }

  /**
   * Track a zone transition and return updated state.
   */
  transition(
    previousState: ZoneState | null,
    newZone: AdaptiveZone,
    reason: string,
  ): ZoneState {
    const now = Date.now();

    if (!previousState) {
      return {
        currentZone: newZone,
        timeInCurrentZoneMs: 0,
        recentTransitions: [],
        stable: false,
        computedAt: now,
      };
    }

    if (previousState.currentZone === newZone) {
      const timeInZone = now - previousState.computedAt + previousState.timeInCurrentZoneMs;
      return {
        ...previousState,
        timeInCurrentZoneMs: timeInZone,
        stable: timeInZone >= STABILITY_THRESHOLD_MS,
        computedAt: now,
      };
    }

    const t: ZoneTransition = {
      fromZone: previousState.currentZone,
      toZone: newZone,
      triggeredAt: now,
      reason,
    };

    const transitions = [...previousState.recentTransitions, t].slice(-MAX_TRANSITION_HISTORY);

    return {
      currentZone: newZone,
      timeInCurrentZoneMs: 0,
      recentTransitions: transitions,
      stable: false,
      computedAt: now,
    };
  }

  /**
   * Get age-adjusted thresholds.
   * Younger children get wider "learning" zone (more forgiving).
   */
  getAgeAdjustedThresholds(age: number): ZoneThresholds {
    if (age <= 5) {
      return { comfortFloor: 0.80, learningFloor: 0.50, struggleFloor: 0.25 };
    }
    if (age <= 7) {
      return { comfortFloor: 0.82, learningFloor: 0.55, struggleFloor: 0.30 };
    }
    if (age <= 10) {
      return DEFAULT_ZONE_THRESHOLDS;
    }
    // 11+ get tighter thresholds (more precision expected)
    return { comfortFloor: 0.88, learningFloor: 0.65, struggleFloor: 0.40 };
  }

  // ── Private ──

  private computeComposite(scores: readonly ConfidenceScore[], accuracy: number): number {
    const avgConfidence = scores.reduce((sum, s) => sum + s.value, 0) / scores.length;
    // 60% weight on confidence, 40% on raw accuracy
    return avgConfidence * 0.6 + accuracy * 0.4;
  }

  private classifyZone(score: number, thresholds: ZoneThresholds): AdaptiveZone {
    if (score >= thresholds.comfortFloor) return 'comfort';
    if (score >= thresholds.learningFloor) return 'learning';
    if (score >= thresholds.struggleFloor) return 'struggle';
    return 'frustration';
  }

  private computeDynamicThresholds(scores: readonly ConfidenceScore[]): ZoneThresholds {
    // Dynamic: if recent scores are highly variable, widen the learning zone
    const values = scores.map((s) => s.value);
    const variance = this.computeVariance(values);

    const base = DEFAULT_ZONE_THRESHOLDS;
    if (variance > 0.1) {
      // High variance → widen learning zone
      return {
        comfortFloor: base.comfortFloor + 0.03,
        learningFloor: base.learningFloor - 0.05,
        struggleFloor: base.struggleFloor - 0.03,
      };
    }
    return base;
  }

  private computeVariance(values: readonly number[]): number {
    if (values.length <= 1) return 0;
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const sqDiff = values.reduce((sum, v) => sum + (v - mean) ** 2, 0);
    return sqDiff / values.length;
  }

  private explain(zone: AdaptiveZone, score: number, action: ZoneAction): string {
    const pct = Math.round(score * 100);
    switch (zone) {
      case 'comfort': return `Comfort zone (${pct}%) — increasing challenge to keep growing.`;
      case 'learning': return `Learning zone (${pct}%) — optimal challenge level.`;
      case 'struggle': return `Productive struggle (${pct}%) — adding scaffolding support.`;
      case 'frustration': return `Frustration zone (${pct}%) — simplifying to rebuild confidence.`;
    }
  }

  private defaultAssessment(prev: ZoneState | null): ZoneAssessment {
    return {
      zone: prev?.currentZone ?? 'learning',
      action: 'stay',
      compositeScore: 0.65,
      thresholds: DEFAULT_ZONE_THRESHOLDS,
      explanation: 'Insufficient data — maintaining current zone.',
      transitioned: false,
    };
  }
}

