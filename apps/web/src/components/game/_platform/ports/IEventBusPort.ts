/**
 * Port: Event Bus (Observer pattern)
 *
 * Modules publish domain events (game-started, level-complete, reflection-triggered).
 * Platform subscribes to route events to analytics, dashboards, suggestions.
 *
 * Generic — the payload type is open to each event name.
 */
export interface IEventBusPort {
  publish(event: string, payload?: Record<string, unknown>): void;
  subscribe(event: string, handler: (payload?: Record<string, unknown>) => void): () => void;
}

