/**
 * Tower of Hanoi — Module-owned types.
 *
 * Re-exports shared types from @pequemente/shared and adds module-specific types.
 */

// ── Re-export shared types (interface stays in packages/shared) ─────────────
export type { HanoiState, HanoiTheme, PenguinEmotion, PenguinSize, ThemeColors } from '@pequemente/shared/types/hanoi';
export { THEME_COLORS } from '@pequemente/shared/types/hanoi';

// ── Module-specific types ───────────────────────────────────────────────────

export type HanoiTier = 'baby' | 'little' | 'clever' | 'master';

export interface HanoiStartOptions {
  tier: HanoiTier;
  disks: number;
  hintsEnabled: boolean;
  timerEnabled: boolean;
  pieceStyle: string;
}

export interface HanoiGameResult {
  tier: HanoiTier;
  disks: number;
  moves: number;
  optimal: number;
  timeMs: number;
  planningTimeMs: number;
  isNewPersonalBest: boolean;
  previousBest: number | null;
}

export interface HanoiPersonalBest {
  bestMoves: number;
  achievedAt: string;
  planningTimeMs: number;
  tier: string;
}

export interface HanoiPersonalBests {
  [diskCount: number]: HanoiPersonalBest;
}

export type HanoiHintReason = 'idle' | 'invalid-streak' | 'moves-high';

export interface HanoiHintGateState {
  lastShownAtMs?: number;
  shownCountThisAttempt?: number;
}

export interface HanoiHintGateContext {
  profileId: string;
  disks: number;
  nowMs: number;
  moveCount: number;
  optimalMoves: number;
  msSinceLastValidMove: number;
  invalidMoveStreak: number;
}

