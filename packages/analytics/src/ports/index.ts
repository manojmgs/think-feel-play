/**
 * @pq/analytics — Ports
 *
 * Sink = where processed metrics are written (MariaDB, queue, etc.)
 * Reader = where dashboards read aggregated metrics from.
 *
 * Pure interfaces — no implementation in this file.
 */

// ── Analytics Sink (write side) ──

export interface AnalyticsEvent {
  readonly eventType: string;
  readonly profileId: string;
  readonly sessionId?: string;
  readonly timestamp: number;
  readonly payload: Record<string, unknown>;
}

export interface IAnalyticsSink {
  write(event: AnalyticsEvent): Promise<void>;
  writeBatch(events: readonly AnalyticsEvent[]): Promise<void>;
  flush(): Promise<void>;
}

// ── Metrics Reader (read side for dashboards) ──

export interface TimeRange {
  readonly from: number;   // epoch ms
  readonly to: number;
}

export interface MasteryProgressionPoint {
  readonly subSkillId: string;
  readonly mastery: string;
  readonly accuracy: number;
  readonly timestamp: number;
}

export interface EngagementMetrics {
  readonly profileId: string;
  readonly period: TimeRange;
  readonly totalSessions: number;
  readonly totalQuestions: number;
  readonly avgSessionDurationMs: number;
  readonly avgAccuracy: number;
  readonly returnRate: number;         // sessions / days in period
  readonly dropOffRate: number;        // sessions started but not completed
}

export interface SkillGrowth {
  readonly subSkillId: string;
  readonly startMastery: string;
  readonly endMastery: string;
  readonly accuracyDelta: number;
  readonly period: TimeRange;
}

export interface IMetricsReader {
  getMasteryProgression(profileId: string, range: TimeRange): Promise<MasteryProgressionPoint[]>;
  getEngagement(profileId: string, range: TimeRange): Promise<EngagementMetrics>;
  getSkillGrowth(profileId: string, range: TimeRange): Promise<SkillGrowth[]>;
  getRetentionCurve(profileId: string, subSkillId: string): Promise<{ daysSinceLearn: number; accuracy: number }[]>;
}

