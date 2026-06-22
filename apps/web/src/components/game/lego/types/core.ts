/**
 * Lego Builder — Module-owned types.
 *
 * Re-exports shared types from @/data/legoContent and adds module-specific types.
 */

// ── Re-export content types ─────────────────────────────────────────────────
export type {
  LegoCategory,
  LegoGame,
  LegoBlock,
  LegoLevel,
  BlockType,
  LegoProgress,
  GameProgress,
} from '@/data/legoContent';

// ── Module-specific types ───────────────────────────────────────────────────

export type { HintMode } from '../HintButton';

/** A block that has been placed on the grid. */
export interface PlacedBlock {
  block: import('@/data/legoContent').LegoBlock;
  x: number;
  y: number;
}

/** Props for the main LegoBuilder component. */
export interface LegoBuilderProps {
  game: import('@/data/legoContent').LegoGame;
  initialLevel?: number;
  viewOnly?: boolean;
  onComplete: () => void;
  onQuit: () => void;
}

/** Props for the category selection screen. */
export interface LegoCategorySelectProps {
  onSelectCategory: (category: import('@/data/legoContent').LegoCategory) => void;
  onBack: () => void;
}

/** Props for the game list screen. */
export interface LegoGameListProps {
  category: import('@/data/legoContent').LegoCategory;
  onSelectGame: (
    game: import('@/data/legoContent').LegoGame,
    options?: { level?: number; viewOnly?: boolean },
  ) => void;
  onBack: () => void;
}

/** Props for the revisit modal. */
export interface RevisitModalProps {
  isOpen: boolean;
  levelNumber: number;
  onClose: () => void;
  onView: () => void;
  onEdit: () => void;
  allowEdit?: boolean;
}

