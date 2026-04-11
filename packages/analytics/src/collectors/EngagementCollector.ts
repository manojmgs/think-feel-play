/**
 * Collector: Engagement
 *
 * Tracks session frequency, drop-off, and return rate.
 * Used for retention dashboards and churn detection.
 */

import type { IAnalyticsSink, AnalyticsEvent } from '../ports';

export interface EngagementSignal {
  readonly profileId: string;
  readonly eventType: 'session_start' | 'session_complete' | 'session_abandon' | 'app_open';
  readonly timestamp: number;
  readonly durationMs?: number;
}

export class EngagementCollector {
  constructor(private readonly sink: IAnalyticsSink) {}

  async collect(signal: EngagementSignal): Promise<void> {
    const event: AnalyticsEvent = {
      eventType: `engagement.${signal.eventType}`,
      profileId: signal.profileId,
      timestamp: signal.timestamp,
      payload: {
        durationMs: signal.durationMs,
      },
    };

    await this.sink.write(event);
  }
}

