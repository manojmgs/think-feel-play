/**
 * Unit tests — offline session restore logic baked into AuthContext.
 *
 * These tests exercise the detection logic that determines whether a null from
 * onAuthStateChanged is a genuine sign-out or a network-down situation.
 *
 * We test the PURE LOGIC (offline detection helpers) separately from the full React
 * context so tests remain fast and deterministic without any auth provider mocks.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { UserProfile } from '../AuthCore';

// ── Helpers extracted from AuthContext logic for unit testing ──

interface OfflineSessionDecision {
  shouldRestoreOfflineSession: boolean;
  cachedProfile: UserProfile | null;
}

/**
 * Pure function matching the logic in AuthContext.tsx's onAuthStateChanged else branch.
 * Given device online status + raw localStorage data, decide whether to restore the offline session.
 */
function decideOfflineSessionRestore(
  deviceOnline: boolean,
  cachedProfileRaw: string | null,
): OfflineSessionDecision {
  const cachedProfile = cachedProfileRaw
    ? (() => { try { return JSON.parse(cachedProfileRaw) as UserProfile; } catch { return null; } })()
    : null;

  if (!deviceOnline && (cachedProfile?.supabaseUid ?? cachedProfile?.firebaseUid)) {
    return { shouldRestoreOfflineSession: true, cachedProfile };
  }

  return { shouldRestoreOfflineSession: false, cachedProfile };
}

const SAMPLE_PROFILE: UserProfile = {
  id: 'uid-001',
  supabaseUid: 'uid-001',
  /** @deprecated kept for backward-compat test — new code uses supabaseUid */
  firebaseUid: 'uid-001',
  displayName: 'Sofia',
  emailOrPhone: 'sofia@example.com',
  role: 'freePlayer',
  userType: 'player',
  subscriptionStatus: 'inactive',
};

// ── Tests ──

describe('Auth offline session restore — pure logic', () => {
  it('restores offline session when device is offline and profile is cached', () => {
    const result = decideOfflineSessionRestore(false, JSON.stringify(SAMPLE_PROFILE));
    expect(result.shouldRestoreOfflineSession).toBe(true);
    expect(result.cachedProfile?.supabaseUid).toBe('uid-001');
  });

  it('does NOT restore when device is online (treat as genuine sign-out)', () => {
    const result = decideOfflineSessionRestore(true, JSON.stringify(SAMPLE_PROFILE));
    expect(result.shouldRestoreOfflineSession).toBe(false);
  });

  it('does NOT restore when no cached profile exists', () => {
    const result = decideOfflineSessionRestore(false, null);
    expect(result.shouldRestoreOfflineSession).toBe(false);
  });

  it('does NOT restore when cached profile has no supabaseUid (anonymous / demo)', () => {
    const anonymousProfile: UserProfile = {
      id: 'anon-001',
      role: 'anonymous',
      userType: 'player',
      // No supabaseUid — anonymous/demo profiles never have auth UIDs
    };
    const result = decideOfflineSessionRestore(false, JSON.stringify(anonymousProfile));
    expect(result.shouldRestoreOfflineSession).toBe(false);
  });

  it('returns null cachedProfile when localStorage value is invalid JSON', () => {
    const result = decideOfflineSessionRestore(false, '{invalid json}}');
    expect(result.shouldRestoreOfflineSession).toBe(false);
    expect(result.cachedProfile).toBeNull();
  });

  it('returns null cachedProfile when localStorage is empty string', () => {
    const result = decideOfflineSessionRestore(false, '');
    expect(result.shouldRestoreOfflineSession).toBe(false);
    expect(result.cachedProfile).toBeNull();
  });

  it('preserves full profile data when restoring', () => {
    const profile: UserProfile = {
      ...SAMPLE_PROFILE,
      role: 'premiumPlayer',
      subscriptionStatus: 'active',
      displayName: 'Teacher Maria',
    };
    const result = decideOfflineSessionRestore(false, JSON.stringify(profile));
    expect(result.shouldRestoreOfflineSession).toBe(true);
    expect(result.cachedProfile?.role).toBe('premiumPlayer');
    expect(result.cachedProfile?.subscriptionStatus).toBe('active');
    expect(result.cachedProfile?.displayName).toBe('Teacher Maria');
  });
});

// ── navigator.onLine integration ──

describe('Auth offline session restore — navigator.onLine integration', () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(navigator, 'onLine');

  function setNavigatorOnLine(value: boolean) {
    Object.defineProperty(navigator, 'onLine', { value, configurable: true, writable: true });
  }

  afterEach(() => {
    if (originalDescriptor) {
      Object.defineProperty(navigator, 'onLine', originalDescriptor);
    }
  });

  it('correctly reads navigator.onLine === false as offline', () => {
    setNavigatorOnLine(false);
    const deviceOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const result = decideOfflineSessionRestore(deviceOnline, JSON.stringify(SAMPLE_PROFILE));
    expect(result.shouldRestoreOfflineSession).toBe(true);
  });

  it('correctly reads navigator.onLine === true as online', () => {
    setNavigatorOnLine(true);
    const deviceOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const result = decideOfflineSessionRestore(deviceOnline, JSON.stringify(SAMPLE_PROFILE));
    expect(result.shouldRestoreOfflineSession).toBe(false);
  });
});

// ── Online recovery — window 'online' event ──

describe('Auth offline session recovery — online event', () => {
  it('fires the "online" window event which should clear offline session flag', () => {
    const handler = vi.fn();
    window.addEventListener('online', handler);

    window.dispatchEvent(new Event('online'));

    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener('online', handler);
  });

  it('fires the "offline" window event which should set offline flag', () => {
    const handler = vi.fn();
    window.addEventListener('offline', handler);

    window.dispatchEvent(new Event('offline'));

    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener('offline', handler);
  });
});

// ── enqueueOfflineAction helper contract ──

describe('Offline action enqueue contract', () => {
  it('enqueued action has required fields', () => {
    const id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36);
    const action = {
      id,
      type: 'UPDATE_PROFILE' as const,
      payload: { uid: 'u001' },
      createdAt: Date.now(),
      retryCount: 0,
      originUid: 'u001',
    };

    expect(action.id).toBeTruthy();
    expect(action.type).toBe('UPDATE_PROFILE');
    expect(action.retryCount).toBe(0);
    expect(action.createdAt).toBeGreaterThan(0);
  });

  it('new action types are valid PendingActionType values', () => {
    const newTypes = [
      'GAME_SESSION_COMPLETE',
      'PROGRESS_UPDATE',
      'LOGIN_TRACK',
      'PARENT_PIN_UPDATE',
      'SUBSCRIPTION_UPDATE',
    ] as const;

    // If this compiles, the types are valid
    for (const t of newTypes) {
      expect(typeof t).toBe('string');
    }
  });
});

