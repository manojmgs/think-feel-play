/**
 * Central auth route and redirect constants.
 */

/** Route used by Supabase email/OAuth auth callbacks. */
export const AUTH_CALLBACK_ROUTE = '/auth/callback';

/** Route used for direct sign-in entry from verification and shared links. */
export const LOGIN_ROUTE = '/login';

/** One-session key used to resume the last page after OAuth completes. */
export const POST_AUTH_REDIRECT_STORAGE_KEY = 'pequemente_post_auth_redirect';

/** One-session key used to remember the page before sign-in starts. */
export const PRE_AUTH_ROUTE_STORAGE_KEY = 'pre_auth_route';

/** Marker for returning-user auth state. */
export const RETURNING_USER_STORAGE_KEY = 'returning_user';

// ─── Named route map (import AUTH_ROUTES wherever you need a route constant) ────

export const AUTH_ROUTES = {
  // Auth flow
  CALLBACK:     AUTH_CALLBACK_ROUTE,
  LOGIN:        LOGIN_ROUTE,

  // Post-login destinations by role
  PARENT:       '/parent',
  TEACHER:      '/teacher',
  SCHOOL:       '/school',
  ORG:          '/org-admin',
  ADMIN:        '/system-admin',

  // Onboarding
  FTUE:         '/ftue',

  // Public / demo
  LANDING:      '/',
  DEMO_KID:     '/ftue/demo/kid',
  DEMO_PARENT:  '/ftue/demo/parent',
  DEMO_TEACHER: '/ftue/demo/teacher',
  DEMO_COMPLETE:'/ftue/demo/complete',
} as const;

export type AuthRoute = (typeof AUTH_ROUTES)[keyof typeof AUTH_ROUTES];

/** Storage keys and helpers used by auth entry points and callbacks. */
export const AUTH_ROUTE_STORAGE = {
  POST_AUTH_REDIRECT_STORAGE_KEY,
  PRE_AUTH_ROUTE_STORAGE_KEY,
  RETURNING_USER_STORAGE_KEY,
} as const;

/**
 * Determines where to send a user after successful login.
 * New accounts → FTUE
 * Returning accounts → their dashboard or saved deep link
 */
export function resolvePostLoginRoute(
  roles: string[],
  hasCompletedFtue: boolean,
  savedDeepLink?: string | null,
): AuthRoute | string {
  if (!hasCompletedFtue) return AUTH_ROUTES.FTUE;
  if (savedDeepLink && isSafeAppPath(savedDeepLink)) return savedDeepLink;
  if (roles.includes('systemAdmin') || roles.includes('admin')) return AUTH_ROUTES.ADMIN;
  if (roles.includes('orgAdmin')) return AUTH_ROUTES.ORG;
  if (roles.includes('schoolAdmin')) return AUTH_ROUTES.SCHOOL;
  if (roles.includes('teacher') && !roles.includes('parent')) return AUTH_ROUTES.TEACHER;
  return AUTH_ROUTES.PARENT;
}

// ─── Existing helpers (unchanged) ────────────────────────────────────────────

/**
 * Build an absolute auth callback URL for Supabase redirects.
 */
export function buildAuthCallbackUrl(origin?: string): string {
  const resolvedOrigin = origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  return `${resolvedOrigin}${AUTH_CALLBACK_ROUTE}`;
}

/**
 * Remember the current in-app location so OAuth can return the parent to the same page.
 */
export function rememberPostAuthRedirect(path?: string): void {
  const nextPath = path ?? getCurrentLocationPath();
  if (!isSafeAppPath(nextPath) || nextPath.startsWith(AUTH_CALLBACK_ROUTE)) {
    return;
  }

  try {
    window.sessionStorage.setItem(POST_AUTH_REDIRECT_STORAGE_KEY, nextPath);
  } catch {
    // Ignore restrictive browser storage failures.
  }
}

/**
 * Consume the pending post-auth redirect path once the callback has completed.
 */
export function consumePostAuthRedirect(fallback = '/'): string {
  try {
    const storedPath = window.sessionStorage.getItem(POST_AUTH_REDIRECT_STORAGE_KEY);
    window.sessionStorage.removeItem(POST_AUTH_REDIRECT_STORAGE_KEY);
    return isSafeAppPath(storedPath) ? storedPath : fallback;
  } catch {
    return fallback;
  }
}

/** Remember the route that initiated sign-in so OAuth can restore it later. */
export function rememberPreAuthRoute(path?: string): void {
  const nextPath = path ?? getCurrentLocationPath();
  if (!isSafeAppPath(nextPath) || nextPath.startsWith(AUTH_CALLBACK_ROUTE) || nextPath.startsWith(LOGIN_ROUTE)) {
    return;
  }

  try {
    window.sessionStorage.setItem(PRE_AUTH_ROUTE_STORAGE_KEY, nextPath);
  } catch {
    // Ignore restrictive browser storage failures.
  }
}

/** Consume the pending pre-auth route once the callback completes. */
export function consumePreAuthRoute(fallback = '/'): string {
  try {
    const storedPath = window.sessionStorage.getItem(PRE_AUTH_ROUTE_STORAGE_KEY);
    window.sessionStorage.removeItem(PRE_AUTH_ROUTE_STORAGE_KEY);
    return isSafeAppPath(storedPath) ? storedPath : fallback;
  } catch {
    return fallback;
  }
}

function getCurrentLocationPath(): string {
  if (typeof window === 'undefined') {
    return '/';
  }

  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function isSafeAppPath(path: string | null | undefined): path is string {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//');
}

/** Exported helper bundle for auth route storage utilities. */
export const AUTH_ROUTE_HELPERS = {
  rememberPostAuthRedirect,
  consumePostAuthRedirect,
  rememberPreAuthRoute,
  consumePreAuthRoute,
} as const;

