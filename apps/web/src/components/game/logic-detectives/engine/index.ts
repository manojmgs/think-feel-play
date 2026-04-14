/**
 * Logic Detectives — Engine Barrel (Public API)
 * All pure logic exports. Zero React, zero DOM.
 */

// ── Age gating (MODULE_BIBLE §4.2 — required exports) ────────────────────────
export { LEVEL_MIN_AGE, isLevelAllowed, getLogicLevel, getAgeBand } from './levelAgeGating';

// ── Evaluator ─────────────────────────────────────────────────────────────────
export {
  evaluateScenarioChoice,
  evaluatePuzzleChoice,
  deriveQualityRank,
} from './evaluator';

// ── Reflection Gate ───────────────────────────────────────────────────────────
export {
  REFLECTION_TRIGGER_THRESHOLD,
  shouldTriggerGate,
  advanceReflection,
  isGateComplete,
  getReflectionPrompt,
  getSkillReflectionPrompt,
  createInitialReflectionState,
} from './reflectionGate';

// ── Learning Cycle ────────────────────────────────────────────────────────────
export {
  advanceCycle,
  getLearningPhase,
  createInitialCycleState,
} from './learningCycle';

// ── Difficulty config ─────────────────────────────────────────────────────────
export {
  getDifficultyConfig,
  getMaxChoices,
  isPlanningTokensEnabled,
} from './difficulty';

// ── Token Engine (ages 14-17 only) ────────────────────────────────────────────
export {
  TOKEN_START,
  TOKEN_MAX,
  MULTIPLIER_ROUNDING,
  createTokenBudget,
  canSpend,
  spendToken,
  earnToken,
} from './tokenEngine';

// ── Concept Intro ─────────────────────────────────────────────────────────────
export { getConceptCard, getAllConceptCards } from './conceptIntro';
export type { ConceptCard } from './conceptIntro';

