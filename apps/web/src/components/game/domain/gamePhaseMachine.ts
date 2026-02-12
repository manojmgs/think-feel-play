import type { GamePhase } from './thinkFeelTypes';

/**
 * Pure state machine for GamePhase transitions.
 *
 * Bank-grade goal: a single auditable place that defines allowed transitions.
 */
export type GamePhaseEvent =
  | { type: 'ADMIN_DETECTED' }
  | { type: 'ADMIN_LOGIN_SUCCESS' }
  | { type: 'ADMIN_EXIT' }
  | { type: 'ADMIN_CANCEL' }
  | { type: 'PROFILE_DONE' }
  | { type: 'GO_PROFILE' }
  | {
      type: 'MODE_SELECTED';
      mode:
        | 'think-feel'
        | 'lego'
        | 'logic-detectives'
        | 'tower-hanoi'
        | 'santa-delivery'
        | 'yoga-kids'
        | 'clock-quest'
        | 'other';
    }
  | { type: 'START_GAME' }
  | { type: 'GO_DIFFICULTY' }
  | { type: 'DIFFICULTY_SELECTED' }
  | { type: 'SUDOKU_FINISHED' }
  | { type: 'ROUND_REVIEW_DONE' }
  | { type: 'GAME_FINISHED' }
  | { type: 'SHOW_LEADERBOARD' }
  | { type: 'SHOW_SKILLS' }
  | { type: 'GO_HOME' }
  | { type: 'BACK_TO_MODE_SELECT' };

export const initialGamePhase: GamePhase = 'profile';

export function reduceGamePhase(state: GamePhase, event: GamePhaseEvent): GamePhase {
  switch (event.type) {
    case 'ADMIN_DETECTED':
      return 'admin-login';
    case 'ADMIN_LOGIN_SUCCESS':
      return 'admin';
    case 'ADMIN_EXIT':
      return 'mode-select';
    case 'ADMIN_CANCEL':
      return 'profile';

    case 'PROFILE_DONE':
      return 'mode-select';
    case 'GO_PROFILE':
      return 'profile';

    case 'MODE_SELECTED': {
      switch (event.mode) {
        case 'think-feel':
          return 'welcome';
        case 'lego':
          return 'lego-coming-soon';
        case 'logic-detectives':
          return 'difficulty';
        case 'tower-hanoi':
          return 'hanoi';
        case 'santa-delivery':
          return 'santa-delivery';
        case 'yoga-kids':
          return 'yoga-playing';
        case 'clock-quest':
          return 'clock-playing';
        case 'other':
        default:
          return 'difficulty';
      }
    }

    case 'START_GAME':
    case 'GO_DIFFICULTY':
      return 'difficulty';

    case 'DIFFICULTY_SELECTED':
      return 'playing';

    case 'SUDOKU_FINISHED':
      return 'sudoku-results';

    case 'ROUND_REVIEW_DONE':
      return 'results';

    case 'GAME_FINISHED':
      return 'results';

    case 'SHOW_LEADERBOARD':
      return 'leaderboard';

    case 'SHOW_SKILLS':
      return 'skills';

    case 'GO_HOME':
    case 'BACK_TO_MODE_SELECT':
      return 'mode-select';

    default:
      return state;
  }
}
