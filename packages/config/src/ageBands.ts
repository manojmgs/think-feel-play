export const AGE_BANDS = {
  TINY_EXPLORERS: '3-5',
  EARLY_EXPLORERS: '6-7',
  YOUNG_THINKERS: '8-10',
  PRETEENS: '11-13',
  TEENS: '14-18',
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

export type AgeBandInfo = Readonly<{ minAge: number; maxAge: number; label: string }>;

export const AGE_BAND_INFO: Readonly<Record<AgeBand, AgeBandInfo>> = {
  [AGE_BANDS.TINY_EXPLORERS]: { minAge: 3, maxAge: 5, label: '3–5' },
  [AGE_BANDS.EARLY_EXPLORERS]: { minAge: 6, maxAge: 7, label: '6–7' },
  [AGE_BANDS.YOUNG_THINKERS]: { minAge: 8, maxAge: 10, label: '8–10' },
  [AGE_BANDS.PRETEENS]: { minAge: 11, maxAge: 13, label: '11–13' },
  [AGE_BANDS.TEENS]: { minAge: 14, maxAge: 18, label: '14–18' },
};

// ── Date of birth ↔ age ─────────────────────────────────────────────────────
// date_of_birth is the canonical persisted value for a child's age. Exact age and
// age band are always DERIVED from it, so there is a single source of truth and no
// lossy "band midpoint" guessing. We store month + year precision as `YYYY-MM-01`.

/** Build a canonical `YYYY-MM-01` date-of-birth string from a 1-based month and full year. */
export function dobFromMonthYear(month: number, year: number): string {
  const mm = String(month).padStart(2, '0');
  return `${year}-${mm}-01`;
}

/** Extract `{ month, year }` (month is 1-based) from a `YYYY-MM-DD` date-of-birth string. */
export function monthYearFromDob(dob: string): { month: number; year: number } | undefined {
  const match = /^(\d{4})-(\d{2})/.exec(dob ?? '');
  if (!match) return undefined;
  return { year: Number(match[1]), month: Number(match[2]) };
}

/**
 * Exact age in whole years derived from a date-of-birth string, relative to `now`.
 * Returns undefined for missing/invalid input. This is the only place age should be
 * computed from a DOB.
 */
export function ageFromDob(dob: string | null | undefined, now: Date = new Date()): number | undefined {
  const my = dob ? monthYearFromDob(dob) : undefined;
  if (!my) return undefined;
  let age = now.getFullYear() - my.year;
  // month is 1-based; birthday has not occurred yet this year if current month is earlier.
  if (now.getMonth() + 1 < my.month) age -= 1;
  if (age < 0 || age > 120) return undefined;
  return age;
}

/** Representative age (band midpoint) for a band — used only for legacy rows lacking a DOB. */
export function midpointAgeForBand(band: string): number | undefined {
  const info = (AGE_BAND_INFO as Readonly<Record<string, AgeBandInfo>>)[band];
  if (!info) return undefined;
  return Math.round((info.minAge + info.maxAge) / 2);
}

