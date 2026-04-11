/**
 * Logic Detectives — Engine Tests
 *
 * Covers: evaluator, reflectionGate FSM, learningCycle, difficulty, tokenEngine.
 * TEST_BIBLE Rule 4: qualityRank (0-3), never isCorrect.
 * TEST_BIBLE Rule 7: state survives JSON round-trip.
 */
import { describe, it, expect } from 'vitest';
import { deriveQualityRank, evaluateScenarioChoice, evaluatePuzzleChoice } from '../engine/evaluator';
import {
  shouldTriggerGate,
  advanceReflection,
  isGateComplete,
  createInitialReflectionState,
  getReflectionPrompt,
} from '../engine/reflectionGate';
import { advanceCycle, createInitialCycleState } from '../engine/learningCycle';
import { getDifficultyConfig, getMaxChoices, isPlanningTokensEnabled } from '../engine/difficulty';
import {
  createTokenBudget,
  canSpend,
  spendToken,
  earnToken,
  TOKEN_START,
  TOKEN_MAX,
  MULTIPLIER_ROUNDING,
} from '../engine/tokenEngine';
import type { ScenarioChoice } from '../types/core';

// ── Evaluator ─────────────────────────────────────────────────────────────────
describe('deriveQualityRank', () => {
  it('optimal → rank 0', () => expect(deriveQualityRank('optimal')).toBe(0));
  it('suboptimal → rank 2', () => expect(deriveQualityRank('suboptimal')).toBe(2));
  it('risky → rank 3', () => expect(deriveQualityRank('risky')).toBe(3));
});

describe('evaluateScenarioChoice', () => {
  const mkChoice = (outcome: ScenarioChoice['outcome']): ScenarioChoice => ({
    id: 'a', action: 'test', emoji: '🔍', outcome,
    attemptResult: {
      step1: { text: 's1', visual: 'v1' },
      step2: { text: 's2', visual: 'v2' },
      step3: { text: 's3', visual: 'v3' },
    },
  });

  it('optimal → qualityRank 0', () => {
    const r = evaluateScenarioChoice(mkChoice('optimal'), '8-10', 1);
    expect(r.qualityRank).toBe(0);
  });

  it('risky → qualityRank 3', () => {
    const r = evaluateScenarioChoice(mkChoice('risky'), '8-10', 1);
    expect(r.qualityRank).toBe(3);
  });

  it('shouldTriggerReflection = false for attempt 3', () => {
    const r = evaluateScenarioChoice(mkChoice('suboptimal'), '8-10', 3);
    expect(r.shouldTriggerReflection).toBe(false);
  });

  it('shouldTriggerReflection = true for attempt 4+', () => {
    const r = evaluateScenarioChoice(mkChoice('suboptimal'), '8-10', 4);
    expect(r.shouldTriggerReflection).toBe(true);
  });

  it('result has supportMessage with en + hi', () => {
    const r = evaluateScenarioChoice(mkChoice('optimal'), '8-10', 1);
    expect(r.supportMessage.en).toBeTruthy();
    expect(r.supportMessage.hi).toBeTruthy();
  });
});

describe('evaluatePuzzleChoice', () => {
  it('returns qualityRank 0 for best choice', () => {
    const r = evaluatePuzzleChoice(0, '3-5', 'LOGIC_CLASSIFICATION');
    expect(r.qualityRank).toBe(0);
    expect(r.shouldTriggerReflection).toBe(false); // never for 3-7
  });
});

// ── Reflection Gate FSM ────────────────────────────────────────────────────────
describe('shouldTriggerGate', () => {
  it('returns false for attempts 1-3', () => {
    [1, 2, 3].forEach(n => expect(shouldTriggerGate(n)).toBe(false));
  });
  it('returns true for attempt 4+', () => {
    [4, 5, 10].forEach(n => expect(shouldTriggerGate(n)).toBe(true));
  });
});

