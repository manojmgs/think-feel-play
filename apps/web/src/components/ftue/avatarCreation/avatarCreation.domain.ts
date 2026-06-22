/**
 * Avatar creation domain layer (pure, no React/browser APIs).
 *
 * Holds the avatar option catalogs and the pure transforms used by the
 * avatar customization step. Keeping these here lets the UI stay
 * presentational and lets the engine be unit-tested in isolation.
 */

export interface AvatarConfig {
  name: string;
  skinTone: number;
  hairStyle: number;
  hairColor: number;
  eyeStyle: number;
  outfit: number;
  accessory: number;
  emoji: string;
}

export type AvatarOptionKey = Exclude<keyof AvatarConfig, 'name' | 'emoji'>;

export const SKIN_TONES = ['🏻', '🏼', '🏽', '🏾', '🏿', ''] as const;
export const HAIR_STYLES = ['💇', '💇‍♀️', '👨‍🦱', '👩‍🦱', '👨‍🦰', '👩‍🦰', '👱', '👱‍♀️'] as const;
export const HAIR_COLORS = ['🟫', '⬛', '🟨', '🟧', '🔴', '🟣', '🔵', '⬜'] as const;
export const EYE_STYLES = ['👀', '😊', '😎', '🤓', '😍', '🥺'] as const;
export const OUTFITS = ['👕', '👗', '🥋', '👔', '🎽', '🧥'] as const;
export const ACCESSORIES = ['🎀', '🎩', '👑', '🧢', '🎭', '🌟', '✨', '💫'] as const;

/** Base avatars by age band, with a safe default band. */
export const BASE_AVATARS: Record<string, readonly string[]> = {
  '3-5': ['🐰', '🐻', '🦊', '🐱', '🐶', '🐼'],
  '5-7': ['🧒', '👧', '👦', '🧒🏽', '👧🏾', '👦🏻'],
  '8-10': ['🧑', '👩', '👨', '🧑🏽', '👩🏾', '👨🏻'],
  '11-13': ['🧑', '👩', '👨', '🧑🏽', '👩🏾', '👨🏻'],
  '14-17': ['🧑‍💻', '👩‍🎨', '👨‍🔬', '🧑‍🎤', '👩‍💼', '👨‍🎓'],
};

const DEFAULT_AGE_BAND = '5-7';

export const NAME_MAX_LENGTH = 12;

/** Resolve the avatar emoji set for an age band, falling back safely. */
export function getAvatarsForAge(ageGroup: string): readonly string[] {
  return BASE_AVATARS[ageGroup] ?? BASE_AVATARS[DEFAULT_AGE_BAND];
}

/** Build the initial avatar config for an age band. */
export function createInitialConfig(ageGroup: string): AvatarConfig {
  const avatars = getAvatarsForAge(ageGroup);
  return {
    name: '',
    skinTone: 0,
    hairStyle: 0,
    hairColor: 0,
    eyeStyle: 0,
    outfit: 0,
    accessory: 0,
    emoji: avatars[0],
  };
}

/** Wrap an index forward/backward within a catalog length. */
export function cycleIndex(currentIndex: number, length: number, direction: 1 | -1): number {
  return (currentIndex + direction + length) % length;
}

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

/**
 * Randomize every cosmetic field while preserving the chosen name.
 * Math.random here is cosmetic styling only (not question selection).
 */
export function randomizeConfig(current: AvatarConfig, ageGroup: string): AvatarConfig {
  const avatars = getAvatarsForAge(ageGroup);
  return {
    name: current.name,
    skinTone: randomIndex(SKIN_TONES.length),
    hairStyle: randomIndex(HAIR_STYLES.length),
    hairColor: randomIndex(HAIR_COLORS.length),
    eyeStyle: randomIndex(EYE_STYLES.length),
    outfit: randomIndex(OUTFITS.length),
    accessory: randomIndex(ACCESSORIES.length),
    emoji: avatars[randomIndex(avatars.length)],
  };
}

/** A config is completable once it carries a non-empty trimmed name. */
export function isAvatarComplete(config: AvatarConfig): boolean {
  return config.name.trim().length > 0;
}
