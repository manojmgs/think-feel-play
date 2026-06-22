/**
 * Logic Detectives — State Transitions Integration Tests
 *
 * TEST_BIBLE Rule 2: Simulate full journey for ages 4, 6, 9, 12, 16.
 * TEST_BIBLE Rule 7: State survives JSON round-trip.
 * Covers: age gate → difficulty config → question family → token budget (for 14+).
 */
import { describe, it, expect } from 'vitest';
import {
  isLevelAllowed,
  getLogicLevel,
  getAgeBand,
  getDifficultyConfig,
  isPlanningTokensEnabled,
  createTokenBudget,
  spendToken,
  earnToken,
  createInitialReflectionState,
  advanceReflection,
  isGateComplete,
  shouldTriggerGate,
  createInitialCycleState,
  advanceCycle,
} from '../engine';
import { logicPuzzlesAge3to5 } from '../data/puzzlesAge3to5';
import { logicScenariosAge8to10 } from '../data/scenariosAge8to10';
import { logicScenariosAge14to17 } from '../data/scenariosAge14to17';

// ── Helper: simulate a full session for a given age ───────────────────────────
function simulateSession(playerAge: number) {
  const level = getLogicLevel(playerAge);
  const ageBand = getAgeBand(playerAge);
  const config = getDifficultyConfig(ageBand);
  const tokens = isPlanningTokensEnabled(ageBand) ? createTokenBudget() : null;
  const reflection = createInitialReflectionState();
  const cycle = createInitialCycleState();
  return { level, ageBand, config, tokens, reflection, cycle };
}

// ── Age 4 (level 0, 3-5 band) ────────────────────────────────────────────────
describe('Journey: age 4 (Tiny Explorer)', () => {
  it('gets level 0', () => expect(simulateSession(4).level).toBe(0));
  it('gets 3-5 band', () => expect(simulateSession(4).ageBand).toBe('3-5'));
  it('question family is puzzle', () => expect(simulateSession(4).config.questionFamily).toBe('puzzle'));
  it('max 3 choices', () => expect(simulateSession(4).config.maxChoices).toBeLessThanOrEqual(3));
  it('TTS auto-play', () => expect(simulateSession(4).config.ttsMode).toBe('auto'));
  it('no tokens', () => expect(simulateSession(4).tokens).toBeNull());
  it('level 2 is LOCKED for age 4', () => expect(isLevelAllowed(2, 4)).toBe(false));
  it('has puzzle questions for 3-5', () => expect(logicPuzzlesAge3to5.length).toBeGreaterThan(0));
});

// ── Age 6 (level 1, 5-7 band) ────────────────────────────────────────────────
describe('Journey: age 6 (Early Explorer)', () => {
  it('gets level 1', () => expect(simulateSession(6).level).toBe(1));
  it('gets 5-7 band', () => expect(simulateSession(6).ageBand).toBe('5-7'));
  it('question family is puzzle', () => expect(simulateSession(6).config.questionFamily).toBe('puzzle'));
  it('max 4 choices', () => expect(simulateSession(6).config.maxChoices).toBeLessThanOrEqual(4));
  it('level 2 is LOCKED for age 6', () => expect(isLevelAllowed(2, 6)).toBe(false));
  it('level 1 is ALLOWED for age 6', () => expect(isLevelAllowed(1, 6)).toBe(true));
});

// ── Age 9 (level 2, 8-10 band) ───────────────────────────────────────────────
describe('Journey: age 9 (Young Thinker)', () => {
  it('gets level 2', () => expect(simulateSession(9).level).toBe(2));
  it('gets 8-10 band', () => expect(simulateSession(9).ageBand).toBe('8-10'));
  it('question family is scenario', () => expect(simulateSession(9).config.questionFamily).toBe('scenario'));
  it('TTS on-demand', () => expect(simulateSession(9).config.ttsMode).toBe('on-demand'));

  it('reflection gate fires on attempt 4', () => {
    expect(shouldTriggerGate(3)).toBe(false);
    expect(shouldTriggerGate(4)).toBe(true);
  });

  it('scenario chain: step1 → step2 → step3 present', () => {
    const q = logicScenariosAge8to10[0];
    const choice = q.choices[0];
    expect(choice.attemptResult.step1).toBeDefined();
    expect(choice.attemptResult.step2).toBeDefined();
    expect(choice.attemptResult.step3).toBeDefined();
  });

  it('no tokens for age 9', () => expect(simulateSession(9).tokens).toBeNull());
});

