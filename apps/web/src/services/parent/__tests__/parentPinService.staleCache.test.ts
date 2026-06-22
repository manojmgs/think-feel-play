import { describe, it, expect, beforeEach, vi } from 'vitest';
import { waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  setPinMock: vi.fn(async () => ({ data: { success: true }, error: null, status: 200 })),
  verifyPinMock: vi.fn(async () => ({ data: { success: true }, error: null, status: 200 })),
}));

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    parentPin: {
      setPin: mocks.setPinMock,
      verifyPin: mocks.verifyPinMock,
    },
  },
}));

import { clearLocalPinIfServerNewer, isParentPinSet, setParentPin, verifyParentPin } from '../parentPinService';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  } as Storage;
}

describe('parentPinService stale-cache invalidation', () => {
  const storage = createMemoryStorage();

  beforeEach(() => {
    storage.clear();
    mocks.setPinMock.mockClear();
    mocks.verifyPinMock.mockClear();
  });

  it('stores only a boolean PIN status cache and never a PIN value', async () => {
    await setParentPin('1234', storage);

    await waitFor(() => expect(mocks.setPinMock).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(isParentPinSet(storage)).toBe(true));

    expect(storage.getItem('pequemente_parent_status_cache_v1')).toContain('"isPinSet":true');
    expect(Array.from({ length: storage.length }, (_, index) => storage.key(index)).filter((key): key is string => Boolean(key)).some((key) => /pin/i.test(key))).toBe(false);
  });

  it('keeps the boolean cache aligned when the server timestamp is newer', () => {
    storage.setItem('pequemente_parent_status_cache_v1', JSON.stringify({
      version: 1,
      isPinSet: true,
      updatedAtIso: '2020-01-01T00:00:00.000Z',
      cachedAtIso: '2020-01-01T00:00:00.000Z',
    }));

    const result = clearLocalPinIfServerNewer({ serverPinSetAtIso: '2099-01-01T00:00:00.000Z', storage });

    expect(result).toEqual({ cleared: true, reason: 'server_newer' });
    expect(isParentPinSet(storage)).toBe(true);
  });

  it('verifies the PIN through the server and does not require a local PIN value', async () => {
    const verified = await verifyParentPin('1234', storage);

    expect(verified).toBe(true);
    expect(mocks.verifyPinMock).toHaveBeenCalledWith({ pin: '1234' });
    expect(Array.from({ length: storage.length }, (_, index) => storage.key(index)).filter((key): key is string => Boolean(key)).some((key) => /pin/i.test(key))).toBe(false);
  });
});


