/**
 * Supabase Browser Client
 *
 * Uses the ANON key + Row Level Security.
 * NEVER import the service-role key here — that is server-side only.
 *
 * RLS enforces all tenant isolation — this client is safe to use in React components.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_BROWSER_URL_ENV = 'VITE_SUPABASE_URL';
const SUPABASE_BROWSER_ANON_KEY_ENV = 'VITE_SUPABASE_ANON_KEY';
const SUPABASE_PLACEHOLDER_URL = 'https://placeholder.supabase.co';
const SUPABASE_PLACEHOLDER_ANON_KEY = 'placeholder';

let hasWarnedAboutMissingConfig = false;
let supabaseSingleton: SupabaseClient | null = null;

/** Canonical browser Supabase configuration. */
export interface SupabaseBrowserConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

function readBrowserSupabaseEnv(name: string): string {
  switch (name) {
    case SUPABASE_BROWSER_URL_ENV:
      return (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
    case SUPABASE_BROWSER_ANON_KEY_ENV:
      return (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
    default:
      return '';
  }
}

/** Read the browser-safe Supabase configuration from Vite environment variables. */
export function getSupabaseBrowserConfig(): SupabaseBrowserConfig {
  const url = readBrowserSupabaseEnv(SUPABASE_BROWSER_URL_ENV);
  const anonKey = readBrowserSupabaseEnv(SUPABASE_BROWSER_ANON_KEY_ENV);

  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey),
  };
}


function warnIfSupabaseBrowserConfigMissing(config: SupabaseBrowserConfig): void {
  if (config.isConfigured || hasWarnedAboutMissingConfig) {
    return;
  }

  hasWarnedAboutMissingConfig = true;
  console.warn(
    `[supabase] ${SUPABASE_BROWSER_URL_ENV} or ${SUPABASE_BROWSER_ANON_KEY_ENV} is missing. ` +
    'Check your environment file. Supabase calls will fail until these are set.',
  );
}

function canUseLocalStorage(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const probeKey = '__pequemente_storage_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

function createSafeAuthStorage(): Storage {
  const memoryStore = new Map<string, string>();
  const useLocalStorage = canUseLocalStorage();

  if (!useLocalStorage) {
    console.warn('[supabase] localStorage unavailable; using in-memory auth session storage for this session.');
  }

  return {
    get length() {
      return useLocalStorage ? window.localStorage.length : memoryStore.size;
    },
    clear(): void {
      if (useLocalStorage) {
        window.localStorage.clear();
        return;
      }
      memoryStore.clear();
    },
    getItem(key: string): string | null {
      if (useLocalStorage) {
        try {
          return window.localStorage.getItem(key);
        } catch {
          return null;
        }
      }
      return memoryStore.get(key) ?? null;
    },
    key(index: number): string | null {
      if (useLocalStorage) {
        try {
          return window.localStorage.key(index);
        } catch {
          return null;
        }
      }
      return Array.from(memoryStore.keys())[index] ?? null;
    },
    removeItem(key: string): void {
      if (useLocalStorage) {
        try {
          window.localStorage.removeItem(key);
        } catch {
          // Ignore browser storage blocking.
        }
        return;
      }
      memoryStore.delete(key);
    },
    setItem(key: string, value: string): void {
      if (useLocalStorage) {
        try {
          window.localStorage.setItem(key, value);
        } catch {
          // Ignore browser storage blocking.
        }
        return;
      }
      memoryStore.set(key, value);
    },
  };
}

/**
 * Liveness-first auth lock for supabase-js.
 *
 * supabase-js serializes auth/PostgREST token access through a cross-tab
 * `navigator.locks` Web Lock. If another tab holds it and is suspended, the
 * default lock waits indefinitely and every auth read / RLS query hangs.
 *
 * This lock bounds acquisition by `acquireTimeout`; if the lock cannot be
 * acquired in time, it runs the operation WITHOUT the lock. Strict cross-tab
 * serialization is traded for guaranteed liveness — a rare concurrent token
 * refresh is tolerated by Supabase's refresh-token rotation.
 */
async function liveAuthLock<R>(
  name: string,
  acquireTimeout: number,
  fn: () => Promise<R>,
): Promise<R> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  if (!locks?.request) {
    return fn();
  }

  const bound = acquireTimeout > 0 ? acquireTimeout : 2500;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), bound);

  try {
    return await locks.request(
      name,
      { mode: 'exclusive', signal: controller.signal },
      async () => fn(),
    );
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      // Lock held longer than the bound (likely a suspended tab). Run lock-free.
      return fn();
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function createFallbackSupabaseClient(): SupabaseClient {
  return {
    from: () => ({
      select: () => Promise.resolve({ data: [], error: null }),
      insert: () => Promise.resolve({ data: null, error: null }),
      upsert: () => Promise.resolve({ data: null, error: null }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getSession: () => Promise.resolve({ data: { session: null } }),
      signOut: () => Promise.resolve({ error: null }),
    },
  } as unknown as SupabaseClient;
}

export function createSupabaseBrowserClient(config: SupabaseBrowserConfig = getSupabaseBrowserConfig()): SupabaseClient {
  warnIfSupabaseBrowserConfigMissing(config);

  try {
    return createClient(
      config.url || SUPABASE_PLACEHOLDER_URL,
      config.anonKey || SUPABASE_PLACEHOLDER_ANON_KEY,
      {
        auth: {
          storage: createSafeAuthStorage(),
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          // Bound cross-tab Web Lock acquisition and fall back to a lock-free run
          // so auth reads / RLS queries can never hang when another (suspended) tab
          // holds the lock. App bootstrap (resolveInitialSession) and the bounded
          // token accessor (sessionAccess) add independent liveness guarantees.
          lock: liveAuthLock,
          lockAcquireTimeout: 2500,
        },
      },
    );
  } catch {
    return createFallbackSupabaseClient();
  }
}

/** Return the shared singleton browser client used across the frontend app. */
export function getSupabaseBrowserClient(): SupabaseClient {
  if (!supabaseSingleton) {
    supabaseSingleton = createSupabaseBrowserClient();
  }

  return supabaseSingleton;
}

/** Browser-safe shared Supabase client. Uses anon key + RLS. */
export const supabase = getSupabaseBrowserClient();

export default supabase;

