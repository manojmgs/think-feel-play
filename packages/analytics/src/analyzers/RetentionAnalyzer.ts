/**
 * Analyzer: Retention
 *
 * Measures how well a child retains skills over time.
 * Produces forgetting curves per sub-skill.
 * Pure logic — reads from IMetricsReader, computes analysis.
 */

import type { IMetricsReader, TimeRange } from '../ports';

export interface RetentionReport {
  readonly profileId: string;
  readonly subSkillId: string;
  readonly retentionRate: number;        // 0-1: accuracy after spacing
  readonly forgettingSlope: number;      // negative = forgetting faster
  readonly optimalReviewInterval: number; // ms — when to review for best retention
  readonly dataPoints: number;
}

export class RetentionAnalyzer {
  constructor(private readonly reader: IMetricsReader) {}

  /**
   * Analyze retention for a specific skill.
   */
  async analyze(profileId: string, subSkillId: string): Promise<RetentionReport> {
    const curve = await this.reader.getRetentionCurve(profileId, subSkillId);

    if (curve.length < 2) {
      return {
        profileId,
        subSkillId,
        retentionRate: 1.0,
        forgettingSlope: 0,
        optimalReviewInterval: 24 * 60 * 60_000, // default: 1 day
        dataPoints: curve.length,
      };
    }

    // Simple linear regression on (daysSinceLearn, accuracy)
    const n = curve.length;
    const sumX = curve.reduce((s, p) => s + p.daysSinceLearn, 0);
    const sumY = curve.reduce((s, p) => s + p.accuracy, 0);
    const sumXY = curve.reduce((s, p) => s + p.daysSinceLearn * p.accuracy, 0);
    const sumX2 = curve.reduce((s, p) => s + p.daysSinceLearn * p.daysSinceLearn, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX || 1);
    const intercept = (sumY - slope * sumX) / n;

    // Optimal review = when predicted accuracy drops to 70%
    const targetAccuracy = 0.7;
    const optimalDays = slope !== 0 ? (targetAccuracy - intercept) / slope : 7;
    const optimalMs = Math.max(1, Math.abs(optimalDays)) * 24 * 60 * 60_000;

    const latestAccuracy = curve[curve.length - 1].accuracy;

    return {
      profileId,
      subSkillId,
      retentionRate: latestAccuracy,
      forgettingSlope: slope,
      optimalReviewInterval: optimalMs,
      dataPoints: n,
    };
  }
}

