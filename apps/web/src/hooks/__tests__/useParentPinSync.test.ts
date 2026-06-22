import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { browserStorage } from '../../components/game/_platform/infra/BrowserLocalStorageAdapter';

const mocks = vi.hoisted(() => ({
  setPinMock: vi.fn(async () => ({ data: { success: true }, error: null, status: 200 })),
}));

// Mock useAuth — supabaseUser is the current auth object (firebaseUser removed May 2026)
vi.mock('@/contexts/useAuth', () => {
  return {
    useAuth: () => ({ supabaseUser: null }),
  };
});

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    parentPin: {
      setPin: mocks.setPinMock,
    },
  },
}));

describe('useParentPinSync (utilities)', () => {
  beforeEach(() => {
    browserStorage.removeItem('pequemente_parent_status_cache_v1');
    browserStorage.removeItem('pequemente_parent_server_status_cache_v1');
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

  it('keeps the local PIN gate intact when the server cache is refreshed', async () => {
    const parentPin = await import('../../services/parent/parentPinService');
    const mod = await import('../useParentPinSync');

    await parentPin.setParentPin('1234');
    expect(browserStorage.getItem('pequemente_parent_status_cache_v1')).toContain('"pinCloudConfirmedAtIso"');

    mod.setCachedServerPinStatus({ isPinSet: false, pinSetAtIso: null, cachedAt: 456 });

    expect(mod.getCachedServerPinStatus()).toEqual({
      version: 1,
      isPinSet: false,
      pinSetAtIso: null,
      cachedAt: 456,
    });
    expect(parentPin.isParentPinSet()).toBe(true);
    expect(browserStorage.getItem('pequemente_parent_server_status_cache_v1')).toContain('"isPinSet":false');
  });
});

