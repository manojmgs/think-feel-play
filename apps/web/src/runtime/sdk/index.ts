/**
 * Module SDK — The hook library that every module consumes.
 *
 * Instead of each module wiring regulation, reflection, telemetry,
 * offline, session lifecycle, and age adaptation independently,
 * they import these hooks from the SDK.
 *
 * Goals:
 *   - New modules require ZERO platform wiring
 *   - All cross-cutting concerns are handled automatically
 *   - Modules focus on GAMEPLAY ONLY
 *   - Consistent behavior across all modules
 *
 * @module @pequemente/runtime/sdk
 */

export { useModuleSession } from './useModuleSession';
export { useModuleTelemetry } from './useModuleTelemetry';
export { useModuleReflection } from './useModuleReflection';
export { useModuleOffline } from './useModuleOffline';
export { useModuleAge } from './useModuleAge';
export { useModuleMobile } from './useModuleMobile';
export { useModuleTTS } from './useModuleTTS';
export { useModuleAccessibility } from './useModuleAccessibility';
