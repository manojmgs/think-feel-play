import { describe, expect, it } from 'vitest';
import {
  POWER_MODULES,
  SKIP_THRESHOLD,
  canSkip,
  computeActiveModuleCount,
  nextProgress,
  progressStepMs,
} from '../splashScreen/splashScreen.domain';

describe('splashScreen.domain', () => {
  it('advances progress by a fixed increment and clamps at 100', () => {
    expect(nextProgress(0)).toBe(2);
    expect(nextProgress(99)).toBe(100);
    expect(nextProgress(100)).toBe(100);
  });

  it('derives a per-tick step from total duration', () => {
    expect(progressStepMs(2500)).toBe(50);
  });

  it('only allows skip at or above the threshold', () => {
    expect(canSkip(SKIP_THRESHOLD - 1)).toBe(false);
    expect(canSkip(SKIP_THRESHOLD)).toBe(true);
    expect(canSkip(100)).toBe(true);
  });

  it('activates power modules proportionally to progress', () => {
    const total = POWER_MODULES.length;
    expect(computeActiveModuleCount(0, total)).toBe(0);
    expect(computeActiveModuleCount(100, total)).toBe(total);
    expect(computeActiveModuleCount(50, total)).toBe(2);
  });
});
