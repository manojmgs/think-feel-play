/** Focus Arena — Engine tests. */
import { describe, expect, it } from 'vitest';
import { initiationScore, focusScore, pacingScore, scoreChallenge } from '../engine/scoring';
import type { ExecChallenge, ExecMetrics } from '../types/core';

describe('initiationScore', () => {
  it('returns 1 for instant start (0ms)', () => expect(initiationScore(0)).toBe(1));
  it('returns 0 at the 60s ceiling', () => expect(initiationScore(60_000)).toBe(0));
  it('clamps over-60s latency to 0', () => expect(initiationScore(120_000)).toBe(0));
});

describe('focusScore', () => {
  it('returns 1 when timeBox is 0 (self-paced)', () => expect(focusScore(0, 0)).toBe(1));
  it('returns 1 when focusMs >= timeBoxMs', () => expect(focusScore(60_000, 60_000)).toBe(1));
  it('returns 0.5 at half time-box', () => expect(focusScore(30_000, 60_000)).toBe(0.5));
});

describe('pacingScore', () => {
  it('returns 1 when on-pace', () => expect(pacingScore(0, 60_000)).toBe(1));
  it('decreases with delta magnitude', () => expect(pacingScore(30_000, 60_000)).toBe(0.5));
});

describe('scoreChallenge — full composition', () => {
  const challenge: ExecChallenge = {
    id: 't', subSkill: 'EXEC_INITIATION', ageBand: '5-7',
    setId: 's', setIndex: 1,
    prompt: { en: 'x', hi: 'x', es: 'x' },
    timeBoxMs: 60_000, requiredSteps: 1,
  };
  it('returns qualityRank 0 for excellent metrics', () => {
    const metrics: ExecMetrics = {
      challengeId: 't', initiationLatencyMs: 0,
      focusDurationMs: 60_000, distractorResistRate: 1,
      completion: 1, pacingDeltaMs: 0,
    };
    expect(scoreChallenge(challenge, metrics).qualityRank).toBe(0);
  });
  it('returns qualityRank 3 for total miss', () => {
    const metrics: ExecMetrics = {
      challengeId: 't', initiationLatencyMs: 60_000,
      focusDurationMs: 0, distractorResistRate: 0,
      completion: 0, pacingDeltaMs: 0,
    };
    expect(scoreChallenge(challenge, metrics).qualityRank).toBe(3);
  });
  it('never returns isCorrect (Rule 4)', () => {
    const metrics: ExecMetrics = {
      challengeId: 't', initiationLatencyMs: 1000,
      focusDurationMs: 30_000, distractorResistRate: 0.5,
      completion: 1, pacingDeltaMs: 0,
    };
    expect(scoreChallenge(challenge, metrics)).not.toHaveProperty('isCorrect');
  });
});

