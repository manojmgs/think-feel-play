/**
 * Lego Builder — Types barrel.
 *
 * Single import point: `import type { PlacedBlock, LegoGame, ... } from './types'`
 */
export type {
  // ── Re-exported from @/data/legoContent ──────────────────────────────────
  LegoCategory,
  LegoGame,
  LegoBlock,
  LegoLevel,
  BlockType,
  LegoProgress,
  GameProgress,

  // ── Module-specific ──────────────────────────────────────────────────────
  HintMode,
  PlacedBlock,
  LegoBuilderProps,
  LegoCategorySelectProps,
  LegoGameListProps,
  RevisitModalProps,
} from './core';

