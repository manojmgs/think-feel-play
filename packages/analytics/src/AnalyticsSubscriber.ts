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
import type { SetCompletionCollector } from './collectors/SetCompletionCollector';
import type { BandProgressionCollector } from './collectors/BandProgressionCollector';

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
    /** Optional — only needed when EQ module is loaded */
    private readonly setCompletionCollector?: SetCompletionCollector,
    /** Optional — only needed when EQ module is loaded */
    private readonly bandProgressionCollector?: BandProgressionCollector,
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

    // ── EQ module events (registered only when collectors are provided) ────────

    if (this.setCompletionCollector) {
      this.unsubscribers.push(
        this.eventBus.subscribe('eq:set:completed', (payload) => {
          if (payload) void this.setCompletionCollector!.collect(payload as never);
        }),
      );
    }

    if (this.bandProgressionCollector) {
      this.unsubscribers.push(
        this.eventBus.subscribe('eq:band:promoted', (payload) => {
          if (payload) void this.bandProgressionCollector!.collectPromotion(payload as never);
        }),
      );
      this.unsubscribers.push(
        this.eventBus.subscribe('eq:band:demoted', (payload) => {
          if (payload) void this.bandProgressionCollector!.collectDemotion(payload as never);
        }),
      );
    }
  }

  /**
   * Stop listening (cleanup).
   */
  stop(): void {
    for (const unsub of this.unsubscribers) unsub();
    this.unsubscribers = [];
  }
}

