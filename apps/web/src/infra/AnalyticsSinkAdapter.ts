/**
 * Adapter: IAnalyticsSink — Routes analytics events to storage
 *
 * Implements the IAnalyticsSink port from @pequemente/analytics.
 * For now, delegates to the existing AnalyticsService.
 * Future: batch-write to MariaDB via Express API.
 *
 * This adapter lives in apps/web/src/infra/ (composition root layer).
 */

import type { IAnalyticsSink, AnalyticsEvent } from '@pequemente/analytics';
import { AnalyticsService } from '@/services/AnalyticsService';

export class AnalyticsSinkAdapter implements IAnalyticsSink {
  private buffer: AnalyticsEvent[] = [];
  private readonly flushThreshold = 20;

  async write(event: AnalyticsEvent): Promise<void> {
    this.forward(event);
    this.buffer.push(event);
    if (this.buffer.length >= this.flushThreshold) {
      await this.flush();
    }
  }

  async writeBatch(events: readonly AnalyticsEvent[]): Promise<void> {
    for (const event of events) {
      this.forward(event);
    }
    this.buffer.push(...events);
    if (this.buffer.length >= this.flushThreshold) {
      await this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.buffer.length === 0) return;
    // Future: POST /api/analytics/batch to Express API
    if (import.meta.env.DEV) {
      console.debug(`[AnalyticsSinkAdapter] Flushed ${this.buffer.length} events`);
    }
    this.buffer = [];
  }

  private forward(event: AnalyticsEvent): void {
    AnalyticsService.trackEvent(event.eventType, {
      details: {
        profileId: event.profileId,
        sessionId: event.sessionId,
        timestamp: event.timestamp,
        ...event.payload,
      },
    });
  }
}

