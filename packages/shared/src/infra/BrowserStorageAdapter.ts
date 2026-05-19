import type { IStoragePort } from '../ports/IStoragePort';

/**
 * Adapter: Browser localStorage via IStoragePort
 *
 * Provides dependency-inversion for localStorage access.
 * Use this instead of direct window.localStorage calls.
 *
 * Concrete implementation of IStoragePort using browser's localStorage.
 * Can be substituted with InMemoryStorageAdapter for tests or
 * IndexedDbAdapter for larger data storage.
 *
 * Usage in React components:
 * ```ts
 * const storage = getServiceContainer().get(IStoragePort);
 * storage.setItem('key', 'value');
 * ```
 *
 * Usage outside DI:
 * ```ts
 * import { browserStorageAdapter } from '@pequemente/shared/infra/BrowserStorageAdapter';
 * browserStorageAdapter.getItem('key');
 * ```
 */
export class BrowserStorageAdapter implements IStoragePort {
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

/**
 * Shared singleton instance — avoids reconstructing per-call.
 * Use this when you don't have access to DI container.
 */
export const browserStorageAdapter = new BrowserStorageAdapter();

