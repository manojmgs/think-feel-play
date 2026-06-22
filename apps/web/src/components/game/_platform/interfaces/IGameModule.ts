import type { ModuleManifest } from '../registry/ModuleManifest';

/**
 * Contract: Game Module
 *
 * Template Method — defines the lifecycle every module must fulfil.
 * Modules implement this interface and register with the ModuleRegistry.
 *
 * The platform's GameShell uses this to:
 * 1. Discover available modules (via manifest)
 * 2. Lazy-load the module's root component
 * 3. Access engine interfaces for cross-cutting concerns (analytics, dashboards)
 *
 * Not all engines are required — only manifest + component are mandatory.
 */
export interface IGameModule {
  /** Module registration metadata. */
  readonly manifest: ModuleManifest;
}

