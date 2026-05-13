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
  getItem(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      // Handle quota exceeded, private browsing, etc.
      return null;
    }
  }

  setItem(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Silently fail on quota exceeded or private browsing
      // TODO: Could emit warning or fallback to memory storage
    }
  }

  removeItem(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Silently fail
    }
  }
}

/**
 * Shared singleton instance — avoids reconstructing per-call.
 * Use this when you don't have access to DI container.
 */
export const browserStorageAdapter = new BrowserStorageAdapter();