// ── Age 12 (level 3, 11-13 band) ─────────────────────────────────────────────
describe('Journey: age 12 (Preteen)', () => {
  it('gets level 3', () => expect(simulateSession(12).level).toBe(3));
  it('gets 11-13 band', () => expect(simulateSession(12).ageBand).toBe('11-13'));
  it('question family is scenario', () => expect(simulateSession(12).config.questionFamily).toBe('scenario'));
  it('no tokens (11-13 band)', () => expect(simulateSession(12).tokens).toBeNull());
  it('level 4 is LOCKED for age 12', () => expect(isLevelAllowed(4, 12)).toBe(false));
});

// ── Age 16 (level 4, 14-17 band) ─────────────────────────────────────────────
describe('Journey: age 16 (Teen)', () => {
  it('gets level 4', () => expect(simulateSession(16).level).toBe(4));
  it('gets 14-17 band', () => expect(simulateSession(16).ageBand).toBe('14-17'));
  it('tokens enabled', () => expect(simulateSession(16).tokens).not.toBeNull());
  it('postSolutionAnalysis available', () => {
    expect(simulateSession(16).config.enablePostSolutionAnalysis).toBe(true);
  });

  it('token flow: start=5, spend 1, remaining=4', () => {
    let b = createTokenBudget();
    b = spendToken(b, 1);
    expect(b.remaining).toBe(4);
    expect(b.spent).toBe(1);
  });

  it('token earn floors correctly (§3.5)', () => {
    const b = earnToken(createTokenBudget(), 1, 1.9); // floor(1.9) = 1
    expect(b.remaining).toBe(6);
  });

  it('14-17 scenario has postSolutionAnalysis', () => {
    const q = logicScenariosAge14to17.find(q => q.postSolutionAnalysis);
    expect(q).toBeDefined();
    expect(q!.postSolutionAnalysis!.summary).toBeTruthy();
  });
});

// ── Full reflection gate journey ─────────────────────────────────────────────
describe('Reflection gate — full journey (age 9)', () => {
  it('completes after 5 advances', () => {
    let state = createInitialReflectionState();
    const steps = ['notice', 'explain', 'fix_attempt', 'transfer', 'complete'];
    steps.forEach(expected => {
      state = advanceReflection(state);
      expect(state).toBe(expected);
    });
    expect(isGateComplete(state)).toBe(true);
  });
});

// ── Learning cycle journey ────────────────────────────────────────────────────
describe('Learning cycle — concept → progress', () => {
  it('traverses all 5 phases', () => {
    const expected = ['evaluate', 'reflect', 'reinforce', 'progress'];
    let phase = createInitialCycleState();
    expected.forEach(e => {
      phase = advanceCycle(phase);
      expect(phase).toBe(e);
    });
  });
});

// ── State JSON round-trip (TEST_BIBLE Rule 7) ─────────────────────────────────
describe('JSON round-trip', () => {
  it('token budget survives serialization', () => {
    const budget = spendToken(createTokenBudget(), 2);
    const restored = JSON.parse(JSON.stringify(budget));
    expect(restored.remaining).toBe(budget.remaining);
    expect(restored.spent).toBe(budget.spent);
  });

  it('reflection state survives serialization', () => {
    let state = createInitialReflectionState();
    state = advanceReflection(state);
    const serialized = JSON.stringify({ reflectionState: state });
    const parsed = JSON.parse(serialized);
    expect(parsed.reflectionState).toBe('notice');
    expect(advanceReflection(parsed.reflectionState)).toBe('explain');
  });
});

