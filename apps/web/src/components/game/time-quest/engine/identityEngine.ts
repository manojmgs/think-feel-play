/**
 * IDENTITY ENGINE — TIME QUEST
 *
 * Manages the "Time Architect" progression system.
 * Identity is earned through mastery, NOT through points or badges.
 *
 * Per Erikson (PEDAGOGY_REFERENCE §2.2):
 * - Ages 5-10: "Am I good at things?" → identity as competence
 * - Ages 11-17: "Who am I?" → identity as self-concept
 *
 * NEVER show rank as "score" or "level". Always as identity descriptor.
 * "You ARE a Rhythm Keeper" — not "You EARNED rank 2."
 */
import type { IdentityRank, TimeQuestPersistedState, WorldId } from '../types/core';
import { IDENTITY_RANKS } from '../worlds/worldDefinitions';

// ─── RANK UTILITIES ───────────────────────────────────────────────────────────

/** Get the rank info for a given rank ID. */
export function getRankInfo(rank: IdentityRank) {
  return IDENTITY_RANKS[rank];
}

/** Get the rank earned for completing a world. */
export function getRankForWorld(worldId: WorldId): IdentityRank {
  const rankMap: Record<WorldId, IdentityRank> = {
    'rhythm-garden': 'rhythm-keeper',
    'clock-town': 'clock-keeper',
    'inventors-workshop': 'time-inventor',
    'time-nations': 'time-ambassador',
    'chrono-systems-lab': 'time-architect',
  };
  return rankMap[worldId];
}

/**
 * Derives the highest rank earned from current state.
 * The rank is determined by the furthest complete world, not stored explicitly.
 * (This prevents inconsistency if state is partially restored.)
 */
export function deriveIdentityRank(state: TimeQuestPersistedState): IdentityRank {
  const worldOrder: WorldId[] = [
    'rhythm-garden',
    'clock-town',
    'inventors-workshop',
    'time-nations',
    'chrono-systems-lab',
  ];

  let highestRank: IdentityRank = 'time-apprentice';
  for (const worldId of worldOrder) {
    if (state.worlds[worldId]?.status === 'complete') {
      highestRank = getRankForWorld(worldId);
    }
  }
  return highestRank;
}

/**
 * Identity greeting — "You are a Rhythm Keeper!"
 * Returns a short identity statement per age band.
 * Uses identity framing, not achievement framing.
 */
export function getIdentityStatement(rank: IdentityRank, playerAge: number): { en: string; hi: string; es: string } {
  const info = IDENTITY_RANKS[rank];

  // For youngest players: use simpler, more celebratory framing
  if (playerAge < 8) {
    return {
      en: `You are a ${info.title.en}! ${info.emoji}`,
      hi: `तुम ${info.title.hi} हो! ${info.emoji}`,
      es: `¡Eres ${info.title.es}! ${info.emoji}`,
    };
  }

  // For older players: more identity-grounded framing
  return {
    en: `${info.description.en} You are ${info.title.en}. ${info.emoji}`,
    hi: `${info.description.hi} तुम ${info.title.hi} हो। ${info.emoji}`,
    es: `${info.description.en} Eres ${info.title.es}. ${info.emoji}`,
  };
}

/**
 * What rank will the player earn next?
 * Returns null if already at maximum rank.
 */
export function getNextRank(currentRank: IdentityRank): IdentityRank | null {
  const order: IdentityRank[] = [
    'time-apprentice',
    'rhythm-keeper',
    'clock-keeper',
    'time-inventor',
    'time-ambassador',
    'time-architect',
  ];
  const idx = order.indexOf(currentRank);
  return idx < order.length - 1 ? order[idx + 1] : null;
}

