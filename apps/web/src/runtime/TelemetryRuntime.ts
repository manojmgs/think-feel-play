/**
 * TelemetryRuntime — Standardized telemetry for all modules.
 *
 * Modules don't wire telemetry themselves — they emit typed events
 * through the Module SDK, and the TelemetryRuntime handles:
 *   - Event validation (allowlisted per module manifest)
 *   - Batching and flushing
 *   - Offline queuing
 *   - Privacy filtering (no PII in events)
 *   - Parent/teacher dashboard bridging
 *
 * Built on top of the existing IEventBusPort + AnalyticsSubscriber.
 *
 * @module @pequemente/runtime/TelemetryRuntime
 */

import type { TelemetryEvent } from './types';

// ─── STANDARD EVENT CATALOG ───────────────────────────────────────────────────

/**
 * Standard platform events that every module can emit.
 * Module-specific events are declared in ModuleRuntimeConfig.telemetryEvents.
 */
export const PLATFORM_EVENTS = {
  // Session lifecycle
  SESSION_STARTED: 'platform:session_started',
  SESSION_ENDED: 'platform:session_ended',
  SESSION_PAUSED: 'platform:session_paused',
  SESSION_RESUMED: 'platform:session_resumed',

  // Regulation
  REGULATION_STARTED: 'platform:regulation_started',
  REGULATION_COMPLETED: 'platform:regulation_completed',

  // Question flow
  QUESTION_PRESENTED: 'platform:question_presented',
  ANSWER_SUBMITTED: 'platform:answer_submitted',
  HINT_REQUESTED: 'platform:hint_requested',

  // Reflection
  REFLECTION_TRIGGERED: 'platform:reflection_triggered',
  REFLECTION_COMPLETED: 'platform:reflection_completed',
  REFLECTION_SKIPPED: 'platform:reflection_skipped',

  // Mastery
  MASTERY_LEVEL_CHANGED: 'platform:mastery_level_changed',
  BLOOM_LEVEL_ADVANCED: 'platform:bloom_level_advanced',

  // Engagement
  RAGE_TAP_DETECTED: 'platform:rage_tap_detected',
  INACTIVITY_DETECTED: 'platform:inactivity_detected',
  HELP_REQUESTED: 'platform:help_requested',

  // Offline
  WENT_OFFLINE: 'platform:went_offline',
  CAME_ONLINE: 'platform:came_online',
  SYNC_COMPLETED: 'platform:sync_completed',
  SYNC_FAILED: 'platform:sync_failed',
} as const;

export type PlatformEventName = typeof PLATFORM_EVENTS[keyof typeof PLATFORM_EVENTS];

// ─── EVENT CREATION ───────────────────────────────────────────────────────────

/**
 * Create a typed telemetry event. Pure factory function.
 * All events are immutable and timestamped.
 */
export function createTelemetryEvent(
  eventName: string,
  moduleId: string,
  sessionId: string,
  profileId: string,
  payload: Record<string, unknown> = {},
): TelemetryEvent {
  return {
    eventName,
    moduleId,
    sessionId,
    profileId,
    timestamp: Date.now(),
    payload: stripPII(payload),
  };
}

// ─── PII PROTECTION ──────────────────────────────────────────────────────────

/** Keys that must NEVER appear in telemetry payloads. */
const PII_KEYS = new Set([
  'email', 'phone', 'password', 'name', 'address',
  'firstName', 'lastName', 'fullName', 'displayName',
  'ip', 'ipAddress', 'location', 'geoLocation',
  'token', 'accessToken', 'refreshToken', 'apiKey',
  'pin', 'parentPin', 'secret',
]);

/**
 * Strip any PII keys from a payload object.
 * Defense-in-depth: even if a module accidentally includes PII,
 * the telemetry layer strips it before persistence.
 */
export function stripPII(
  payload: Record<string, unknown>,
): Readonly<Record<string, unknown>> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (!PII_KEYS.has(key)) {
      cleaned[key] = value;
    }
  }
  return Object.freeze(cleaned);
}

// ─── EVENT VALIDATION ─────────────────────────────────────────────────────────

/**
 * Validate that a module is allowed to emit a specific event.
 * Platform events are always allowed; module-specific events must be allowlisted.
 */
export function isEventAllowed(
  eventName: string,
  allowedModuleEvents: readonly string[],
): boolean {
  // Platform events are always allowed
  const platformEventValues = Object.values(PLATFORM_EVENTS) as string[];
  if (platformEventValues.includes(eventName)) return true;

  // Module-specific events must be in the allowlist
  return allowedModuleEvents.includes(eventName);
}

// ─── BATCHING ─────────────────────────────────────────────────────────────────

/** Batch configuration for telemetry flushing. */
export interface TelemetryBatchConfig {
  /** Maximum events in a batch before auto-flush. */
  readonly maxBatchSize: number;
  /** Maximum time (ms) before auto-flush. */
  readonly flushIntervalMs: number;
}

export const DEFAULT_BATCH_CONFIG: TelemetryBatchConfig = {
  maxBatchSize: 20,
  flushIntervalMs: 30000, // 30 seconds
};
