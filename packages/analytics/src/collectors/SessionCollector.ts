/**
 * Collector: Session Metrics
 *
 * Subscribes to session:completed events and computes per-session analytics.
 * Pure logic — receives raw event, produces structured AnalyticsEvent.
 *
 * Runs in apps/worker/ (async) or can be called synchronously.
 */

import type { IAnalyticsSink, AnalyticsEvent } from '../ports';

export interface SessionCompletedPayload {
  readonly sessionId: string;
  readonly profileId: string;
  readonly accuracy: number;
  readonly totalQuestions: number;
  readonly durationMs: number;
  readonly skillsCovered?: readonly string[];
  readonly highestDifficulty?: string;
}

export class SessionCollector {
  constructor(private readonly sink: IAnalyticsSink) {}

  /**
   * Process a session:completed event.
   */
  async collect(payload: SessionCompletedPayload): Promise<void> {
    const events: AnalyticsEvent[] = [
      {
        eventType: 'session.completed',
        profileId: payload.profileId,
        sessionId: payload.sessionId,
        timestamp: Date.now(),
        payload: {
          accuracy: payload.accuracy,
          totalQuestions: payload.totalQuestions,
          durationMs: payload.durationMs,
          highestDifficulty: payload.highestDifficulty,
        },
      },
      // Engagement signal
      {
        eventType: 'engagement.session_count',
        profileId: payload.profileId,
        sessionId: payload.sessionId,
        timestamp: Date.now(),
        payload: {
          durationMs: payload.durationMs,
          completed: true,
        },
      },
    ];

    // Skill coverage events
    if (payload.skillsCovered) {
      for (const skillId of payload.skillsCovered) {
        events.push({
          eventType: 'skill.practiced',
          profileId: payload.profileId,
          sessionId: payload.sessionId,
          timestamp: Date.now(),
          payload: { subSkillId: skillId },
        });
      }
    }

    await this.sink.writeBatch(events);
  }
}

