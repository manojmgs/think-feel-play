/**
 * Session Access
 *
 * A single, lock-safe way to read the current Supabase session / access token
 * from anywhere in the app (API calls, sync, token getters).
 *
 * Why this exists
 * ───────────────
 * supabase-js serializes auth access through a cross-tab `navigator.locks` Web Lock
 * (`lock:sb-<ref>-auth-token`). If another tab/window holds that lock and is
 * suspended, `auth.getSession()` can stall indefinitely. Any request that fetches a
 * token via `getSession()` then hangs forever, freezing whatever awaits it (e.g. the
 * parent dashboard's profile load).
 *
 * This module guarantees liveness:
 *  - Every read is bounded by a timeout (reusing {@link resolveInitialSession}).
 *  - On timeout it returns the last session observed by the auth lifecycle
 *    (`onAuthStateChange` / bootstrap), which is held in memory and needs no lock.
 *
 * The in-memory cache is updated via {@link rememberSession}, called from the auth
 * lifecycle whenever a fresh session is observed.
 */

import type { Session } from '@supabase/supabase-js';
import { supabase, getSupabaseBrowserConfig } from '@/lib/supabase';
import { resolveInitialSession } from './sessionBootstrap';

/** Bound for per-request auth reads. Short, to keep the UI responsive. */
export const DEFAULT_TOKEN_READ_TIMEOUT_MS = 2000;

let cachedSession: Session | null = null;

/** Derive the Supabase auth-token storage key (`sb-<ref>-auth-token`) from the URL. */
function getAuthStorageKey(): string | null {
  try {
    const { url } = getSupabaseBrowserConfig();
    const ref = new URL(url).hostname.split('.')[0];
    return ref ? `sb-${ref}-auth-token` : null;
  } catch {
    return null;
  }
}

/** A session is usable only if it has a token, a user, and is not expired. */
function isSessionUsable(session: Session | null): session is Session {
  if (!session?.access_token || !session.user) return false;
  if (typeof session.expires_at === 'number' && session.expires_at * 1000 <= Date.now()) {
    return false;
  }
  return true;
}

/**
 * Read the persisted session straight from storage — fully lock-free and
 * synchronous. This is the ultimate fallback when both the live (lock-bound)
 * read and the in-memory cache are unavailable (e.g. the very first request
 * before the auth listener has populated the cache).
 */
function readPersistedSession(): Session | null {
  if (typeof window === 'undefined') return null;
  const key = getAuthStorageKey();
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return isSessionUsable(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Record the latest known session so token reads have a lock-free fallback.
 * Called by the auth lifecycle on bootstrap and every auth state change.
 */
export function rememberSession(session: Session | null): void {
  cachedSession = session;
}

/**
 * Resolve the current session without ever hanging on the auth Web Lock.
 * Falls back to the last remembered session, then to the persisted session in
 * storage, when the bounded live read times out or returns nothing.
 */
export async function getSessionSafe(
  timeoutMs: number = DEFAULT_TOKEN_READ_TIMEOUT_MS,
): Promise<Session | null> {
  const { session, timedOut } = await resolveInitialSession({
    getSession: () => supabase.auth.getSession(),
    timeoutMs,
  });

  if (!timedOut && session) {
    cachedSession = session;
    return session;
  }

  return cachedSession ?? readPersistedSession();
}

/**
 * Resolve the current access token without ever hanging on the auth Web Lock.
 * Returns null only when there is genuinely no known session.
 */
export async function getAccessTokenSafe(
  timeoutMs: number = DEFAULT_TOKEN_READ_TIMEOUT_MS,
): Promise<string | null> {
  const session = await getSessionSafe(timeoutMs);
  return session?.access_token ?? null;
}
