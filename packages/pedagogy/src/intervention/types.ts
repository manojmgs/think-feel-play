/**
 * Intervention Engine — Domain Types
 *
 * Maps situations to pedagogical interventions:
 *
 *   Situation               → Intervention
 *   repeated mistakes       → simplify + scaffold
 *   fast wrong answers      → slow-down prompt
 *   frustration signals     → switch context
 *   boredom / comfort zone  → increase challenge
 *   rage tapping            → encouragement + pause
 *
 * Example: "Let's think slowly together 🤔"
 *
 * Pure data — no behavior, no I/O.
 */

import type { AdaptiveZone } from '../adaptive-zones/types';

// ── Intervention Actions ─────────────────────────────────────────────────────

/** What the system does in response to a trigger */
export type InterventionAction =
  | 'simplify'          // reduce difficulty
  | 'scaffold'          // add hints/guidance layer
  | 'switch-context'    // change sub-skill or question type
  | 'encourage'         // positive identity message
  | 'slow-down'         // pacing prompt
  | 'increase-challenge'// raise difficulty
  | 'pause'             // suggest a break
  | 'shorten-session'   // reduce remaining questions
  | 'change-modality';  // switch question format

// ── Intervention Triggers ────────────────────────────────────────────────────

/** What caused the intervention */
export type InterventionTriggerType =
  | 'zone-frustration'
  | 'zone-comfort'
  | 'engagement-rage-tap'
  | 'engagement-drop-accuracy'
  | 'engagement-idle'
  | 'engagement-exit-attempt'
  | 'pattern-rushing'
  | 'pattern-guessing'
  | 'pattern-repeated-mistakes'
  | 'confidence-low'
  | 'confidence-overconfident';

export interface InterventionTrigger {
  readonly type: InterventionTriggerType;
  /** Evidence strength (0–1) */
  readonly confidence: number;
  /** Epoch ms when detected */
  readonly detectedAt: number;
  /** Optional context details */
  readonly context?: Record<string, unknown>;
}

// ── Intervention Strategy ────────────────────────────────────────────────────

/** A complete intervention decision */
export interface InterventionStrategy {
  /** What the system should do */
  readonly action: InterventionAction;
  /** What triggered it */
  readonly trigger: InterventionTrigger;
  /** Priority (lower = more urgent, 1–10) */
  readonly priority: number;
  /** Child-facing message (localize via tField) */
  readonly message: string;
  /** Parent-facing explanation */
  readonly parentExplanation: string;
  /** Whether this intervention should interrupt the current flow */
  readonly interrupting: boolean;
  /** Max times this intervention type can fire per session */
  readonly maxPerSession: number;
}

// ── Intervention History ─────────────────────────────────────────────────────

/** Track interventions fired in this session */
export interface InterventionRecord {
  readonly strategy: InterventionStrategy;
  readonly firedAt: number;
  /** Whether the child's behavior improved after intervention */
  readonly effective: boolean | null;  // null = not yet evaluated
}

// ── Default Mappings ─────────────────────────────────────────────────────────

/** Default zone → action mapping */
export const ZONE_INTERVENTION_MAP: Readonly<Record<AdaptiveZone, InterventionAction>> = {
  comfort: 'increase-challenge',
  learning: 'encourage',
  struggle: 'scaffold',
  frustration: 'simplify',
};

/** Default trigger → action mapping */
export const TRIGGER_ACTION_MAP: Readonly<Record<InterventionTriggerType, InterventionAction>> = {
  'zone-frustration': 'simplify',
  'zone-comfort': 'increase-challenge',
  'engagement-rage-tap': 'pause',
  'engagement-drop-accuracy': 'scaffold',
  'engagement-idle': 'encourage',
  'engagement-exit-attempt': 'shorten-session',
  'pattern-rushing': 'slow-down',
  'pattern-guessing': 'slow-down',
  'pattern-repeated-mistakes': 'scaffold',
  'confidence-low': 'encourage',
  'confidence-overconfident': 'increase-challenge',
};

