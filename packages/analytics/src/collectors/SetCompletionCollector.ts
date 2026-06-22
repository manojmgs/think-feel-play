/**
 * SetCompletionCollector — Analytics collector for EQ set completions
 *
 * Subscribes to 'set:completed' events and writes structured analytics
 * events to the sink for parent dashboard consumption.
 *
 * Payload fields are intentionally parent-facing:
 *   - qualityRank averages (parents see "thoughtful answers", not raw numbers)
 *   - reflectionGateExit (parents see "Sofia reflected and chose to learn more")
 *   - bloomLevelsAttempted (parents see cognitive depth, not scores)
 *
 * @see packages/analytics/src/AnalyticsSubscriber.ts  — registration point
 * @see doc/modules/THINK_FEEL_MODULE.md §13
 */

import type { IAnalyticsSink, AnalyticsEvent } from '../ports';

// ── Payload contract (matches event bus publish shape) ───────────────────────

export interface SetCompletedPayload {
  readonly profileId: string;
  readonly sessionId: string;
  readonly setId: string;
  readonly subSkillId: string;
  readonly ageBand: string;
  /** Average qualityRank across all questions in the set (0.0 best → 3.0 needs support) */
  readonly avgQualityRank: number;
  /** Reflection gate exit chosen on the last gate that fired, or null */
  readonly reflectionGateExit: 'retry' | 'micro' | 'course' | null;
  /** Wall-clock duration the child spent on this set */
  readonly durationMs: number;
  /** Bloom taxonomy levels encountered in this set */
  readonly bloomLevelsAttempted: string[];
}

// ── Collector ─────────────────────────────────────────────────────────────────

export class SetCompletionCollector {
  constructor(private readonly sink: IAnalyticsSink) {}

  /**
   * Process a 'set:completed' event.
   * Writes three analytics events:
   *   1. eq.set.completed        — primary record
   *   2. eq.subskill.practiced   — enables per-subskill parent dashboard cards
   *   3. eq.reflection.exit      — only if gate fired (enables "Reflection Moments" card)
   */
  async collect(payload: SetCompletedPayload): Promise<void> {
    const now = Date.now();
    const events: AnalyticsEvent[] = [];

    // 1. Primary set completion record
    events.push({
      eventType: 'eq.set.completed',
      profileId: payload.profileId,
      sessionId: payload.sessionId,
      timestamp: now,
      payload: {
        setId: payload.setId,
        subSkillId: payload.subSkillId,
        ageBand: payload.ageBand,
        avgQualityRank: payload.avgQualityRank,
        reflectionGateExit: payload.reflectionGateExit,
        durationMs: payload.durationMs,
        bloomLevelsAttempted: payload.bloomLevelsAttempted,
      },
    });

    // 2. Sub-skill coverage (one per sub-skill so dashboards can count unique skills)
    events.push({
      eventType: 'eq.subskill.practiced',
      profileId: payload.profileId,
      sessionId: payload.sessionId,
      timestamp: now,
      payload: {
        subSkillId: payload.subSkillId,
        ageBand: payload.ageBand,
        avgQualityRank: payload.avgQualityRank,
      },
    });

    // 3. Reflection gate exit — only if constructive (micro or course)
    if (payload.reflectionGateExit === 'micro' || payload.reflectionGateExit === 'course') {
      events.push({
        eventType: 'eq.reflection.constructive_exit',
        profileId: payload.profileId,
        sessionId: payload.sessionId,
        timestamp: now,
        payload: {
          setId: payload.setId,
          subSkillId: payload.subSkillId,
          exitType: payload.reflectionGateExit,
        },
      });
    }

    await this.sink.writeBatch(events);
  }
}

