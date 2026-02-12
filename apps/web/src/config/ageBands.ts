/**
 * Age Bands Configuration - Single Source of Truth
 *
 * This file defines the 5 age bands used throughout the application.
 * Per design document: 3-5 (Tiny Explorers), 5-7 (Early Explorers),
 * 8-10 (Young Thinkers), 11-13 (Preteens), 14-17 (Teens)
 *
 * IMPORTANT: All age-related logic MUST import from this file.
 * Do NOT define age bands elsewhere.
 */

// ============================================
// Age Band Definitions
// ============================================

export const AGE_BANDS = {
  TINY_EXPLORERS: '3-5',
  EARLY_EXPLORERS: '5-7',
  YOUNG_THINKERS: '8-10',
  PRETEENS: '11-13',
  TEENS: '14-17',
} as const;

export type AgeBand = typeof AGE_BANDS[keyof typeof AGE_BANDS];

// Ordered list for iteration/comparison
export const AGE_BAND_ORDER: AgeBand[] = [
  AGE_BANDS.TINY_EXPLORERS,
  AGE_BANDS.EARLY_EXPLORERS,
  AGE_BANDS.YOUNG_THINKERS,
  AGE_BANDS.PRETEENS,
  AGE_BANDS.TEENS,
];

// All valid age bands for validation
export const VALID_AGE_BANDS: readonly AgeBand[] = AGE_BAND_ORDER;

// ============================================
// Age Band Metadata
// ============================================

export interface AgeBandInfo {
  id: AgeBand;
  label: string;
  description: string;
  minAge: number;
  maxAge: number;
  theme: 'island' | 'cyber';
}

export const AGE_BAND_INFO: Record<AgeBand, AgeBandInfo> = {
  [AGE_BANDS.TINY_EXPLORERS]: {
    id: AGE_BANDS.TINY_EXPLORERS,
    label: 'Tiny Explorers',
    description: 'Ages 3-5 - Playful, simple interactions',
    minAge: 3,
    maxAge: 5,
    theme: 'island',
  },
  [AGE_BANDS.EARLY_EXPLORERS]: {
    id: AGE_BANDS.EARLY_EXPLORERS,
    label: 'Early Explorers',
    description: 'Ages 5-7 - Building foundations',
    minAge: 5,
    maxAge: 7,
    theme: 'island',
  },
  [AGE_BANDS.YOUNG_THINKERS]: {
    id: AGE_BANDS.YOUNG_THINKERS,
    label: 'Young Thinkers',
    description: 'Ages 8-10 - Developing reasoning',
    minAge: 8,
    maxAge: 10,
    theme: 'cyber',
  },
  [AGE_BANDS.PRETEENS]: {
    id: AGE_BANDS.PRETEENS,
    label: 'Preteens',
    description: 'Ages 11-13 - Complex challenges',
    minAge: 11,
    maxAge: 13,
    theme: 'cyber',
  },
  [AGE_BANDS.TEENS]: {
    id: AGE_BANDS.TEENS,
    label: 'Teens',
    description: 'Ages 14-17 - Advanced content',
    minAge: 14,
    maxAge: 17,
    theme: 'cyber',
  },
};

// ============================================
// Helper Functions
// ============================================

/**
 * Get age band from numeric age
 */
export function getAgeBandFromAge(age: number): AgeBand {
  if (age >= 3 && age <= 5) return AGE_BANDS.TINY_EXPLORERS;
  if (age >= 5 && age <= 7) return AGE_BANDS.EARLY_EXPLORERS;
  if (age >= 8 && age <= 10) return AGE_BANDS.YOUNG_THINKERS;
  if (age >= 11 && age <= 13) return AGE_BANDS.PRETEENS;
  if (age >= 14 && age <= 17) return AGE_BANDS.TEENS;
  // Default: under 3 -> youngest, over 17 -> oldest
  return age < 3 ? AGE_BANDS.TINY_EXPLORERS : AGE_BANDS.TEENS;
}

/**
 * Get theme from age band
 */
export function getThemeFromAgeBand(ageBand: AgeBand): 'island' | 'cyber' {
  return AGE_BAND_INFO[ageBand].theme;
}

/**
 * Check if an age band is valid
 */
export function isValidAgeBand(value: string): value is AgeBand {
  return VALID_AGE_BANDS.includes(value as AgeBand);
}

/**
 * Check if age band is for younger children (island theme)
 */
export function isYoungerAgeBand(ageBand: AgeBand): boolean {
  return ageBand === AGE_BANDS.TINY_EXPLORERS || ageBand === AGE_BANDS.EARLY_EXPLORERS;
}

/**
 * Check if age band is for older children (cyber theme)
 */
export function isOlderAgeBand(ageBand: AgeBand): boolean {
  return !isYoungerAgeBand(ageBand);
}

/**
 * Get age band info
 */
export function getAgeBandInfo(ageBand: AgeBand): AgeBandInfo {
  return AGE_BAND_INFO[ageBand];
}

// ============================================
// Default Export for convenience
// ============================================

export default {
  AGE_BANDS,
  AGE_BAND_ORDER,
  AGE_BAND_INFO,
  getAgeBandFromAge,
  getThemeFromAgeBand,
  isValidAgeBand,
  isYoungerAgeBand,
  isOlderAgeBand,
  getAgeBandInfo,
};

