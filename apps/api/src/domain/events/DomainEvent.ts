/**
 * Domain Event — base contract for all events published within the domain.
 *
 * Observer pattern (GoF): DomainEventBus manages subscriptions.
 * Events carry immutable payloads describing what happened.
 */

export interface DomainEvent<T = Record<string, unknown>> {
  readonly eventName: string;
  readonly occurredAt: Date;
  readonly payload: T;
}

export type EventHandler<T = Record<string, unknown>> = (event: DomainEvent<T>) => void | Promise<void>;

