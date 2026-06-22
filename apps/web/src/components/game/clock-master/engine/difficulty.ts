import type { HoraGameMode, HoraLevel } from '../types/core';

export function resolveHoraMode(age: number, preferredMode?: HoraGameMode): Exclude<HoraGameMode, 'auto'> {
  if (preferredMode && preferredMode !== 'auto') {
    return preferredMode;
  }

  return age <= 11 ? 'kids' : 'challenge';
}

export function getMinuteTolerance(level: HoraLevel, mode: Exclude<HoraGameMode, 'auto'>): number {
  // Level 3 kids mode: ±2 min; Level 4+ always exact
  if (level === 3) {
    return mode === 'challenge' ? 0 : 2;
  }
  return 0;
}

/** Snap granularity for DRAG_CLOCK per level. */
export function getSnapMinutes(level: HoraLevel): 60 | 5 | 1 {
  if (level <= 1) return 60;
  if (level <= 3) return 5;
  return 1; // Level 4+ any-minute precision
}

export function getQuestionsPerSession(level: HoraLevel, age: number): number {
  const base = age <= 10 ? 5 : 6;
  return level === 1 ? Math.max(4, base - 1) : base;
}
