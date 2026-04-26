/**
 * ThinkFeelGame — Named Constants
 *
 * DRY + No Magic Numbers: all literal values extracted from ThinkFeelGame.tsx.
 * Changing a threshold here changes it everywhere.
 */
import type { GamePhaseShell } from '../ThinkFeelGameShell';
import type { GameModeId } from '@/data/contentTemplates';

// ── Phase classifications ─────────────────────────────────────────────────────

/** Phases where the child is actively playing (playtime tracking, free-tier timeout). */
export const ACTIVE_PLAYING_PHASES: ReadonlySet<string> = new Set<GamePhaseShell>([
  'playing', 'consequence-playing', 'scenario-playing',
  'sudoku-playing', 'hanoi', 'clock-playing', 'yoga-playing',
  'review', 'results', 'language-games',
  'logic-detective-playing', // Logic Detectives manages its own session loop
  'creative-lab-playing',    // Creative Lab manages its own session loop
  'focus-arena-playing',     // Focus Arena manages its own session loop
]);

/** Phases where a quit button should be visible. */
export const QUIT_BUTTON_PHASES: ReadonlySet<string> = new Set<GamePhaseShell>([
  'playing', 'consequence-playing', 'scenario-playing',
  'sudoku-playing', 'yoga-playing', 'clock-playing', 'hanoi',
  // NOTE: 'logic-detective-playing' is intentionally excluded — the module renders its own quit
]);

// ── Direct routing map ────────────────────────────────────────────────────────

/**
 * Game modes that bypass the welcome→difficulty→start flow.
 * Strategy pattern: data map replaces conditional chain. OCP-compliant.
 */
export const DIRECT_ROUTE_MAP: Partial<Record<GameModeId, GamePhaseShell>> = {
  'tower-hanoi': 'hanoi',
  'yoga-kids': 'yoga-playing',
  'clock-quest': 'clock-playing',
  'santa-delivery': 'santa-delivery',
  'language-games': 'language-games',
  'logic-detectives': 'logic-detective-playing',
  'creative-lab': 'creative-lab-playing',
  'focus-arena': 'focus-arena-playing',
  lego: 'lego-coming-soon',
};

// ── Scoring constants ─────────────────────────────────────────────────────────

/** Divisor for time-bonus calculation: ceil(timeLeft / TIME_BONUS_DIVISOR) * SCORE_MULTIPLIER. */
export const TIME_BONUS_DIVISOR = 5;

/** Points per time-bonus unit. */
export const SCORE_MULTIPLIER = 10;

/** Minimum score awarded for a correct answer. */
export const MIN_CORRECT_SCORE = 10;

/** Approximate Sudoku game duration for session recording (seconds). */
export const SUDOKU_APPROX_DURATION_SEC = 300;

// ── Premium roles ─────────────────────────────────────────────────────────────

/** Subscription statuses and roles that bypass the free-tier session timeout. */
export const PREMIUM_ROLES: ReadonlySet<string> = new Set([
  'teacherAdmin', 'collegeAdmin', 'premiumPlayer',
]);

export const PREMIUM_SUB_STATUS = 'active';

