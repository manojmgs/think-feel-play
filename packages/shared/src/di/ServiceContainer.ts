// packages/shared/src/di/ServiceContainer.ts
// Lightweight DI Container — Factory pattern (GoF)
// No external library. Manual composition root. Fully transparent.

type Factory<T> = () => T;

class ServiceContainerImpl {
  private readonly factories = new Map<symbol, Factory<unknown>>();
  private readonly singletons = new Map<symbol, unknown>();

  /**
   * Register a transient factory — new instance on every resolve().
   */
  register<T>(token: symbol, factory: Factory<T>): void {
    this.factories.set(token, factory);
    // Clear cached singleton if re-registering
    this.singletons.delete(token);
  }

  /**
   * Register a singleton factory — created once, cached forever.
   */
  singleton<T>(token: symbol, factory: Factory<T>): void {
    this.factories.set(token, () => {
      if (!this.singletons.has(token)) {
        this.singletons.set(token, factory());
      }
      return this.singletons.get(token) as T;
    });
  }

  /**
   * Resolve a dependency by token.
   * @throws Error if no binding found.
   */
  resolve<T>(token: symbol): T {
    const factory = this.factories.get(token);
    if (!factory) {
      throw new Error(`[ServiceContainer] No binding for ${token.toString()}`);
    }
    return factory() as T;
  }

  /**
   * Check if a token is registered.
   */
  has(token: symbol): boolean {
    return this.factories.has(token);
  }

  /**
   * Reset all bindings — for testing only.
   */
  reset(): void {
    this.factories.clear();
    this.singletons.clear();
  }
}

/** Global singleton container. */
export const ServiceContainer = new ServiceContainerImpl();

