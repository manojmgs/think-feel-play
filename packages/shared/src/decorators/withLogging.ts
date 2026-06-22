// packages/shared/src/decorators/withLogging.ts
// Decorator pattern (GoF) — wraps any port with debug logging
// Zero runtime cost if console.debug is suppressed in production

/**
 * Wrap any object with method-level logging.
 * Uses Proxy — no class inheritance, works with any interface.
 *
 * @example
 * const loggedStorage = withLogging(new BrowserStorageAdapter(), 'Storage');
 */
export function withLogging<T extends object>(target: T, label: string): T {
  return new Proxy(target, {
    get(obj, prop, receiver) {
      const value = Reflect.get(obj, prop, receiver);
      if (typeof value === 'function') {
        return (...args: unknown[]) => {
          console.debug(`[${label}] ${String(prop)}(`, ...args, ')');
          const result = value.apply(obj, args);
          // Handle async
          if (result instanceof Promise) {
            return result.then((res: unknown) => {
              console.debug(`[${label}] ${String(prop)} → resolved`);
              return res;
            });
          }
          return result;
        };
      }
      return value;
    },
  });
}

