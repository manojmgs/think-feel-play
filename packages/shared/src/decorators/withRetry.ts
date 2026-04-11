// packages/shared/src/decorators/withRetry.ts
// Decorator pattern (GoF) — wraps async methods with exponential backoff retry
// Used for ICloudSyncPort, IAIPort — offline resilience

export interface RetryOptions {
  readonly maxAttempts: number;
  readonly baseDelayMs: number;
  readonly maxDelayMs: number;
}

const DEFAULT_RETRY: RetryOptions = {
  maxAttempts: 3,
  baseDelayMs: 500,
  maxDelayMs: 5000,
};

/**
 * Wrap any object's async methods with retry logic.
 *
 * @example
 * const resilientSync = withRetry(cloudSyncAdapter, { maxAttempts: 5 });
 */
export function withRetry<T extends object>(
  target: T,
  options: Partial<RetryOptions> = {},
): T {
  const opts = { ...DEFAULT_RETRY, ...options };

  return new Proxy(target, {
    get(obj, prop, receiver) {
      const value = Reflect.get(obj, prop, receiver);
      if (typeof value !== 'function') return value;

      return async (...args: unknown[]) => {
        let lastError: unknown;
        for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
          try {
            return await value.apply(obj, args);
          } catch (err) {
            lastError = err;
            if (attempt < opts.maxAttempts) {
              const delay = Math.min(
                opts.baseDelayMs * Math.pow(2, attempt - 1),
                opts.maxDelayMs,
              );
              await new Promise((r) => setTimeout(r, delay));
            }
          }
        }
        throw lastError;
      };
    },
  });
}

