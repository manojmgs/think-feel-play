/**
 * Profile hooks barrel — re-exports all sub-hooks and types.
 *
 * @module profile
 */

export type { PlayerProfile, GameSession, SkillAnalysis, DemoMetadata } from './types';
export { toPlayerProfile, toGameSession, fromPlayerProfile, getDeviceId } from './utils';
export { useProfileIdentity, profileListsEqual } from './useProfileIdentity';
export { useProfileHydration } from './useProfileHydration';
export { useProfileSync } from './useProfileSync';
export { useProfileCRUD } from './useProfileCRUD';
export { useProfileDemo } from './useProfileDemo';
export { useProfileSessions } from './useProfileSessions';

