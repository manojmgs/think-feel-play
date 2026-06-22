export interface StorageService {
  getItem<T>(key: string): T | null;
  setItem<T>(key: string, value: T): void;
  removeItem(key: string): void;
  clear(): void;
}

export class LocalStorageService implements StorageService {
  private static loggedKeys = new Set<string>();

  private logOnce(key: string, action: string, error: unknown) {
    const tag = `${action}:${key}`;
    if (LocalStorageService.loggedKeys.has(tag)) return;
    LocalStorageService.loggedKeys.add(tag);
    console.warn(`[storage] ${action} failed for key "${key}" (will silence repeats).`, error);
  }

  getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      this.logOnce(key, 'getItem', error);
      return null;
    }
  }

  setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      this.logOnce(key, 'setItem', error);
    }
  }

  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      this.logOnce(key, 'removeItem', error);
    }
  }

  clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      // global, log once
      this.logOnce('__all__', 'clear', error);
    }
  }
}

export const storageService = new LocalStorageService();
