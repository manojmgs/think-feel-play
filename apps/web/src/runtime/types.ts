/**
 * Platform Runtime — Core Type Definitions
 *
 * These types define the contracts between the runtime orchestrator,
 * modules, and platform services. Every module communicates with the
 * platform exclusively through these typed interfaces.
 *
 * @module @pequemente/runtime/types
 */

import type { AgeGroup } from '@/components/game/_platform/types/ageBands';
import type { SkillPillar } from '@/components/game/_platform/types/skillPillar';
import type { BloomLevel } from '@pequemente/shared/types/bloom';

// ─── MODULE LIFECYCLE ─────────────────────────────────────────────────────────

/** The current phase of a module's lifecycle within a session. */
export type ModulePhase =
  | 'idle'
  | 'regulation'
  | 'playing'
  | 'paused'
  | 'reflection'
  | 'results'
  | 'completed';

/** Regulation state output — passed to adaptive engine. */
export interface RegulationState {
  /** Score 1-5: 1 = highly regulated, 5 = needs support. */
  readonly score: 1 | 2 | 3 | 4 | 5;
  /** Which technique was used. */
  readonly technique: RegulationTechnique;
  /** Duration in ms the child spent on regulation. */
  readonly durationMs: number;
  /** Timestamp of completion. */
  readonly completedAt: number;
}

export type RegulationTechnique =
  | 'belly-breathing'
  | 'counting-breath'
  | 'box-breathing'
  | 'body-check-in'
  | 'grounding';

// ─── SESSION CONTEXT ──────────────────────────────────────────────────────────

/** Immutable context passed to every runtime layer for the duration of a session. */
export interface SessionContext {
  readonly sessionId: string;
  readonly moduleId: string;
  readonly profileId: string;
  readonly playerName: string;
  readonly playerAge: number;
  readonly ageGroup: AgeGroup;
  readonly language: string;
  readonly isPremium: boolean;
  readonly isDemo: boolean;
  readonly difficulty: DifficultyLevel;
  readonly maxQuestions: number;
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

// ─── REFLECTION ───────────────────────────────────────────────────────────────

/** When a reflection should trigger. */
export interface ReflectionTrigger {
  /** Trigger after N consecutive low-quality answers. */
  readonly afterConsecutiveLow?: number;
  /** Trigger at specific question indices (e.g., midpoint). */
  readonly atQuestionIndices?: readonly number[];
  /** Trigger at end of session (always). */
  readonly atSessionEnd?: boolean;
  /** Trigger after specific events. */
  readonly afterEvents?: readonly string[];
}

/** Reflection prompt delivered to the child. */
export interface ReflectionPrompt {
  readonly id: string;
  readonly type: 'self-awareness' | 'mistake-reframe' | 'transfer' | 'metacognition' | 'celebration';
  readonly prompt: string;
  readonly ageGroup: AgeGroup;
  /** Optional follow-up question. */
  readonly followUp?: string;
}

/** Result of a reflection interaction. */
export interface ReflectionOutcome {
  readonly promptId: string;
  readonly type: ReflectionPrompt['type'];
  readonly childResponse?: string;
  readonly durationMs: number;
  readonly skipped: boolean;
}

// ─── TELEMETRY ────────────────────────────────────────────────────────────────

/** Standard telemetry event shape. All module events conform to this. */
export interface TelemetryEvent {
  readonly eventName: string;
  readonly moduleId: string;
  readonly sessionId: string;
  readonly profileId: string;
  readonly timestamp: number;
  readonly payload: Readonly<Record<string, unknown>>;
}

// ─── OFFLINE ──────────────────────────────────────────────────────────────────

/** Network state reported by the connectivity layer. */
export type NetworkState = 'online' | 'offline' | 'degraded';

/** A queued action waiting to sync when online. */
export interface PendingAction {
  readonly id: string;
  readonly type: string;
  readonly payload: Readonly<Record<string, unknown>>;
  readonly createdAt: number;
  readonly retryCount: number;
  readonly maxRetries: number;
}

// ─── MOBILE GOVERNANCE ────────────────────────────────────────────────────────

/** Device capability profile detected at runtime. */
export interface DeviceProfile {
  readonly tier: 'low' | 'mid' | 'high';
  readonly screenWidth: number;
  readonly screenHeight: number;
  readonly orientation: 'portrait' | 'landscape';
  readonly touchCapable: boolean;
  readonly reducedMotion: boolean;
  readonly memoryMB: number | null;
  readonly connectionType: 'slow-2g' | '2g' | '3g' | '4g' | 'wifi' | 'unknown';
}

/** Animation budget per device tier. */
export interface AnimationBudget {
  readonly maxConcurrentAnimations: number;
  readonly maxDurationMs: number;
  readonly allowParticles: boolean;
  readonly allowBlur: boolean;
  readonly fps: 30 | 60;
}

// ─── CONTENT SCHEMA ───────────────────────────────────────────────────────────

/** Module content manifest — what content a module declares it needs. */
export interface ModuleContentSchema {
  readonly moduleId: string;
  /** Sub-skills this module trains. */
  readonly subSkills: readonly string[];
  /** Bloom levels this module can serve. */
  readonly bloomLevels: readonly BloomLevel[];
  /** Question types this module supports. */
  readonly questionTypes: readonly string[];
  /** Age bands this module covers. */
  readonly ageBands: readonly AgeGroup[];
  /** Minimum questions needed per (subSkill × bloom × ageBand) to ship. */
  readonly minQuestionsPerCell: number;
}

// ─── MODULE MANIFEST V2 (Extended) ───────────────────────────────────────────

/**
 * Extended module manifest — adds runtime configuration to the base manifest.
 * Base manifest (ModuleManifest) handles registration + lazy loading.
 * This extension adds runtime behavior contracts.
 */
export interface ModuleRuntimeConfig {
  /** Module identifier — must match ModuleManifest.id. */
  readonly moduleId: string;

  /** Reflection configuration for this module. */
  readonly reflection: ReflectionTrigger;

  /** Telemetry events this module emits (allowlist for validation). */
  readonly telemetryEvents: readonly string[];

  /** Offline capabilities. */
  readonly offline: {
    /** Can this module function fully offline? */
    readonly fullOffline: boolean;
    /** Which data must be cached for offline play? */
    readonly requiredCache: readonly string[];
    /** Maximum offline session queue depth. */
    readonly maxQueuedSessions: number;
  };

  /** Mobile profile. */
  readonly mobile: {
    /** Minimum screen width (px) for this module. */
    readonly minScreenWidth: number;
    /** Does this module require landscape? */
    readonly requiresLandscape: boolean;
    /** Touch target minimum size (px). */
    readonly minTouchTarget: number;
    /** Animation budget tier override (null = use device default). */
    readonly animationTier: 'minimal' | 'standard' | 'rich' | null;
  };

  /** Accessibility requirements. */
  readonly accessibility: {
    readonly ttsRequired: boolean;
    readonly screenReaderSupport: boolean;
    readonly highContrastMode: boolean;
    readonly reducedMotionSafe: boolean;
  };

  /** Content schema — what this module needs to function. */
  readonly contentSchema: ModuleContentSchema;
}
