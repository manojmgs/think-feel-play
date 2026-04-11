/**
 * Santa's Delivery — Engine barrel export.
 */

// State engine
export {
  createInitialState,
  findConnectingEdges,
  resolveEdgeForHop,
  isLevelComplete,
} from './santaEngine';

// Efficiency calculator
export {
  formatTime,
  formatPlanningTime,
  getEfficiencyMessage,
  getPlanningInsight,
  getEfficiencyHint,
  calculateOverallEfficiency,
} from './efficiencyCalculator';
export type { EfficiencyInfo, EfficiencyInput } from './efficiencyCalculator';

// Constants
export { VEHICLES, SANTA_THEME, PATH_INFO } from './constants';

// Levels (data)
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
} from './levels';

// Sound system
export {
  getSantaSoundSystem,
  initializeSantaSounds,
} from './santaSounds';
export type { SantaSoundConfig, SantaSoundEffect } from './santaSounds';

