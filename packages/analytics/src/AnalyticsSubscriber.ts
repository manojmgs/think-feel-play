/**
 * Analytics Subscriber — Event-Driven Wiring
 *
 * Subscribes to session domain events and routes them to collectors.
 * This is the glue between the session engine and the analytics pipeline.
 *
 * Designed to run in:
 *   - apps/web (synchronous, for immediate UI updates)
 *   - apps/worker (async, for heavy analysis)
 */

import type { SessionCollector } from './collectors/SessionCollector';
import type { MasteryCollector } from './collectors/MasteryCollector';
import type { EngagementCollector } from './collectors/EngagementCollector';

export interface EventBusPort {
  subscribe(event: string, handler: (payload?: Record<string, unknown>) => void): () => void;
}

export class AnalyticsSubscriber {
  private unsubscribers: (() => void)[] = [];

  constructor(
    private readonly eventBus: EventBusPort,
    private readonly sessionCollector: SessionCollector,
    private readonly masteryCollector: MasteryCollector,
    private readonly engagementCollector: EngagementCollector,
  ) {}

  /**
   * Start listening to session events.
   */
  start(): void {
    this.unsubscribers.push(
      this.eventBus.subscribe('session:completed', (payload) => {
        if (payload) {
          void this.sessionCollector.collect(payload as never);
        }
      }),
    );

    this.unsubscribers.push(
      this.eventBus.subscribe('session:mastery-updated', (payload) => {
        if (payload) {
          void this.masteryCollector.collect(payload as never);
        }
      }),
    );

    this.unsubscribers.push(
      this.eventBus.subscribe('session:started', (payload) => {
        if (payload) {
          void this.engagementCollector.collect({
            profileId: payload.profileId as string,
            eventType: 'session_start',
            timestamp: Date.now(),
          });
        }
      }),
    );
  }

  /**
   * Stop listening (cleanup).
   */
  stop(): void {
    for (const unsub of this.unsubscribers) unsub();
    this.unsubscribers = [];
  }
}

