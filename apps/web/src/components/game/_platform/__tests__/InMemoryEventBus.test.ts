import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryEventBus } from '../infra/InMemoryEventBus';

describe('InMemoryEventBus', () => {
  let bus: InMemoryEventBus;

  beforeEach(() => {
    bus = new InMemoryEventBus();
  });

  it('calls subscriber when event is published', () => {
    const received: unknown[] = [];
    bus.subscribe('test', (p) => received.push(p));

    bus.publish('test', { value: 42 });

    expect(received).toHaveLength(1);
    expect(received[0]).toEqual({ value: 42 });
  });

  it('does not call subscriber for different event', () => {
    const received: unknown[] = [];
    bus.subscribe('alpha', (p) => received.push(p));

    bus.publish('beta', { value: 1 });

    expect(received).toHaveLength(0);
  });

  it('supports multiple subscribers for the same event', () => {
    let countA = 0;
    let countB = 0;
    bus.subscribe('evt', () => countA++);
    bus.subscribe('evt', () => countB++);

    bus.publish('evt');

    expect(countA).toBe(1);
    expect(countB).toBe(1);
  });

  it('unsubscribe stops further notifications', () => {
    let count = 0;
    const unsub = bus.subscribe('evt', () => count++);

    bus.publish('evt');
    expect(count).toBe(1);

    unsub();
    bus.publish('evt');
    expect(count).toBe(1);
  });

  it('publish with no subscribers is a no-op', () => {
    // Should not throw
    bus.publish('no-one-listening', { data: true });
  });

  it('_reset clears all subscriptions', () => {
    let count = 0;
    bus.subscribe('evt', () => count++);
    bus._reset();

    bus.publish('evt');
    expect(count).toBe(0);
  });
});

