/**
 * Collector: Mastery Progression
 *
 * Subscribes to session:mastery-updated events.
 * Tracks mastery changes over time for growth charts.
 */

import type { IAnalyticsSink, AnalyticsEvent } from '../ports';

export interface MasteryUpdatedPayload {
  readonly profileId: string;
  readonly subSkillId: string;
  readonly previousMastery: string;
  readonly newMastery: string;
}

export class MasteryCollector {
  constructor(private readonly sink: IAnalyticsSink) {}

  async collect(payload: MasteryUpdatedPayload): Promise<void> {
    const direction = this.computeDirection(payload.previousMastery, payload.newMastery);

    const event: AnalyticsEvent = {
      eventType: 'mastery.changed',
      profileId: payload.profileId,
      timestamp: Date.now(),
      payload: {
        subSkillId: payload.subSkillId,
        from: payload.previousMastery,
        to: payload.newMastery,
        direction,
      },
    };

    await this.sink.write(event);
  }

  private computeDirection(from: string, to: string): 'up' | 'down' | 'stable' {
    const levels = ['novice', 'learning', 'proficient', 'mastered'];
    const fromIdx = levels.indexOf(from);
    const toIdx = levels.indexOf(to);
    if (toIdx > fromIdx) return 'up';
    if (toIdx < fromIdx) return 'down';
    return 'stable';
  }
}

