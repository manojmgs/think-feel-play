/**
 * Sprint 0 Regression Tests — Demo Routing
 *
 * Validates that getDemoSessionRoute() always routes by `originalRole`,
 * never by the mutable `role` field that UI handlers may overwrite.
 *
 * UAC: All 9 scenarios from doc/ftue/00_bug_root_cause.md § Regression Tests Required.
 *
 * @group ftue/sprint0
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getDemoSessionRoute, isDemoSessionActive } from '@/components/ftue/ftueState';
import { FtueRoute } from '@/components/ftue/ftue.constants';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Write a demo session to localStorage exactly as GuestDemoFlow would. */
function writeDemoSession(overrides: Record<string, unknown> = {}): void {
  const base = {
    schemaVersion: 2,
    isDemo: true,
    role: 'kid',
    originalRole: 'kid',
    currentView: 'kid',
    localOnly: true,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem('pequemente_demo_metadata', JSON.stringify({ ...base, ...overrides }));
}

function clearDemoSession(): void {
  localStorage.removeItem('pequemente_demo_metadata');
}

// ---------------------------------------------------------------------------
// getDemoSessionRoute — originalRole takes precedence
// ---------------------------------------------------------------------------

describe('getDemoSessionRoute — originalRole takes precedence', () => {
  beforeEach(() => clearDemoSession());
  afterEach(() => clearDemoSession());

  it('routes kid to / even if role was mutated to parent', () => {
    writeDemoSession({ role: 'parent', originalRole: 'kid', currentView: 'parent' });
    expect(getDemoSessionRoute()).toBe(FtueRoute.KidHome);
  });

  it('routes kid to / even if role was mutated to teacher', () => {
    writeDemoSession({ role: 'teacher', originalRole: 'kid', currentView: 'teacher' });
    expect(getDemoSessionRoute()).toBe(FtueRoute.KidHome);
  });

  it('routes parent to /parent when originalRole is parent', () => {
    writeDemoSession({ role: 'parent', originalRole: 'parent', currentView: 'parent' });
    expect(getDemoSessionRoute()).toBe(FtueRoute.ParentDashboard);
  });

  it('routes teacher to /teacher when originalRole is teacher', () => {
    writeDemoSession({ role: 'teacher', originalRole: 'teacher', currentView: 'teacher' });
    expect(getDemoSessionRoute()).toBe(FtueRoute.TeacherDashboard);
  });

  it('falls back to role when originalRole absent (backward compat — schema v1)', () => {
    // Pre-fix sessions have only `role`, no `originalRole`
    writeDemoSession({ role: 'parent', originalRole: undefined });
    expect(getDemoSessionRoute()).toBe(FtueRoute.ParentDashboard);
  });

  it('returns null when localStorage is empty', () => {
    // no session written
    expect(getDemoSessionRoute()).toBeNull();
  });

  it('returns null when metadata is corrupt JSON', () => {
    localStorage.setItem('pequemente_demo_metadata', '{not json}');
    expect(getDemoSessionRoute()).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// isDemoSessionActive
// ---------------------------------------------------------------------------

describe('isDemoSessionActive', () => {
  beforeEach(() => clearDemoSession());
  afterEach(() => clearDemoSession());

  it('returns true when isDemo flag is set', () => {
    writeDemoSession();
    expect(isDemoSessionActive()).toBe(true);
  });

  it('returns false when localStorage has no demo metadata', () => {
    expect(isDemoSessionActive()).toBe(false);
  });

  it('returns false when isDemo is explicitly false', () => {
    writeDemoSession({ isDemo: false });
    expect(isDemoSessionActive()).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Smoke test — demo kid visiting parent view does NOT get stuck at /parent
// ---------------------------------------------------------------------------

describe('Smoke — Complete FTUE Setup routing (Sprint 0 UAC)', () => {
  afterEach(() => clearDemoSession());

  it('Scenario A: kid demo → visits parent view → getDemoSessionRoute returns /', () => {
    // Simulate: kid started, UI mutated role to 'parent' for portal view
    writeDemoSession({ role: 'parent', originalRole: 'kid', currentView: 'parent' });
    expect(getDemoSessionRoute()).toBe(FtueRoute.KidHome);
  });

  it('Scenario B: kid demo → visits teacher view → getDemoSessionRoute returns /', () => {
    writeDemoSession({ role: 'teacher', originalRole: 'kid', currentView: 'teacher' });
    expect(getDemoSessionRoute()).toBe(FtueRoute.KidHome);
  });

  it('Scenario C: parent demo → getDemoSessionRoute returns /parent', () => {
    writeDemoSession({ role: 'parent', originalRole: 'parent', currentView: 'parent' });
    expect(getDemoSessionRoute()).toBe(FtueRoute.ParentDashboard);
  });

  it('Scenario D: hard refresh persists originalRole (data stays in localStorage)', () => {
    // Data survives page reload as long as localStorage is intact
    writeDemoSession({ role: 'parent', originalRole: 'kid', currentView: 'parent' });
    // Simulate re-read after reload
    const route = getDemoSessionRoute();
    expect(route).toBe(FtueRoute.KidHome);
  });

  it('Scenario E: old session without originalRole falls back gracefully', () => {
    writeDemoSession({ role: 'kid', originalRole: undefined });
    expect(getDemoSessionRoute()).toBe(FtueRoute.KidHome);
    expect(() => getDemoSessionRoute()).not.toThrow();
  });
});

