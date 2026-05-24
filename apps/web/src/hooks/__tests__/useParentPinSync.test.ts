import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock useAuth — supabaseUser is the current auth object (firebaseUser removed May 2026)
vi.mock('@/contexts/useAuth', () => {
  return {
    useAuth: () => ({ supabaseUser: null }),
  };
});

describe('useParentPinSync (utilities)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('getCachedServerPinStatus returns null when empty', async () => {
    const mod = await import('../useParentPinSync');
    expect(mod.getCachedServerPinStatus()).toBeNull();
  });

  it('setCachedServerPinStatus writes and getCachedServerPinStatus reads', async () => {
    const mod = await import('../useParentPinSync');
    mod.setCachedServerPinStatus({ isPinSet: true, pinSetAtIso: '2026-02-10T00:00:00.000Z', cachedAt: 123 });
    expect(mod.getCachedServerPinStatus()).toEqual({
      version: 1,
      isPinSet: true,
      pinSetAtIso: '2026-02-10T00:00:00.000Z',
      cachedAt: 123,
    });
  });
});

