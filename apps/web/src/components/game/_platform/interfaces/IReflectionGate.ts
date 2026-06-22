/**
 * Strategy: Reflection Gate
 *
 * State-machine pattern — each module provides its own reducer + context type.
 * The platform only cares that the interface is satisfied.
 *
 * Per ARCHITECT.md §8: Reflection gates trigger after N failed attempts (age-dependent).
 */
export interface IReflectionGate<TContext = unknown, TEvent = unknown> {
  /** Initial context value. */
  readonly initialContext: TContext;

  /** Pure reducer: (currentContext, event) → newContext. */
  reduce(ctx: TContext, event: TEvent): TContext;

  /** Is the reflection gate currently active (not idle/complete)? */
  isActive(ctx: TContext): boolean;
}

