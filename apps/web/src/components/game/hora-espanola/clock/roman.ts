/**
 * Roman numeral face mapping for HoraAnalogClock.
 *
 * Roman clock faces use I–XII.
 * Common confusion pairs (roman_swap error):
 *   IV ↔ VI  (4 vs 6)
 *   IX ↔ XI  (9 vs 11)
 */

export const ROMAN_NUMERALS: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
  6: 'VI',
  7: 'VII',
  8: 'VIII',
  9: 'IX',
  10: 'X',
  11: 'XI',
  12: 'XII',
};

/** Arabic → Roman string */
export function toRoman(arabic: number): string {
  const n = arabic === 0 ? 12 : arabic; // normalise 0 → 12
  return ROMAN_NUMERALS[n] ?? String(arabic);
}

/** Roman string → arabic number (1–12), or null if unrecognised */
export function fromRoman(roman: string): number | null {
  const upper = roman.trim().toUpperCase();
  const entry = Object.entries(ROMAN_NUMERALS).find(([, v]) => v === upper);
  return entry ? Number(entry[0]) : null;
}

/** Returns true if two arabic hours are a classic roman_swap pair */
export function isRomanSwapPair(a: number, b: number): boolean {
  const swapPairs: [number, number][] = [[4, 6], [9, 11]];
  return swapPairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

/**
 * Returns the (x, y) position of a clock numeral label on a circle of given
 * radius. Angle 0 = top (12-position), increases clockwise.
 *
 * @param hour  1–12
 * @param cx    centre X
 * @param cy    centre Y
 * @param r     radius of the numeral ring
 */
export function romanPosition(
  hour: number,
  cx: number,
  cy: number,
  r: number,
): { x: number; y: number } {
  const angleDeg = (hour / 12) * 360 - 90; // -90 puts 12 at top
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

