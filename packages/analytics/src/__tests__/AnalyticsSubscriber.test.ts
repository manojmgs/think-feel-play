import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AnalyticsSubscriber, type EventBusPort } from '../AnalyticsSubscriber';
import { SessionCollector } from '../collectors/SessionCollector';
import { MasteryCollector } from '../collectors/MasteryCollector';
import { EngagementCollector } from '../collectors/EngagementCollector';
import type { IAnalyticsSink, AnalyticsEvent } from '../ports';

// ── Fakes ──

class FakeEventBus implements EventBusPort {
  private handlers = new Map<string, Set<(payload?: Record<string, unknown>) => void>>();

  subscribe(event: string, handler: (payload?: Record<string, unknown>) => void): () => void {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(handler);
    return () => { this.handlers.get(event)?.delete(handler); };
  }

  emit(event: string, payload?: Record<string, unknown>): void {
    const set = this.handlers.get(event);
    if (set) for (const h of set) h(payload);
  }

  handlerCount(event: string): number {
    return this.handlers.get(event)?.size ?? 0;
  }
}

class FakeSink implements IAnalyticsSink {
  events: AnalyticsEvent[] = [];
  async write(event: AnalyticsEvent): Promise<void> { this.events.push(event); }
  async writeBatch(events: readonly AnalyticsEvent[]): Promise<void> { this.events.push(...events); }
  async flush(): Promise<void> {}
}

describe('AnalyticsSubscriber', () => {
  let bus: FakeEventBus;
  let sink: FakeSink;
  let subscriber: AnalyticsSubscriber;

  beforeEach(() => {
    bus = new FakeEventBus();
    sink = new FakeSink();
    const sessionCollector = new SessionCollector(sink);
    const masteryCollector = new MasteryCollector(sink);
    const engagementCollector = new EngagementCollector(sink);
    subscriber = new AnalyticsSubscriber(bus, sessionCollector, masteryCollector, engagementCollector);
  });

  it('start() subscribes to 3 events; stop() unsubscribes', () => {
    subscriber.start();
    expect(bus.handlerCount('session:completed')).toBe(1);
    expect(bus.handlerCount('session:mastery-updated')).toBe(1);
    expect(bus.handlerCount('session:started')).toBe(1);

    subscriber.stop();
    expect(bus.handlerCount('session:completed')).toBe(0);
    expect(bus.handlerCount('session:mastery-updated')).toBe(0);
    expect(bus.handlerCount('session:started')).toBe(0);
  });

  it('session:completed routes to SessionCollector', () => {
    subscriber.start();
    bus.emit('session:completed', {
      sessionId: 's1', profileId: 'p1', accuracy: 0.8,
      totalQuestions: 10, durationMs: 60000,
    });

    // SessionCollector writes 2+ events (session.completed + engagement.session_count)
    expect(sink.events.length).toBeGreaterThanOrEqual(2);
    expect(sink.events.some(e => e.eventType === 'session.completed')).toBe(true);
  });

  it('session:mastery-updated routes to MasteryCollector', () => {
    subscriber.start();
    bus.emit('session:mastery-updated', {
      profileId: 'p1', subSkillId: 's1',
      previousMastery: 'learning', newMastery: 'proficient',
    });

    expect(sink.events.some(e => e.eventType === 'mastery.changed')).toBe(true);
  });

  it('session:started routes to EngagementCollector', () => {
    subscriber.start();
    bus.emit('session:started', { profileId: 'p1', sessionId: 's1', moduleId: 'think-feel' });

    expect(sink.events.some(e => e.eventType === 'engagement.session_start')).toBe(true);
  });
});

