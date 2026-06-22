import { describe, it, expect } from 'vitest';
import { AGE_BANDS } from '../ThemeContext';
import { getAgeExperience } from '../ageExperience';

describe('ageExperience config', () => {
  it('returns a config object for each age band', () => {
    const bands = [
      AGE_BANDS.TINY_EXPLORERS,
      AGE_BANDS.EARLY_EXPLORERS,
      AGE_BANDS.YOUNG_THINKERS,
      AGE_BANDS.PRETEENS,
      AGE_BANDS.TEENS,
    ];

    for (const b of bands) {
      const cfg = getAgeExperience(b);
      expect(cfg).toBeDefined();
      expect(cfg.ageBand).toBe(b);
      expect(typeof cfg.themePickerTitle).toBe('string');
      expect(typeof cfg.uiDensity).toBe('string');
    }
  });

  it('Tiny Explorers & Teens have distinct copy', () => {
    const tiny = getAgeExperience(AGE_BANDS.TINY_EXPLORERS);
    const teens = getAgeExperience(AGE_BANDS.TEENS);

    expect(tiny.themePickerTitle).toMatch(/Pick Your Play World/i);
    expect(teens.themePickerTitle).toMatch(/Choose Your Focus Mode/i);
  });
});