describe('reflectionGate FSM transitions', () => {
  it('idle → notice → explain → fix_attempt → transfer → complete', () => {
    let state = createInitialReflectionState();
    expect(state).toBe('idle');
    state = advanceReflection(state);
    expect(state).toBe('notice');
    state = advanceReflection(state);
    expect(state).toBe('explain');
    state = advanceReflection(state);
    expect(state).toBe('fix_attempt');
    state = advanceReflection(state);
    expect(state).toBe('transfer');
    state = advanceReflection(state);
    expect(state).toBe('complete');
  });

  it('complete stays complete', () => {
    expect(advanceReflection('complete')).toBe('complete');
  });

  it('isGateComplete only returns true for complete', () => {
    expect(isGateComplete('complete')).toBe(true);
    expect(isGateComplete('transfer')).toBe(false);
  });

  it('prompts have en + hi for all non-idle states', () => {
    const nonIdle = ['notice', 'explain', 'fix_attempt', 'transfer', 'complete'] as const;
    nonIdle.forEach(state => {
      const p = getReflectionPrompt(state, 10);
      expect(p.en).toBeTruthy();
      expect(p.hi).toBeTruthy();
    });
  });

  it('state survives JSON round-trip (TEST_BIBLE Rule 7)', () => {
    const state = 'fix_attempt';
    const serialized = JSON.stringify({ state });
    const parsed = JSON.parse(serialized);
    expect(parsed.state).toBe(state);
    expect(advanceReflection(parsed.state)).toBe('transfer');
  });
});

// ── Learning Cycle ────────────────────────────────────────────────────────────
describe('learningCycle', () => {
  it('initial state is concept', () => {
    expect(createInitialCycleState()).toBe('concept');
  });

  it('concept → evaluate → reflect → reinforce → progress', () => {
    const phases = ['concept', 'evaluate', 'reflect', 'reinforce', 'progress'] as const;
    let phase = createInitialCycleState();
    for (let i = 0; i < phases.length - 1; i++) {
      phase = advanceCycle(phase);
      expect(phase).toBe(phases[i + 1]);
    }
  });
});

// ── Difficulty Config ─────────────────────────────────────────────────────────
describe('getDifficultyConfig', () => {
  it('3-5: maxChoices <= 3', () => expect(getMaxChoices('3-5')).toBeLessThanOrEqual(3));
  it('5-7: maxChoices <= 4', () => expect(getMaxChoices('5-7')).toBeLessThanOrEqual(4));
  it('8-10: planning tokens disabled', () => expect(isPlanningTokensEnabled('8-10')).toBe(false));
  it('11-13: planning tokens disabled', () => expect(isPlanningTokensEnabled('11-13')).toBe(false));
  it('14-17: planning tokens enabled', () => expect(isPlanningTokensEnabled('14-17')).toBe(true));

  it('3-5: questionFamily is puzzle', () => {
    expect(getDifficultyConfig('3-5').questionFamily).toBe('puzzle');
  });
  it('8-10: questionFamily is scenario', () => {
    expect(getDifficultyConfig('8-10').questionFamily).toBe('scenario');
  });
});

// ── Token Engine ──────────────────────────────────────────────────────────────
describe('tokenEngine', () => {
  it('starts with TOKEN_START tokens', () => {
    const b = createTokenBudget();
    expect(b.remaining).toBe(TOKEN_START);
    expect(b.spent).toBe(0);
    expect(b.max).toBe(TOKEN_MAX);
  });

  it('canSpend returns true when tokens available', () => {
    expect(canSpend(createTokenBudget(), 1)).toBe(true);
  });

  it('canSpend returns false when not enough tokens', () => {
    const b = { remaining: 0, spent: 5, max: TOKEN_MAX };
    expect(canSpend(b, 1)).toBe(false);
  });

  it('spendToken decrements remaining', () => {
    const b = spendToken(createTokenBudget(), 1);
    expect(b.remaining).toBe(TOKEN_START - 1);
    expect(b.spent).toBe(1);
  });

  it('spendToken does not go below 0', () => {
    let b = createTokenBudget();
    for (let i = 0; i < 10; i++) b = spendToken(b, 1);
    expect(b.remaining).toBeGreaterThanOrEqual(0);
  });

  it('earnToken uses Math.floor rounding (§3.5)', () => {
    // earnPotential=1, multiplier=1.5 → floor(1.5) = 1
    const b = earnToken(createTokenBudget(), 1, 1.5);
    expect(b.remaining).toBe(Math.min(TOKEN_START + 1, TOKEN_MAX));
    expect(MULTIPLIER_ROUNDING).toBe('floor');
  });

  it('earnToken caps at TOKEN_MAX', () => {
    const b = earnToken({ remaining: 9, spent: 1, max: TOKEN_MAX }, 5, 1);
    expect(b.remaining).toBe(TOKEN_MAX);
  });
});

