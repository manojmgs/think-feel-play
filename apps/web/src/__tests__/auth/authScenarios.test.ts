/**
 * authScenarios.test.ts — Auth & session architecture verification suite
 *
 * Covers all 15 scenario groups from 03_auth_session_architecture.md.
 * Tests are spec-first (describe/it stubs with implementation tests for
 * pure logic functions that can be tested without a DOM or network).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  isNewlyAuthenticatedUser,
  markExistingAuthenticatedSession,
  clearExistingAuthenticatedSession,
  hasExistingAuthenticatedSession,
  resolvePostAuthDestination,
  resolveAuthenticatedLandingRoute,
} from '@/services/auth/authNavigation';
import {
  resolvePostLoginRoute,
  AUTH_ROUTES,
  buildAuthCallbackUrl,
  consumePostAuthRedirect,
  rememberPostAuthRedirect,
} from '@/constants/authRoutes';
import { safeStorage } from '@/lib/safeStorage';

// ─── helpers ───────────────────────────────────────────────────────────────

const NOW = '2026-05-19T00:00:00.000Z';

function makeUser(createdAt: string, lastSignInAt: string) {
  return { created_at: createdAt, last_sign_in_at: lastSignInAt };
}

// ─── safeStorage ────────────────────────���─────────────────────────────────

describe('safeStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null for a missing key, does not throw', () => {
    expect(safeStorage.get('__nonexistent__')).toBeNull();
  });

  it('set/get round-trips a value', () => {
    safeStorage.set('test_key', 'hello');
    expect(safeStorage.get('test_key')).toBe('hello');
  });

  it('remove deletes the key', () => {
    safeStorage.set('del_key', 'value');
    safeStorage.remove('del_key');
    expect(safeStorage.get('del_key')).toBeNull();
  });

  it('isAvailable returns true in jsdom environment', () => {
    expect(safeStorage.isAvailable()).toBe(true);
  });

  it('falls back to in-memory when localStorage throws (simulated strict mode)', () => {
    const originalSetItem = localStorage.setItem.bind(localStorage);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => { throw new Error('blocked'); });
    // Should not throw
    expect(() => safeStorage.set('k', 'v')).not.toThrow();
    vi.restoreAllMocks();
    void originalSetItem; // suppress unused var warning
  });
});

// ─── AUTH ROUTES constants ────────────────────────────────────────────────

describe('AUTH_ROUTES', () => {
  it('CALLBACK resolves to /auth/callback', () => {
    expect(AUTH_ROUTES.CALLBACK).toBe('/auth/callback');
  });

  it('LOGIN resolves to /login', () => {
    expect(AUTH_ROUTES.LOGIN).toBe('/login');
  });

  it('PARENT resolves to /parent', () => {
    expect(AUTH_ROUTES.PARENT).toBe('/parent');
  });

  it('ADMIN resolves to /system-admin', () => {
    expect(AUTH_ROUTES.ADMIN).toBe('/system-admin');
  });
});

describe('buildAuthCallbackUrl', () => {
  it('builds absolute URL with provided origin', () => {
    expect(buildAuthCallbackUrl('https://app.pequemente.com')).toBe('https://app.pequemente.com/auth/callback');
  });
});

// ─── resolvePostLoginRoute ────────────────────────────────────────────────

describe('resolvePostLoginRoute', () => {
  it('new user (no FTUE) → /ftue regardless of role', () => {
    expect(resolvePostLoginRoute(['parent'], false)).toBe(AUTH_ROUTES.FTUE);
  });

  it('returning parent → /parent', () => {
    expect(resolvePostLoginRoute(['parent'], true)).toBe(AUTH_ROUTES.PARENT);
  });

  it('returning teacher (no parent) → /teacher', () => {
    expect(resolvePostLoginRoute(['teacher'], true)).toBe(AUTH_ROUTES.TEACHER);
  });

  it('teacher + parent → /parent (parent is default active role)', () => {
    expect(resolvePostLoginRoute(['teacher', 'parent'], true)).toBe(AUTH_ROUTES.PARENT);
  });

  it('systemAdmin → /system-admin', () => {
    expect(resolvePostLoginRoute(['systemAdmin'], true)).toBe(AUTH_ROUTES.ADMIN);
  });

  it('orgAdmin → /org-admin', () => {
    expect(resolvePostLoginRoute(['orgAdmin'], true)).toBe(AUTH_ROUTES.ORG);
  });

  it('schoolAdmin → /school', () => {
    expect(resolvePostLoginRoute(['schoolAdmin'], true)).toBe(AUTH_ROUTES.SCHOOL);
  });

  it('saved deep link /billing is restored for returning parent', () => {
    expect(resolvePostLoginRoute(['parent'], true, '/billing')).toBe('/billing');
  });

  it('external deep link is ignored (safety)', () => {
    // resolvePostLoginRoute calls isSafeAppPath which rejects non-/ paths
    expect(resolvePostLoginRoute(['parent'], true, '//evil.com')).toBe(AUTH_ROUTES.PARENT);
  });
});

// ─── isNewlyAuthenticatedUser ─────────────────────────────────────────────

describe('isNewlyAuthenticatedUser', () => {
  it('returns true when created_at === last_sign_in_at (brand new account)', () => {
    expect(isNewlyAuthenticatedUser(makeUser(NOW, NOW))).toBe(true);
  });

  it('returns false for returning user (last_sign_in_at differs)', () => {
    expect(isNewlyAuthenticatedUser(makeUser(NOW, '2026-05-20T00:00:00.000Z'))).toBe(false);
  });

  it('returns false for null user', () => {
    expect(isNewlyAuthenticatedUser(null)).toBe(false);
  });
});

// ─── existing auth session marker ────────────────────────────────────────

describe('existing auth session marker', () => {
  beforeEach(() => {
    clearExistingAuthenticatedSession();
  });
  afterEach(() => {
    clearExistingAuthenticatedSession();
  });

  it('hasExistingAuthenticatedSession returns false before mark', () => {
    expect(hasExistingAuthenticatedSession()).toBe(false);
  });

  it('hasExistingAuthenticatedSession returns true after mark', () => {
    markExistingAuthenticatedSession();
    expect(hasExistingAuthenticatedSession()).toBe(true);
  });

  it('returns false after clear', () => {
    markExistingAuthenticatedSession();
    clearExistingAuthenticatedSession();
    expect(hasExistingAuthenticatedSession()).toBe(false);
  });
});

// ─── resolvePostAuthDestination ──────────────────────────────────────────

describe('resolvePostAuthDestination', () => {
  it('new user → /ftue', () => {
    expect(resolvePostAuthDestination({ isNewUser: true })).toContain('ftue');
  });

  it('returning parent with no remembered path → /parent', () => {
    const result = resolvePostAuthDestination({
      isNewUser: false,
      profile: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    });
    expect(result).toContain('parent');
  });

  it('remembered deep link /billing is restored for returning user', () => {
    const result = resolvePostAuthDestination({
      isNewUser: false,
      rememberedPath: '/billing',
      profile: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    });
    expect(result).toBe('/billing');
  });

  it('remembered path /login is NOT restored (generic auth route)', () => {
    const result = resolvePostAuthDestination({
      isNewUser: false,
      rememberedPath: '/login',
      profile: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    });
    // Falls back to dashboard, not /login
    expect(result).not.toBe('/login');
  });
});

// ─── resolveAuthenticatedLandingRoute ────────────────────────────────────

describe('resolveAuthenticatedLandingRoute', () => {
  it('systemAdmin → system-admin route', () => {
    expect(resolveAuthenticatedLandingRoute({ roles: ['systemAdmin'], activeRole: 'systemAdmin', role: 'systemAdmin' })).toContain('admin');
  });

  it('teacher (only) → teacher dashboard', () => {
    expect(resolveAuthenticatedLandingRoute({ roles: ['teacher'], activeRole: 'teacher', role: 'teacher' })).toContain('teacher');
  });

  it('parent → parent dashboard', () => {
    expect(resolveAuthenticatedLandingRoute({ roles: ['parent'], activeRole: 'parent', role: 'parent' })).toContain('parent');
  });
});

// ─── post-auth redirect helpers ──────────────────────────────────────────

describe('rememberPostAuthRedirect / consumePostAuthRedirect', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('consumePostAuthRedirect returns fallback when nothing stored', () => {
    expect(consumePostAuthRedirect('/')).toBe('/');
  });

  it('round-trips a safe internal path', () => {
    rememberPostAuthRedirect('/billing');
    expect(consumePostAuthRedirect('/')).toBe('/billing');
  });

  it('consumes the value (second call returns fallback)', () => {
    rememberPostAuthRedirect('/billing');
    consumePostAuthRedirect('/');
    expect(consumePostAuthRedirect('/')).toBe('/');
  });

  it('does not store /auth/callback (guard route)', () => {
    rememberPostAuthRedirect('/auth/callback');
    expect(consumePostAuthRedirect('/')).toBe('/');
  });

  it('does not store external URLs starting with //', () => {
    rememberPostAuthRedirect('//evil.com');
    expect(consumePostAuthRedirect('/')).toBe('/');
  });
});

// ─── Scenario stubs (require DOM / network — marked as placeholders) ─────

describe('Auth — new user signup scenarios (integration)', () => {
  it.todo('Google OAuth new user → routes to /ftue');
  it.todo('Email new user → routes to /ftue after email verification');
  it.todo('Magic link new user → routes to /ftue');
  it.todo('Duplicate email signup → switches to sign-in tab, preserves email');
});

describe('Auth — returning user login scenarios (integration)', () => {
  it.todo('Returning parent → routes to /parent');
  it.todo('Returning teacher → routes to /teacher');
  it.todo('Returning teacher+parent → routes to /parent (default active role)');
  it.todo('Returning SystemAdmin → routes to /system-admin');
  it.todo('Pre-auth deep link /billing → restored after login');
});

describe('Session windows — free tier (integration)', () => {
  it.todo('Free user: 30-minute limit enforced server-side');
  it.todo('Free user: clearing localStorage does not bypass limit');
  it.todo('Free user: new day resets window');
  it.todo('Premium user: heartbeat returns { unlimited: true }');
});

describe('Multi-device (integration)', () => {
  // Covered by apps/web/src/hooks/__tests__/useDeviceSessionGuard.test.tsx:
  // free device polls auth_sessions and self-signs-out when invalidated_at is set.
  it.todo('Free user: second device login invalidates first session via /api/register-session');
  it.todo('Premium user: two devices can be active simultaneously');
});

describe('PIN gate (integration)', () => {
  it.todo('Child taps parent dashboard → PinGate shown');
  it.todo('Correct PIN → onSuccess called, PIN cleared from state');
  it.todo('Wrong PIN → error shown, PIN cleared from state');
  it.todo('429 response from server → rate-limit message shown');
  it.todo('Teacher without parent role → ModeSwitch not rendered');
  it.todo('Teacher+parent → PinGate fires when switching to parent mode');
});

describe('SystemAdmin session guard (integration)', () => {
  it.todo('SystemAdmin: session older than 8 hours → forced sign-out + redirect to /login');
  it.todo('SystemAdmin: fresh session → no forced sign-out');
  it.todo('Regular parent: guard is a no-op');
});

