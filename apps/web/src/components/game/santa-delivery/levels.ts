/**
 * Santa's Delivery — Levels shim re-export.
 *
 * ⚠️ DEPRECATED — import from `./engine/levels` instead.
 * This file exists only as a migration shim (Phase 2). Will be deleted in Phase 9.
 */
export {
  EXPLORER_LEVELS,
  PLANNER_LEVELS,
  STRATEGIST_LEVELS,
  OPTIMIZER_LEVELS,
  CHALLENGER_LEVELS,
  MASTER_LEVELS,
  ALL_LEVELS,
  getLevelsByAgeGroup,
  getLevelsByTier,
  getLevelById,
  getNextLevel,
} from './engine/levels';
