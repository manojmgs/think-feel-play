/**
 * safeStorage — safe localStorage wrapper for the auth layer.
 *
 * Falls back to an in-memory Map when localStorage is blocked
 * (Safari ITP, Firefox strict mode, private browsing).
 *
 * Rules:
 * - Use this for ALL auth-layer localStorage access (FTUE draft, post-auth
 *   redirect, returning-user flags, active_view_context, SystemAdmin login time).
 * - Never call localStorage.getItem / setItem / removeItem directly in auth code.
 * - In-memory fallback survives the current page session only (lost on refresh).
 *   This is acceptable for auth flows — the user re-authenticates on a fresh load.
 *
 * Note: Game/module offline storage continues to use BrowserLocalStorageAdapter
 * via the IStoragePort interface; this file is auth-layer only.
 */

const memoryFallback = new Map<string, string>();

export const safeStorage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  },

  set(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memoryFallback.set(key, value);
    }
  },

  remove(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      memoryFallback.delete(key);
    }
  },

  /** Returns true if localStorage is available and not blocked. */
  isAvailable(): boolean {
    try {
      const test = '__pequemente_storage_probe__';
      window.localStorage.setItem(test, test);
      window.localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  },
} as const;

/* ─── Typed JSON helpers ─────────────────────────────────────────────────────
 * DRY replacement for scattered try/catch JSON.parse blocks.
 * All domain services import these instead of touching localStorage directly.
 * Cyclomatic complexity: 2 per function | Cognitive complexity: 1
 * ──────────────────────────────────────────────────────────────────────────── */

/**
 * Safely read and parse a JSON value from localStorage.
 * Returns `fallback` on missing key, invalid JSON, or any runtime error.
 */
export function safeReadJson<T>(key: string, fallback: T): T {
  const raw = safeStorage.get(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Safely serialise and write a value to localStorage.
 * Silently swallows quota / security errors.
 */
export function safeWriteJson<T>(key: string, value: T): void {
  try {
    safeStorage.set(key, JSON.stringify(value));
  } catch {
    // storage full or blocked — intentional no-op
  }
}

/**
 * Safely read a plain string from localStorage.
 * Returns `fallback` (default '') on any error.
 */
export function safeReadString(key: string, fallback = ''): string {
  return safeStorage.get(key) ?? fallback;
}

/**
 * Safely write a plain string to localStorage.
 */
export function safeWriteString(key: string, value: string): void {
  safeStorage.set(key, value);
}
