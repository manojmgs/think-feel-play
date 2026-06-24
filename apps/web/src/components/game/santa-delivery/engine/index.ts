/**
 * Santa's Delivery — Engine barrel export.
 */

// State engine
export {
  createInitialState,
  findConnectingEdges,
  resolveEdgeForHop,
  isLevelComplete,
  projectRouteCost,
} from './santaEngine';
export type { RouteProjection } from './santaEngine';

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

// Graph algorithms (DSA layer)
export {
  buildAdjacency,
  bfs,
  dfsAllPaths,
  dijkstra,
  evaluateRoute,
  computeEffectiveTime,
  allHousesReachable,
} from './graphAlgorithms';
export type { Adjacency, AdjacencyEntry, RouteEvaluation } from './graphAlgorithms';

// Map geometry (pure SVG math)
export {
  getEdgePath,
  segmentDrawLength,
  computeDecorationPoint,
  computeViewBox,
  isEdgeInRoute,
  findEdgeBetween,
} from './mapGeometry';

// QualityRank (MODULE_BIBLE §7)
export { deriveQualityRank, shouldTriggerReflectionGate } from './qualityRank';
export type { QualityRank, QualityRankInput } from './qualityRank';

// Age gating (MODULE_BIBLE §4.2)
export { LEVEL_MIN_AGE, isLevelAllowed } from './levelAgeGating';

// Personal-best tracking (Commandment #6 — compare to past self)
export {
  getPersonalBest,
  recordPersonalBest,
  recordRecentRank,
  readRecentRanks,
} from './personalBest';
export type { PersonalBestComparison } from './personalBest';

// LocalizedString resolvers (MODULE_BIBLE §13.2)
export { getLevelName, getLevelHint } from './i18n';
export type { LocalizedSantaLevel } from './i18n';

// Story Mission narration (SANTA_DELIVERY_GAPS.md §S-01..S-04)
export {
  getStoryBeat,
  ALL_STORY_BEATS,
  REQUIRED_PHASES,
  REQUIRED_BANDS,
} from './storyBeats';
export type { StoryPhase, StoryBeat } from './storyBeats';

// Mission Intro cutscene script (rich scripted opening)
export { getCutsceneScript } from './cutsceneScript';
export type { CutsceneScript } from './cutsceneScript';

