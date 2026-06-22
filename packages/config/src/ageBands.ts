export const AGE_BANDS = {
  TINY_EXPLORERS: '3-5',
  EARLY_EXPLORERS: '5-7',
  YOUNG_THINKERS: '8-10',
  PRETEENS: '11-13',
  TEENS: '14-17',
} as const;

export type AgeBand = typeof AGE_BANDS[keyof typeof AGE_BANDS];

export const AGE_BAND_ORDER = Object.values(AGE_BANDS) as AgeBand[];

export function getAgeBandFromAge(age: number): AgeBand {
  if (typeof age !== 'number' || Number.isNaN(age) || age < 0) return AGE_BANDS.TINY_EXPLORERS;
  if (age <= 5) return AGE_BANDS.TINY_EXPLORERS;
  if (age <= 7) return AGE_BANDS.EARLY_EXPLORERS;
  if (age <= 10) return AGE_BANDS.YOUNG_THINKERS;
  if (age <= 13) return AGE_BANDS.PRETEENS;
  return AGE_BANDS.TEENS;
}

export function isValidAgeBand(value: unknown): value is AgeBand {
  return typeof value === 'string' && (Object.values(AGE_BANDS) as string[]).includes(value);
}

export function isYoungerAgeBand(band: AgeBand): boolean {
  return band === AGE_BANDS.TINY_EXPLORERS || band === AGE_BANDS.EARLY_EXPLORERS;
}

export const AGE_BAND_INFO: Readonly<Record<AgeBand, { minAge: number; maxAge: number; label: string }>> = {
  [AGE_BANDS.TINY_EXPLORERS]: { minAge: 3, maxAge: 5, label: '3–5' },
  [AGE_BANDS.EARLY_EXPLORERS]: { minAge: 5, maxAge: 7, label: '5–7' },
  [AGE_BANDS.YOUNG_THINKERS]: { minAge: 8, maxAge: 10, label: '8–10' },
  [AGE_BANDS.PRETEENS]: { minAge: 11, maxAge: 13, label: '11–13' },
  [AGE_BANDS.TEENS]: { minAge: 14, maxAge: 17, label: '14–17' },
};
