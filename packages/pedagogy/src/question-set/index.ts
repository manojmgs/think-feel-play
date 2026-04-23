/**
 * Question Set Management — Public API
 *
 * Provides question set selection, session continuity, and non-repetition
 * for all game modules in the Child Thinking OS.
 *
 * Architecture:
 * - Types: QuestionSetDefinition, SetProgress, SetAssignment
 * - Selector: Pure functions for set selection, resumption, advancement
 * - Provider: SetAwareContentProvider decorator for SessionEngine integration
 *
 * @module @pequemente/pedagogy/question-set
 */

// ── Types ─────────────────────────────────────────────────────────────────────
export type {
  QuestionSetDefinition,
  SetProgress,
  SetAssignment,
  SetStatus,
} from './types';

export {
  QUESTIONS_PER_SET,
  MAX_CONCURRENT_SETS,
  generateSetId,
  parseSetId,
  createInitialSetProgress,
  createInitialSetAssignment,
} from './types';

// ── Selector (pure logic) ─────────────────────────────────────────────────────
export type { ExhaustionPolicy } from './QuestionSetSelector';

export {
  resolveAgeBand,
  filterEligibleSets,
  selectNextSet,
  selectWithProgression,
  getNextAgeBand,
  getPreviousAgeBand,
  resumeOrAssign,
  advanceSetProgress,
  getNextQuestionId,
  validateSetDefinition,
} from './QuestionSetSelector';

// ── Set Registry ──────────────────────────────────────────────────────────────
export { SetRegistry } from './SetRegistry';

// ── Content Provider Decorator ────────────────────────────────────────────────
export { SetAwareContentProvider } from './SetAwareContentProvider';

