/**
 * SHIM — backward compatibility.
 * Moved to: components/game/tower-hanoi/engine/personalBestTracker.ts
 * DELETE after all consumers are updated.
 */
export type { HanoiPersonalBest, HanoiPersonalBests } from '@/components/game/tower-hanoi/types/core';
export {
  saveHanoiPersonalBest,
  getHanoiPersonalBest,
  getAllHanoiPersonalBests,
  getImprovementMessage,
  getPlanningInsight,
} from '@/components/game/tower-hanoi/engine/personalBestTracker';
