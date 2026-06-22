import { describe, expect, it, vi } from 'vitest';
import { BrowserLocalStorageAdapter } from '../browserLocalStorageAdapter';

describe('BrowserLocalStorageAdapter', () => {
  it('delegates get/set/remove to window.localStorage', () => {
    const getItem = vi.fn(() => null);
    const setItem = vi.fn();
    const removeItem = vi.fn();

    // @ts-ignore - test shim
    vi.stubGlobal('window', {
      localStorage: {
        getItem,
        setItem,
        removeItem,
      },
    });

    const storage = new BrowserLocalStorageAdapter();
    expect(storage.getItem('k')).toBe(null);
    storage.setItem('k', 'v');
    storage.removeItem('k');

    expect(getItem).toHaveBeenCalledWith('k');
    expect(setItem).toHaveBeenCalledWith('k', 'v');
    expect(removeItem).toHaveBeenCalledWith('k');
  });
});
