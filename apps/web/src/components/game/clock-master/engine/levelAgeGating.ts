import type { ClockMasterLevel } from '../types/core';

/**
 * LEVEL AGE REQUIREMENTS — Per MASTER_DESIGN_FRAMEWORK age-specific design rules.
 *
 * L0-2:  Ages 3+ (time concepts, hour hand, half/quarter — concrete, visual)
 * L3-5:  Ages 5+ (count by 5, any-minute, digital — requires multiplication/abstraction)
 * L6-9:  Ages 8+ (Roman, seconds, mixed mastery — multi-format, multi-hand)
 * L10-11: Ages 11+ (timezones, DST — UTC offsets, seasonal reasoning)
 * L12:   Ages 14+ (cross-timezone flights + seasonal DST — multi-step conversion)
 */
export const LEVEL_MIN_AGE: Record<ClockMasterLevel, number> = {
  0: 3,
  1: 3,
  2: 3,
  3: 5,
  4: 5,
  5: 5,
  6: 8,
  7: 8,
  8: 8,
  9: 8,
  10: 11,
  11: 11,
  12: 14,
};

/** Returns true if the given age meets the cognitive requirement for the level. */
export function isLevelAllowed(level: ClockMasterLevel, playerAge: number): boolean {
  return playerAge >= LEVEL_MIN_AGE[level];
}

/** Returns all levels accessible to a child of the given age. */
export function getAllowedLevels(playerAge: number): ClockMasterLevel[] {
  return (Object.keys(LEVEL_MIN_AGE) as unknown as ClockMasterLevel[])
    .map(Number)
    .filter((level) => playerAge >= LEVEL_MIN_AGE[level as ClockMasterLevel]) as ClockMasterLevel[];
}

/** Returns the highest level a child of the given age can access. */
export function getMaxAllowedLevel(playerAge: number): ClockMasterLevel {
  const allowed = getAllowedLevels(playerAge);
  return allowed.length > 0 ? allowed[allowed.length - 1] : 0;
}

/**
 * Returns the age group string for TTS speed configuration.
 * Per MASTER_DESIGN_FRAMEWORK §TTS_CONFIG.speedByAge.
 */
export function getAgeGroup(playerAge: number): string {
  if (playerAge < 5) return '3-5';
  if (playerAge < 8) return '5-7';
  if (playerAge < 11) return '8-10';
  if (playerAge < 14) return '11-13';
  return '14-17';
}

