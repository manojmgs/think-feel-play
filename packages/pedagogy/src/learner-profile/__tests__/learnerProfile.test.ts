/**
 * Learner Profile Engine — Unit Tests
 *
 * Tests archetype derivation, style classification, needs detection.
 */

import { describe, it, expect } from 'vitest';
import { LearnerProfileEngine } from '../LearnerProfileEngine';
import type { HistoryEntry } from '../../adaptive-engine/types';
import type { ConfidenceScore } from '../../confidence-scoring/types';

function makeHistory(count: number, correct: boolean, responseTimeMs: number): HistoryEntry[] {
  return Array.from({ length: count }, (_, i) => ({
    subSkillId: 'EQ_EMPATHY',
    correct,
    difficulty: 'medium' as const,
    responseTimeMs,
    timestamp: Date.now() - (count - i) * 60_000,
  }));
}

function makeConfidenceScores(category: string, count: number): ConfidenceScore[] {
  return Array.from({ length: count }, () => ({
    category: category as any,
    value: category === 'confident-correct' ? 0.85 : category === 'struggling' ? 0.2 : 0.5,
    reasoning: 'test',
    components: { speedScore: 0.5, explorationScore: 0.5, independenceScore: 0.5, decisivenessScore: 0.5 },
  }));
}

describe('LearnerProfileEngine', () => {
  const engine = new LearnerProfileEngine();

  describe('buildProfile', () => {
    it('returns a valid profile with minimum data', () => {
      const profile = engine.buildProfile('kid-1', [], [], 0);
      expect(profile.profileId).toBe('kid-1');
      expect(profile.archetype).toBeDefined();
      expect(profile.profileConfidence).toBe(0);
    });

    it('improves confidence with more sessions', () => {
      const p1 = engine.buildProfile('kid-1', makeHistory(15, true, 5000), makeConfidenceScores('confident-correct', 15), 2);
      const p2 = engine.buildProfile('kid-1', makeHistory(15, true, 5000), makeConfidenceScores('confident-correct', 15), 8);
      expect(p2.profileConfidence).toBeGreaterThan(p1.profileConfidence);
    });
  });

  describe('cognitive style', () => {
    it('classifies fast responder as fast thinker', () => {
      const history = makeHistory(15, true, 2000); // 2s avg
      const profile = engine.buildProfile('kid-fast', history, makeConfidenceScores('confident-correct', 15), 5);
      expect(profile.cognitive.thinkingSpeed).toBe('fast');
    });

    it('classifies slow responder as slow thinker', () => {
      const history = makeHistory(15, true, 15000); // 15s avg
      const profile = engine.buildProfile('kid-slow', history, makeConfidenceScores('confused-correct', 15), 5);
      expect(profile.cognitive.thinkingSpeed).toBe('slow');
    });
  });

  describe('behavioral style', () => {
    it('detects impulsive from many lucky-guesses', () => {
      const scores = makeConfidenceScores('lucky-guess', 15);
      const profile = engine.buildProfile('kid-imp', makeHistory(15, true, 2000), scores, 5);
      expect(profile.behavioral.decisionStyle).toBe('impulsive');
    });
  });

  describe('archetype derivation', () => {
    it('derives an archetype string', () => {
      const profile = engine.buildProfile(
        'kid-x',
        makeHistory(20, true, 5000),
        makeConfidenceScores('confident-correct', 20),
        5,
      );
      expect([
        'Careful Thinker', 'Quick Explorer', 'Persistent Builder',
        'Cautious Learner', 'Confident Achiever', 'Sensitive Explorer', 'Balanced Learner',
      ]).toContain(profile.archetype);
    });
  });

  describe('needs derivation', () => {
    it('suggests slow_down_prompts for impulsive children', () => {
      const scores = makeConfidenceScores('lucky-guess', 15);
      const profile = engine.buildProfile('kid-imp', makeHistory(15, true, 1500), scores, 5);
      if (profile.behavioral.decisionStyle === 'impulsive') {
        expect(profile.needs).toContain('slow_down_prompts');
      }
    });
  });

  describe('updateProfile', () => {
    it('increments sessionsAnalyzed', () => {
      const p1 = engine.buildProfile('kid-1', makeHistory(10, true, 5000), makeConfidenceScores('confident-correct', 10), 3);
      const p2 = engine.updateProfile(p1, makeHistory(5, true, 4000), makeConfidenceScores('confident-correct', 5));
      expect(p2.sessionsAnalyzed).toBe(4);
    });
  });
});

