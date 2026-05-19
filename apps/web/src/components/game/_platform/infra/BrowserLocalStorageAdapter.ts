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
  private readonly memoryStore = new Map<string, string>();
  private readonly hasLocalStorage = this.detectLocalStorageAvailability();

  private detectLocalStorageAvailability(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const probeKey = '__pequemente_storage_probe__';
      window.localStorage.setItem(probeKey, '1');
      window.localStorage.removeItem(probeKey);
      return true;
    } catch {
      return false;
    }
  }

  getItem(key: string): string | null {
    if (this.hasLocalStorage) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    }
    return this.memoryStore.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.hasLocalStorage) {
      try {
        window.localStorage.setItem(key, value);
        return;
      } catch {
        // fall through to memory
      }
    }
    this.memoryStore.set(key, value);
  }

  removeItem(key: string): void {
    if (this.hasLocalStorage) {
      try {
        window.localStorage.removeItem(key);
        return;
      } catch {
        // fall through to memory
      }
    }
    this.memoryStore.delete(key);
  }
}

/** Shared singleton — avoids constructing per-call. */
export const browserStorage = new BrowserLocalStorageAdapter();

