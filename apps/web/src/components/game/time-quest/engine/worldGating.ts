/**
 * WORLD GATING ENGINE — TIME QUEST
 *
 * Per PEDAGOGY_REFERENCE §2.1 and MODULE_BIBLE §4:
 * Each world is age-gated AND narrative-gated (previous world completed).
 *
 * CRITICAL: These are ADVISORY gates, not hard locks for age.
 * A 14-year-old entering for the first time should start at World 1
 * (narrative arc), but can skip to their age-appropriate world.
 */
import type { WorldId, WorldMastery, WorldStatus, TimeQuestPersistedState, WorldDefinition } from '../types/core';
import { WORLD_DEFINITIONS, getAllWorlds } from '../worlds/worldDefinitions';

// ─── AGE GATES ────────────────────────────────────────────────────────────────

/** Minimum age to ACCESS a world (not require). */
export const WORLD_MIN_AGE: Record<WorldId, number> = {
  'rhythm-garden': 3,
  'clock-town': 5,
  'inventors-workshop': 8,
  'time-nations': 11,
  'chrono-systems-lab': 14,
};

/** Maximum age where a world is PRIMARILY designed for. */
export const WORLD_IDEAL_MAX_AGE: Record<WorldId, number> = {
  'rhythm-garden': 5,
  'clock-town': 7,
  'inventors-workshop': 10,
  'time-nations': 13,
  'chrono-systems-lab': 17,
};

/** Result type for world map rendering. */
export interface WorldWithStatus {
  world: WorldDefinition;
  status: WorldStatus;
}

// ─── GATING FUNCTIONS ────────────────────────────────────────────────────────

/** Age gate — is the world cognitively appropriate? */
export function isWorldAgeAppropriate(worldId: WorldId, playerAge: number): boolean {
  return playerAge >= WORLD_MIN_AGE[worldId];
}

/**
 * Returns the best starting world for a player's age.
 * A 10-year-old enters at Inventor's Workshop. A 3-year-old at Rhythm Garden.
 */
export function getDefaultWorldForAge(playerAge: number): WorldId {
  if (playerAge >= 14) return 'chrono-systems-lab';
  if (playerAge >= 11) return 'time-nations';
  if (playerAge >= 8) return 'inventors-workshop';
  if (playerAge >= 5) return 'clock-town';
  return 'rhythm-garden';
}

function isPrevWorldComplete(worldId: WorldId, persisted: TimeQuestPersistedState): boolean {
  const worlds = getAllWorlds();
  const idx = worlds.findIndex((w) => w.id === worldId);
  if (idx === 0) return true; // First world has no prerequisite
  const prevId = worlds[idx - 1].id;
  return persisted.worlds[prevId]?.status === 'complete';
}

/**
 * Compute the effective world status given player age + mastery state.
 * Split into helper to reduce cyclomatic complexity.
 */
export function computeWorldStatus(
  worldId: WorldId,
  playerAge: number,
  persisted: TimeQuestPersistedState,
): WorldStatus {
  const savedStatus = persisted.worlds[worldId]?.status ?? 'locked';
  if (savedStatus === 'complete') return 'complete';
  if (!isWorldAgeAppropriate(worldId, playerAge)) return 'locked';

  const prevComplete = isPrevWorldComplete(worldId, persisted);
  const isAgeEntry = worldId === getDefaultWorldForAge(playerAge);

  if (!prevComplete && !isAgeEntry) return 'locked';
  return savedStatus === 'in-progress' ? 'in-progress' : 'available';
}

/** Returns all worlds with computed status for UI rendering. */
export function getWorldsWithStatus(
  playerAge: number,
  persisted: TimeQuestPersistedState,
): WorldWithStatus[] {
  return getAllWorlds().map((world) => ({
    world,
    status: computeWorldStatus(world.id, playerAge, persisted),
  }));
}

/** Mark a world as in-progress. Returns updated state. */
export function startWorld(
  worldId: WorldId,
  state: TimeQuestPersistedState,
): TimeQuestPersistedState {
  return {
    ...state,
    lastPlayedAt: new Date().toISOString(),
    worlds: {
      ...state.worlds,
      [worldId]: { ...state.worlds[worldId], worldId, status: 'in-progress' },
    },
  };
}

/** Mark a world as complete and advance identity rank. */
export function completeWorld(
  worldId: WorldId,
  crisisAvgQuality: number,
  state: TimeQuestPersistedState,
): TimeQuestPersistedState {
  const worldDef = WORLD_DEFINITIONS[worldId];
  return {
    ...state,
    identityRank: worldDef.rankEarned,
    lastPlayedAt: new Date().toISOString(),
    worlds: {
      ...state.worlds,
      [worldId]: {
        worldId,
        status: 'complete',
        crisisResolvedAt: Date.now(),
        crisisAvgQuality,
      } satisfies WorldMastery,
    },
  };
}

/** How many worlds has the player completed? */
export function countCompletedWorlds(state: TimeQuestPersistedState): number {
  return Object.values(state.worlds).filter((w) => w.status === 'complete').length;
}

