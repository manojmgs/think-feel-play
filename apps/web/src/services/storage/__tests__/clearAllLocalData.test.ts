// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const deleteOfflineDbMock = vi.fn<[], Promise<void>>();

vi.mock('../offlineDb', () => ({
  deleteOfflineDb: () => deleteOfflineDbMock(),
}));

import { clearAllLocalData } from '../clearAllLocalData';

describe('clearAllLocalData', () => {
  beforeEach(() => {
    deleteOfflineDbMock.mockReset();
    deleteOfflineDbMock.mockResolvedValue();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deletes the offline IndexedDB and clears web storage', async () => {
    window.localStorage.setItem('a', '1');
    window.sessionStorage.setItem('b', '2');

    await clearAllLocalData();

    expect(deleteOfflineDbMock).toHaveBeenCalledTimes(1);
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it('still clears web storage when IndexedDB deletion rejects', async () => {
    deleteOfflineDbMock.mockRejectedValueOnce(new Error('boom'));
    window.localStorage.setItem('a', '1');

    await expect(clearAllLocalData()).resolves.toBeUndefined();
    expect(window.localStorage.length).toBe(0);
  });
});
