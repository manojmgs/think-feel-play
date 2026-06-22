// packages/shared/src/ports/IEventBusPort.ts
// Port: Event Bus — Observer pattern (GoF)
// Promoted from _platform/ports/ to app-wide shared port
// Modules publish domain events; platform subscribes for analytics, dashboards, suggestions.

export interface IEventBusPort {
  publish(event: string, payload?: Record<string, unknown>): void;
  subscribe(event: string, handler: (payload?: Record<string, unknown>) => void): () => void;
}

