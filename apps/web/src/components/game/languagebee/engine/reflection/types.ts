// @languagebee-mode
/**
 * LanguageBee — Reflection (metacognition) types.
 *
 * Module-owned reflection. Deliberately self-contained and free of app-wide
 * dependencies (no SkillPillarId, AnalyticsService, RealWorldBridge, tiers) so
 * LanguageBee can be detached into a standalone app and carry its reflection
 * with it. If we later promote a shared `reflection-core`, this is the seam.
 *
 * Four concerns, only TWO of which are module-owned (vary per module):
 *   1. Trigger policy   (triggerPolicy.ts) — WHEN to reflect            [module-owned]
 *   2. Prompt content   (content.ts)       — WHAT words                 [module-owned]
 *   3. Age→modality     (reflectionMode.ts)— HOW a 3yo vs 14yo reflects [OS invariant]
 *   4. Result contract  (this file)        — shame-free, never blocks   [OS invariant]
 *
 * Pedagogy (instructions §16): reflection is a first-class session step, never
 * optional decoration. It is informational — it CELEBRATES the act of
 * reflecting and NEVER judges the child.
 */
import type { AgeBand, TargetLanguage, CEFRLevel } from '@pequemente/shared/types/languagebee';

/**
 * Developmental reflection modality, resolved purely from age band.
 * This mapping is an OS-wide invariant — it must not drift per module.
 *
 *  - 'confidence' (3-5): proto-metacognition. "How did that feel?" tap a face.
 *                        NO "why" questions, NO text. Pre-operational.
 *  - 'know-guess' (5-7): binary metacognition. "Did you know or guess?"
 *  - 'strategy'   (8-10): strategy awareness. Pick how you figured it out.
 *  - 'text'       (11-17): written reflection, increasing depth by age.
 */
export type ReflectionMode = 'confidence' | 'know-guess' | 'strategy' | 'text';

/** A single selectable reflection option (confidence / know-guess / strategy). */
export interface ReflectionOption {
  readonly id: string;
  readonly emoji: string;
  /** Resolved label text for the active support language. */
  readonly label: string;
}

/**
 * Dashboard-countable result of one reflection moment.
 * `engaged` powers the parent dashboard "reflection moments" count.
 * Reflection NEVER blocks session persistence — a skip is a valid result.
 */
export interface ReflectionResult {
  readonly mode: ReflectionMode;
  readonly ageBand: AgeBand;
  /** Option id chosen (confidence/know-guess/strategy). Undefined for skip/text. */
  readonly responseId?: string;
  /** Free-text response (text mode only). */
  readonly responseText?: string;
  /** True when the child gave a real response (not a skip). */
  readonly engaged: boolean;
  /** True when the child skipped the reflection. */
  readonly skipped: boolean;
  /** Time spent in the reflection step, in ms. */
  readonly reflectionTimeMs: number;
  readonly createdAtIso: string;
  /** Links the reflection back to its session for dashboard joins. */
  readonly sessionId?: string;
  readonly language?: TargetLanguage;
  readonly cefrLevel?: CEFRLevel;
}

/** Inputs to the (module-owned) trigger policy. */
export interface ReflectionTriggerInput {
  readonly ageBand: AgeBand;
  /**
   * Total completed sessions for this profile INCLUDING the one that just
   * finished (1-based). Used to space out reflection for older children.
   */
  readonly completedSessionCount: number;
}
