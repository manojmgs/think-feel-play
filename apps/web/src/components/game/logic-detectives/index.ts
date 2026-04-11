/**
 * Logic Detectives — Public API
 *
 * Barrel export: manifest + types + engine + data helpers.
 */
export { logicDetectivesManifest } from './manifest';

// ── Types ────────────────────────────────────────────────────────────────────
export type {
  QualityRank,
  LogicLevel,
  LogicAgeBand,
  LogicPuzzleQuestion,
  LogicPuzzleChoice,
  PuzzleInteractionType,
  EvaluationResult,
  ReflectionGateState,
  LearningPhase,
  TokenBudget,
  DifficultyConfig,
} from './types/core';

// ── Engine (age gating — required by MODULE_BIBLE §4.2) ──────────────────────
export { LEVEL_MIN_AGE, isLevelAllowed, getLogicLevel, getAgeBand } from './engine';

// ── Engine (full) ─────────────────────────────────────────────────────────────
export * from './engine';

// ── Data ──────────────────────────────────────────────────────────────────────
export {
  logicPuzzlesAge3to5,
  logicPuzzlesAge5to7,
  logicScenariosAge8to10,
  logicScenariosAge11to13,
  logicScenariosAge14to17,
  allLogicPuzzles,
  allLogicScenarios,
  allLogicDetectiveQuestions,
  getLogicQuestions,
  getLogicQuestionCount,
  getLogicQuestionCountByAgeBand,
} from './data';

// ── i18n ──────────────────────────────────────────────────────────────────────
export { tUI, tField } from './i18n/i18n';

