import type { KeyValueStoragePort } from '../../domain/ports';

/**
 * Browser adapter for key-value storage.
 *
 * Keeps direct localStorage usage out of controllers and domain logic.
 */
export class BrowserLocalStorageAdapter implements KeyValueStoragePort {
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
