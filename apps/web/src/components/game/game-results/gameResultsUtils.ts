import type { PlayerStats } from '../domain/thinkFeelTypes';

/**
 * Returns the winning player when scores differ, otherwise null for a tie.
 */
export function getWinner(player1Stats: PlayerStats, player2Stats: PlayerStats) {
  if (player1Stats.score > player2Stats.score) {
    return player1Stats;
  }

  if (player2Stats.score > player1Stats.score) {
    return player2Stats;
  }

  return null;
}

