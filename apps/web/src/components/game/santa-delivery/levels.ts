/**
 * Santa's Delivery — Levels barrel (compatibility shim).
 *
 * Components import from './levels' at the module root.
 * All level data lives in engine/levels.ts.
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

