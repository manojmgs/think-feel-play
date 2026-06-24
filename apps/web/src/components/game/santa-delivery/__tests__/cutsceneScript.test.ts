/**
 * cutsceneScript — content & compliance tests for the Mission Intro narration.
 *
 * Guards: every age band has lines, all lines carry the required locales
 * (en+hi+es), labels are localized, dwell pacing is sane, and the CTA copy
 * scales down with age (warm "Let's go!" for 3-7, mission framing for 8+).
 */

import { describe, it, expect } from 'vitest';
import { getCutsceneScript } from '../engine/cutsceneScript';
import { isLocalizationComplete } from '@pequemente/shared/types/localizedString';
import type { SantaAgeGroup } from '../types/core';

const BANDS: readonly SantaAgeGroup[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

describe('cutsceneScript', () => {
  it.each(BANDS)('provides at least one line for band %s', (band) => {
    const script = getCutsceneScript(band);
    expect(script.lines.length).toBeGreaterThanOrEqual(1);
  });

  it.each(BANDS)('has complete en/hi/es for every line in band %s', (band) => {
    const script = getCutsceneScript(band);
    for (const line of script.lines) {
      expect(isLocalizationComplete(line)).toBe(true);
    }
  });

  it.each(BANDS)('localizes all control labels for band %s', (band) => {
    const { skipLabel, nextLabel, startLabel } = getCutsceneScript(band);
    expect(isLocalizationComplete(skipLabel)).toBe(true);
    expect(isLocalizationComplete(nextLabel)).toBe(true);
    expect(isLocalizationComplete(startLabel)).toBe(true);
  });

  it.each(BANDS)('uses a sane dwell time for band %s', (band) => {
    const { dwellMs } = getCutsceneScript(band);
    expect(dwellMs).toBeGreaterThanOrEqual(1500);
    expect(dwellMs).toBeLessThanOrEqual(4000);
  });

  it('keeps younger bands brief and gives older bands agency', () => {
    expect(getCutsceneScript('3-5').lines.length).toBeLessThanOrEqual(2);
    // Younger CTA is the warm "Let's go!", older is mission framing.
    expect(getCutsceneScript('3-5').startLabel.en).toBe("Let's go!");
    expect(getCutsceneScript('14-17').startLabel.en).toBe('Start mission');
  });

  it('paces younger bands slower than older bands', () => {
    expect(getCutsceneScript('3-5').dwellMs).toBeGreaterThan(getCutsceneScript('14-17').dwellMs);
  });

  it('contains no banned outcome language', () => {
    const banned = /\b(wrong|fail|failed|lose|loser|incorrect|stupid)\b/i;
    for (const band of BANDS) {
      for (const line of getCutsceneScript(band).lines) {
        expect(banned.test(line.en)).toBe(false);
      }
    }
  });
});
