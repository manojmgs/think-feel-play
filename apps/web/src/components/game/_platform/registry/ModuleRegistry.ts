import type { ModuleManifest } from './ModuleManifest';

/**
 * Module Registry — Factory pattern.
 *
 * Singleton store of all registered game modules.
 * Modules call `ModuleRegistry.register(manifest)` at import time.
 * The GameShell and mode-select screen read from this registry.
 *
 * No module is hard-coded here — registration is self-service.
 */
class ModuleRegistryImpl {
  private readonly modules = new Map<string, ModuleManifest>();

  /** Register a module manifest. Idempotent — re-registering same id overwrites. */
  register(manifest: ModuleManifest): void {
    this.modules.set(manifest.id, manifest);
  }

  /** Unregister a module by id. No-op if not found. */
  unregister(id: string): void {
    this.modules.delete(id);
  }

  /** Get a manifest by id. Returns undefined if not registered. */
  getById(id: string): ModuleManifest | undefined {
    return this.modules.get(id);
  }

  /** Get all registered manifests, sorted by name. */
  getAll(): ModuleManifest[] {
    return Array.from(this.modules.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  /** Get only available (non-coming-soon) modules. */
  getAvailable(): ModuleManifest[] {
    return this.getAll().filter((m) => m.available);
  }

  /** Get registered module count. */
  get size(): number {
    return this.modules.size;
  }

  /** Reset — for testing only. */
  _reset(): void {
    this.modules.clear();
  }
}

/** Singleton instance. */
export const ModuleRegistry = new ModuleRegistryImpl();

