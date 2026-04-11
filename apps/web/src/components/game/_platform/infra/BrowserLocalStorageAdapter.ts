import type { IStoragePort } from '../ports/IStoragePort';

/**
 * Adapter: Browser localStorage
 *
 * Adapts the browser's localStorage API to the IStoragePort interface.
 * Keeps direct localStorage usage out of module code.
 *
 * LSP — substitutable with IndexedDbAdapter, InMemoryAdapter (tests), etc.
 */
export class BrowserLocalStorageAdapter implements IStoragePort {
  getItem(key: string): string | null {
    return window.localStorage.getItem(key);
  }

  setItem(key: string, value: string): void {
    window.localStorage.setItem(key, value);
  }

  removeItem(key: string): void {
    window.localStorage.removeItem(key);
  }
}

/** Shared singleton — avoids constructing per-call. */
export const browserStorage = new BrowserLocalStorageAdapter();

