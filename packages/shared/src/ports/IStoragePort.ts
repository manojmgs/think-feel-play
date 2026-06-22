// packages/shared/src/ports/IStoragePort.ts
// Port: Key-Value Storage — Dependency Inversion (SOLID-D)
// Promoted from _platform/ports/ to app-wide shared port
// Concrete adapters: BrowserLocalStorageAdapter, IndexedDbAdapter, InMemoryStorageAdapter (tests)

export interface IStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

