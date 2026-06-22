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

export function toRoman(arabic: number): string {
  const n = arabic === 0 ? 12 : arabic;
  return ROMAN_NUMERALS[n] ?? String(arabic);
}

export function fromRoman(roman: string): number | null {
  const upper = roman.trim().toUpperCase();
  const entry = Object.entries(ROMAN_NUMERALS).find(([, v]) => v === upper);
  return entry ? Number(entry[0]) : null;
}

export function isRomanSwapPair(a: number, b: number): boolean {
  const swapPairs: [number, number][] = [[4, 6], [9, 11]];
  return swapPairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

export function romanPosition(
  hour: number,
  cx: number,
  cy: number,
  r: number,
): { x: number; y: number } {
  const angleDeg = (hour / 12) * 360 - 90;
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}
