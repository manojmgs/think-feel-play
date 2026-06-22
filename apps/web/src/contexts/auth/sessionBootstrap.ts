/**
 * Session Bootstrap
 *
 * Resolves the *initial* Supabase session at app start with a hard liveness
 * guarantee: it never waits indefinitely.
 *
 * Why this exists
 * ───────────────
 * supabase-js serializes auth access through a single `navigator.locks` Web Lock
 * (`lock:sb-<ref>-auth-token`). That lock is shared across every tab/window of the
 * same origin. If another tab holds the lock and is suspended (background-throttled),
 * `auth.getSession()` can stall for a long time — leaving the app's `isLoading`
 * flag stuck `true` and authenticated routes rendering blank.
 *
 * This module bounds the initial read: it races `getSession()` against a timeout.
 * On timeout the caller falls back to the locally cached profile (offline-first)
 * and lets `onAuthStateChange` reconcile the real session once supabase resolves.
 *
 * Pure orchestration — no React, no direct browser globals beyond timers.
 */

import type { Session } from '@supabase/supabase-js';

/** Default bound for the initial session read. */
export const DEFAULT_BOOTSTRAP_TIMEOUT_MS = 3000;

export interface ResolveInitialSessionOptions {
  /** Adapter around `supabase.auth.getSession()`. */
  getSession: () => Promise<{ data: { session: Session | null } }>;
  /** Max time to wait for the initial read before giving up. Defaults to {@link DEFAULT_BOOTSTRAP_TIMEOUT_MS}. */
  timeoutMs?: number;
}

export interface InitialSessionResult {
  /** The resolved session, or null when none / not resolved in time. */
  session: Session | null;
  /** True when the read exceeded the timeout (or failed) rather than resolving cleanly. */
  timedOut: boolean;
}

/**
 * Resolve the initial session without ever hanging.
 *
 * - Resolves with `{ session, timedOut: false }` when `getSession()` settles in time.
 * - Resolves with `{ session: null, timedOut: true }` when the read exceeds
 *   `timeoutMs` or throws.
 *
 * The losing `getSession()` promise is intentionally not awaited; supabase will
 * still emit the real session via `onAuthStateChange` once its internal lock frees.
 */
export async function resolveInitialSession(
  options: ResolveInitialSessionOptions,
): Promise<InitialSessionResult> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_BOOTSTRAP_TIMEOUT_MS;

  const TIMEOUT = Symbol('bootstrap-timeout');
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<typeof TIMEOUT>((resolve) => {
    timer = setTimeout(() => resolve(TIMEOUT), timeoutMs);
  });

  try {
    const outcome = await Promise.race([
      options.getSession().then((result) => result.data.session ?? null),
      timeout,
    ]);

    if (outcome === TIMEOUT) {
      return { session: null, timedOut: true };
    }

    return { session: outcome, timedOut: false };
  } catch {
    // A failed initial read is treated like a timeout: fall back to cache and
    // let onAuthStateChange reconcile.
    return { session: null, timedOut: true };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
