/**
 * Santa's Delivery — Types barrel export.
 */
export type {
  SantaAgeGroup,
  SantaTier,
  NodeType,
  MapNode,
  PathType,
  MapEdge,
  VehicleType,
  Vehicle,
  SantaLevel,
  SantaEmotion,
  SantaPhase,
  SantaGameState,
  SantaGameResult,
  SantaStartOptions,
  SantaAnalyticsEvent,
  SantaThemeColors,
} from './core';

// Re-export SANTA_THEME constant so components can import it from './types'
export { SANTA_THEME } from '../engine/constants';

