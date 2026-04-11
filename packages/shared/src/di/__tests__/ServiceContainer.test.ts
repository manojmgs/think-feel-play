import { describe, it, expect, beforeEach } from 'vitest';
import { ServiceContainer } from '../ServiceContainer';

describe('ServiceContainer', () => {
  beforeEach(() => {
    ServiceContainer.reset();
  });

  it('register() + resolve() creates new instances each call (transient)', () => {
    let callCount = 0;
    const token = Symbol.for('test-transient');
    ServiceContainer.register(token, () => {
      callCount++;
      return { id: callCount };
    });

    const a = ServiceContainer.resolve<{ id: number }>(token);
    const b = ServiceContainer.resolve<{ id: number }>(token);
    expect(a.id).not.toBe(b.id);
    expect(callCount).toBe(2);
  });

  it('singleton() caches instance', () => {
    let callCount = 0;
    const token = Symbol.for('test-singleton');
    ServiceContainer.singleton(token, () => {
      callCount++;
      return { value: 'cached' };
    });

    const a = ServiceContainer.resolve(token);
    const b = ServiceContainer.resolve(token);
    expect(a).toBe(b); // same reference
    expect(callCount).toBe(1);
  });

  it('resolve() throws for unbound token', () => {
    const unbound = Symbol.for('unbound-token');
    expect(() => ServiceContainer.resolve(unbound)).toThrow('No binding');
  });

  it('reset() clears all bindings', () => {
    const token = Symbol.for('test-reset');
    ServiceContainer.singleton(token, () => 'hello');
    expect(ServiceContainer.has(token)).toBe(true);

    ServiceContainer.reset();
    expect(ServiceContainer.has(token)).toBe(false);
    expect(() => ServiceContainer.resolve(token)).toThrow();
  });
});

