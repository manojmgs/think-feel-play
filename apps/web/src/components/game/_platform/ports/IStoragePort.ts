/**
 * Port: Key-Value Storage
 *
 * SOLID — Interface Segregation: minimal surface area.
 * SOLID — Dependency Inversion: modules depend on this, not on localStorage.
 *
 * Concrete adapters: BrowserLocalStorageAdapter, IndexedDbAdapter (future).
 */
export interface IStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

