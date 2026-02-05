import { GameSkillRegistry } from '@/services/skills/GameSkillRegistry';
import type { GameId } from './identityTypes';

/**
 * Canonicalization utilities.
 * Rule: persist only canonical IDs.
 */
export const CanonicalIds = {
  gameId(raw: string): GameId {
    return String(GameSkillRegistry.normalizeGameId(raw));
  },
};
