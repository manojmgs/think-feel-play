/**
 * Santa's Delivery — Shim re-export.
 *
 * ⚠️ DEPRECATED — import from `./types/core` or `./engine/constants` instead.
 * This file exists only as a migration shim (Phase 2). Will be deleted in Phase 9.
 */

// Re-export all types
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
} from './types/core';

// Re-export runtime constants
export { VEHICLES, SANTA_THEME, PATH_INFO } from './engine/constants';
