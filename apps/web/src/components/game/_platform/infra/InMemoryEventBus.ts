import type { IEventBusPort } from '../ports/IEventBusPort';

type Handler = (payload?: Record<string, unknown>) => void;

/**
 * Adapter: In-Memory Event Bus (Observer pattern)
 *
 * Simple pub/sub for decoupling module events from platform subscribers.
 * subscribe() returns an unsubscribe function for cleanup.
 */
export class InMemoryEventBus implements IEventBusPort {
  private readonly listeners = new Map<string, Set<Handler>>();

  publish(event: string, payload?: Record<string, unknown>): void {
    const handlers = this.listeners.get(event);
    if (!handlers) return;
    for (const handler of handlers) {
      handler(payload);
    }
  }

  subscribe(event: string, handler: Handler): () => void {
    let handlers = this.listeners.get(event);
    if (!handlers) {
      handlers = new Set();
      this.listeners.set(event, handlers);
    }
    handlers.add(handler);

    return () => {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.listeners.delete(event);
      }
    };
  }

  /** Reset — for testing only. */
  _reset(): void {
    this.listeners.clear();
  }
}

export const eventBus = new InMemoryEventBus();

