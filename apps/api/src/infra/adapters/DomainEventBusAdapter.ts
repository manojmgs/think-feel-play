/**
 * DomainEventBusAdapter — Adapter pattern (GoF)
 *
 * Bridges the API-side DomainEventBus (which publishes DomainEvent objects)
 * to the IEventBusPort interface (which uses string + payload).
 *
 * This lets @pequemente/analytics AnalyticsSubscriber work identically
 * on both API and web, since both get an IEventBusPort.
 */

import type { DomainEventBus } from '../../domain/events/DomainEventBus';
import type { IEventBusPort } from '@pequemente/shared/ports/IEventBusPort';

export class DomainEventBusAdapter implements IEventBusPort {
  constructor(private readonly bus: DomainEventBus) {}

  publish(event: string, payload?: Record<string, unknown>): void {
    // Fire-and-forget — DomainEventBus.publish is async but IEventBusPort is sync
    void this.bus.publish({
      eventName: event,
      occurredAt: new Date(),
      payload: payload ?? {},
    });
  }

  subscribe(event: string, handler: (payload?: Record<string, unknown>) => void): () => void {
    return this.bus.subscribe(event, (domainEvent) => {
      handler(domainEvent.payload as Record<string, unknown>);
    });
  }
}

