import { describe, expect, it } from 'vitest';
import { resolveFeedbackTiming } from './feedbackTiming';

describe('resolveFeedbackTiming', () => {
  it('correct answers auto-advance for every age band (no tap)', () => {
    for (const band of ['3-5', '6-7', '8-10', '11-13', '14-18']) {
      const t = resolveFeedbackTiming(band, 0);
      expect(t.requireTap).toBe(false);
      expect(t.autoAdvanceMs).toBeGreaterThan(0);
    }
  });

  it('young learners keep momentum on a miss: fast auto-advance, no tap (<3s, MODULE_BIBLE §2)', () => {
    for (const band of ['3-5', '6-7']) {
      const t = resolveFeedbackTiming(band, 3);
      expect(t.requireTap).toBe(false);
      expect(t.autoAdvanceMs).toBeLessThan(3000);
    }
  });

  it('8+ misses require a tap with a long safety auto-advance', () => {
    for (const band of ['8-10', '11-13', '14-18']) {
      const t = resolveFeedbackTiming(band, 3);
      expect(t.requireTap).toBe(true);
      expect(t.autoAdvanceMs).toBeGreaterThanOrEqual(10000);
      expect(t.toastMs).toBeGreaterThanOrEqual(t.autoAdvanceMs - t.toastMs);
    }
  });
});
