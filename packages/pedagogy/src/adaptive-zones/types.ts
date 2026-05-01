/**
 * Adaptive Zones — Domain Types
 *
 * Replaces static if/else thresholds with a dynamic 4-zone model:
 *
 *   Zone 1: Comfort    → too easy, increase challenge
 *   Zone 2: Learning   → ideal sweet spot (ZPD)
 *   Zone 3: Struggle   → productive difficulty, scaffold
 *   Zone 4: Frustration → harmful, simplify immediately
 *
 * Zone boundaries are dynamic — shift based on last 5–10 interactions,
 * not fixed rules. Incorporates confidence scoring, not just accuracy.
 *
 * Pure data — no behavior, no I/O.
 */

// ── Zone Classification ──────────────────────────────────────────────────────

/** The four adaptive zones */
export type AdaptiveZone = 'comfort' | 'learning' | 'struggle' | 'frustration';

/** Action the engine should take based on zone */
export type ZoneAction = 'increase-challenge' | 'stay' | 'scaffold' | 'simplify';

/** Map zone → default action */
export const ZONE_ACTION_MAP: Readonly<Record<AdaptiveZone, ZoneAction>> = {
  comfort: 'increase-challenge',
  learning: 'stay',
  struggle: 'scaffold',
  frustration: 'simplify',
};

// ── Zone State ───────────────────────────────────────────────────────────────

/** Record of a zone transition */
export interface ZoneTransition {
  readonly fromZone: AdaptiveZone;
  readonly toZone: AdaptiveZone;
  readonly triggeredAt: number;
  readonly reason: string;
}

/** Current zone state with history */
export interface ZoneState {
  /** Current zone the child is in */
  readonly currentZone: AdaptiveZone;
  /** How long the child has been in this zone (ms) */
  readonly timeInCurrentZoneMs: number;
  /** Recent transitions (last N) */
  readonly recentTransitions: readonly ZoneTransition[];
  /** Is the child stable in a zone, or oscillating? */
  readonly stable: boolean;
  /** Last computed timestamp */
  readonly computedAt: number;
}

// ── Zone Thresholds (dynamic per age/context) ────────────────────────────────

/** Boundary values between zones. These shift based on recent performance. */
export interface ZoneThresholds {
  /** Accuracy + confidence above this → comfort zone */
  readonly comfortFloor: number;
  /** Accuracy + confidence above this → learning zone */
  readonly learningFloor: number;
  /** Accuracy + confidence above this → struggle zone (below = frustration) */
  readonly struggleFloor: number;
}

/** Default thresholds (adjusted dynamically by AdaptiveZoneEngine) */
export const DEFAULT_ZONE_THRESHOLDS: ZoneThresholds = {
  comfortFloor: 0.85,
  learningFloor: 0.60,
  struggleFloor: 0.35,
};

// ── Zone Assessment Output ───────────────────────────────────────────────────

/** Complete zone assessment result */
export interface ZoneAssessment {
  /** Determined zone */
  readonly zone: AdaptiveZone;
  /** Recommended action */
  readonly action: ZoneAction;
  /** Combined score that led to this zone (0–1) */
  readonly compositeScore: number;
  /** Thresholds used for this assessment */
  readonly thresholds: ZoneThresholds;
  /** Human-readable explanation */
  readonly explanation: string;
  /** Whether a zone transition occurred */
  readonly transitioned: boolean;
}

