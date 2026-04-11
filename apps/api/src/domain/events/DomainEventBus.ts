/**
 * Domain Event Bus — Observer pattern (GoF)
 *
 * Pure in-process event bus. Decouples aggregates: SessionService publishes
 * `SessionCompleted`, analytics subscriber reacts without SessionService knowing.
 *
 * Registered as a singleton in bootstrap.ts (TOKENS.EventBus).
 */

import type { DomainEvent, EventHandler } from './DomainEvent';

export class DomainEventBus {
  private handlers = new Map<string, Set<EventHandler>>();

  subscribe<T = Record<string, unknown>>(eventName: string, handler: EventHandler<T>): () => void {
    if (!this.handlers.has(eventName)) {
      this.handlers.set(eventName, new Set());
    }
    const set = this.handlers.get(eventName)!;
    set.add(handler as EventHandler);

    // Return unsubscribe function
    return () => { set.delete(handler as EventHandler); };
  }

  async publish<T = Record<string, unknown>>(event: DomainEvent<T>): Promise<void> {
    const set = this.handlers.get(event.eventName);
    if (!set) return;

    const promises: Promise<void>[] = [];
    for (const handler of set) {
      const result = handler(event as DomainEvent);
      if (result instanceof Promise) promises.push(result);
    }

    // Fire and wait — errors are logged but don't break the publisher
    const results = await Promise.allSettled(promises);
    for (const r of results) {
      if (r.status === 'rejected') {
        console.error(`[DomainEventBus] Handler failed for ${event.eventName}:`, r.reason);
      }
    }
  }

  reset(): void {
    this.handlers.clear();
  }
}

