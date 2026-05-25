import { describe, it, expect } from 'vitest';
import { resolveAgeGroup, ALL_AGE_GROUPS, getAgeBandFromAge } from '../types';

describe('resolveAgeGroup', () => {
  it.each([
    [3, '3-5'],
    [4, '3-5'],
    [5, '5-7'],
    [6, '5-7'],
    [7, '5-7'],
    [8, '8-10'],
    [10, '8-10'],
    [11, '11-13'],
    [13, '11-13'],
    [14, '14-17'],
    [17, '14-17'],
  ] as const)('age %d → %s', (age, expected) => {
    expect(resolveAgeGroup(age)).toBe(expected);
  });
});

describe('ALL_AGE_GROUPS', () => {
  it('contains exactly 5 groups', () => {
    expect(ALL_AGE_GROUPS).toHaveLength(5);
  });

  it('starts with 3-5 and ends with 14-17', () => {
    expect(ALL_AGE_GROUPS[0]).toBe('3-5');
    expect(ALL_AGE_GROUPS[4]).toBe('14-17');
  });
});

describe('getAgeBandFromAge boundaries', () => {
  it.each([
    [3, '3-5'],
    [4, '3-5'],
    [5, '5-7'],
    [7, '5-7'],
    [8, '8-10'],
    [10, '8-10'],
    [11, '11-13'],
    [13, '11-13'],
    [14, '14-17'],
    [17, '14-17'],
    [18, '14-17'],
  ] as const)('age %d → %s', (age, expected) => {
    expect(getAgeBandFromAge(age)).toBe(expected);
  });
});

