export type UserId = string;
export type ProfileId = string;

/**
 * Canonical game id used across:
 * - session storage
 * - dashboards
 * - skill mappings
 */
export type GameId = string;

/**
 * Canonical skill/subskill id (from skill taxonomy runtime).
 */
export type CanonicalSkillId = string;

export interface IdentityContext {
  userId?: UserId;
  emailOrPhone?: string;
  displayName?: string;
  /** Current child profile id (local or server) */
  profileId: ProfileId;
}
