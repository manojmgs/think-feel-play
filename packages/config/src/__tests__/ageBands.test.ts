import { describe, expect, it } from 'vitest';
import { AGE_BAND_INFO, AGE_BAND_ORDER, getAgeBandFromAge, midpointAgeForBand } from '../ageBands';

describe('getAgeBandFromAge', () => {
  it.each([
    [-1, '3-5'],
    [0, '3-5'],
    [3, '3-5'],
    [5, '3-5'],
    [6, '6-7'],
    [7, '6-7'],
    [8, '8-10'],
    [10, '8-10'],
    [11, '11-13'],
    [13, '11-13'],
    [14, '14-18'],
    [17, '14-18'],
    [18, '14-18'],
  ] as const)('maps age %d to %s', (age, expectedBand) => {
    expect(getAgeBandFromAge(age)).toBe(expectedBand);
  });
});

describe('AGE_BAND_INFO', () => {
  it('uses non-overlapping inclusive ranges', () => {
    const ranges = AGE_BAND_ORDER.map((ageBand) => AGE_BAND_INFO[ageBand]);

    for (let index = 1; index < ranges.length; index += 1) {
      const previous = ranges[index - 1];
      const current = ranges[index];
      expect(current.minAge).toBeGreaterThan(previous.maxAge);
    }
  });

  it('matches the resolver at each range boundary', () => {
    for (const ageBand of AGE_BAND_ORDER) {
      const info = AGE_BAND_INFO[ageBand];
      expect(getAgeBandFromAge(info.minAge)).toBe(ageBand);
      expect(getAgeBandFromAge(info.maxAge)).toBe(ageBand);
    }
  });

  it('keeps display labels aligned with numeric truth', () => {
    for (const info of Object.values(AGE_BAND_INFO)) {
      expect(info.label).toBe(`${info.minAge}–${info.maxAge}`);
    }
  });
});

describe('midpointAgeForBand', () => {
  it.each([
    ['3-5', 4],
    ['6-7', 7],
    ['8-10', 9],
    ['11-13', 12],
    ['14-18', 16],
  ] as const)('returns midpoint for %s', (ageBand, midpoint) => {
    expect(midpointAgeForBand(ageBand)).toBe(midpoint);
  });

  it('returns undefined for unknown bands', () => {
    expect(midpointAgeForBand('unknown')).toBeUndefined();
  });
});