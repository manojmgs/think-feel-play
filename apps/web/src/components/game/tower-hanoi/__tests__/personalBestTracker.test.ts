import { describe, it, expect } from 'vitest';
import { getImprovementMessage, getPlanningInsight } from '../engine/personalBestTracker';

describe('personalBestTracker', () => {
  describe('getImprovementMessage', () => {
    it('returns first attempt message when no personal best exists', () => {
      const msg = getImprovementMessage(10, null, 7);
      expect(msg).toContain('First attempt');
    });

    it('returns optimal first-try message', () => {
      const msg = getImprovementMessage(7, null, 7);
      expect(msg).toContain('Perfect');
      expect(msg).toContain('first try');
    });

    it('returns new personal best message when beating record', () => {
      const msg = getImprovementMessage(8, { bestMoves: 10, achievedAt: '', planningTimeMs: 0, tier: '' }, 7);
      expect(msg).toContain('New personal best');
      expect(msg).toContain('2 fewer');
    });

    it('returns matched message when tying record', () => {
      const msg = getImprovementMessage(10, { bestMoves: 10, achievedAt: '', planningTimeMs: 0, tier: '' }, 7);
      expect(msg).toContain('matched');
    });

    it('returns encouragement when not beating record', () => {
      const msg = getImprovementMessage(12, { bestMoves: 10, achievedAt: '', planningTimeMs: 0, tier: '' }, 7);
      expect(msg).toContain('2 more');
      expect(msg).toContain('planning');
    });
  });

  describe('getPlanningInsight', () => {
    it('returns age-appropriate message for young children', () => {
      const msg = getPlanningInsight(1500, '3-5');
      expect(msg).toContain('jumped right in');
    });

    it('returns time-based message for ages 5-7', () => {
      const msg = getPlanningInsight(5000, '5-7');
      expect(msg).toContain('5 seconds');
    });

    it('returns analytical insight for ages 8+', () => {
      const msg = getPlanningInsight(10000, '8-10');
      expect(msg).toContain('planned for 10 seconds');
    });

    it('returns strategic message for long planning times', () => {
      const msg = getPlanningInsight(35000, '11-13');
      expect(msg).toContain('35 seconds');
      expect(msg).toContain('strategic');
    });
  });
});

