import { describe, expect, it } from 'vitest';
import {
  createLearningCycleContext,
  DEFAULT_MASTERY_STREAK,
  DEFAULT_REINFORCE_TARGET,
  PHASE_LABELS,
  reduceLearningCycle,
} from '../engine/learningCycle';
import type { LearningCycleContext } from '../types/core';

// ─── helpers ─────────────────────────────────────────────────────────────────

function makeCtx(overrides?: Partial<LearningCycleContext>): LearningCycleContext {
  return {
    ...createLearningCycleContext('L9-C1', 'seconds-read-advanced'),
    ...overrides,
  };
}

// ─── initial state ────────────────────────────────────────────────────────────

describe('learningCycle — initial state', () => {
  it('starts in concept phase', () => {
    const ctx = createLearningCycleContext('L9-C1', 'seconds-read-advanced');
    expect(ctx.phase).toBe('concept');
    expect(ctx.conceptSeen).toBe(false);
    expect(ctx.evaluateStreak).toBe(0);
    expect(ctx.reinforceCorrect).toBe(0);
    expect(ctx.reinforceTarget).toBe(DEFAULT_REINFORCE_TARGET);
    expect(ctx.masteryStreak).toBe(DEFAULT_MASTERY_STREAK);
  });
});

// ─── concept → evaluate ───────────────────────────────────────────────────────

describe('learningCycle — concept phase', () => {
  it('CONCEPT_SEEN transitions concept → evaluate', () => {
    const ctx = makeCtx({ phase: 'concept' });
    const { context } = reduceLearningCycle(ctx, { type: 'CONCEPT_SEEN' });
    expect(context.phase).toBe('evaluate');
    expect(context.conceptSeen).toBe(true);
  });

  it('unrelated events do not change phase', () => {
    const ctx = makeCtx({ phase: 'concept' });
    const { context } = reduceLearningCycle(ctx, { type: 'EVALUATE_CORRECT' });
    expect(context.phase).toBe('concept');
  });
});

// ─── evaluate phase ───────────────────────────────────────────────────────────

describe('learningCycle — evaluate phase', () => {
  it('EVALUATE_CORRECT increments streak', () => {
    const ctx = makeCtx({ phase: 'evaluate', evaluateStreak: 1 });
    const { context } = reduceLearningCycle(ctx, { type: 'EVALUATE_CORRECT' });
    expect(context.evaluateStreak).toBe(2);
    expect(context.phase).toBe('evaluate'); // not yet at masteryStreak
  });

  it('mastery streak triggers evaluate → progress (bypasses reinforce)', () => {
    const ctx = makeCtx({ phase: 'evaluate', evaluateStreak: DEFAULT_MASTERY_STREAK - 1 });
    const { context, sideEffects } = reduceLearningCycle(ctx, { type: 'EVALUATE_CORRECT' });
    expect(context.phase).toBe('progress');
    expect(sideEffects.some((e) => e.type === 'SHOW_CELEBRATION')).toBe(true);
    expect(sideEffects.some((e) => e.type === 'PLAY_SOUND' && e.sound === 'mastery')).toBe(true);
  });

  it('EVALUATE_INCORRECT resets streak and transitions evaluate → reflect', () => {
    const ctx = makeCtx({ phase: 'evaluate', evaluateStreak: 2 });
    const { context, sideEffects } = reduceLearningCycle(ctx, {
      type: 'EVALUATE_INCORRECT',
      errorSubType: 'second_off_by_5',
    });
    expect(context.phase).toBe('reflect');
    expect(context.evaluateStreak).toBe(0);
    expect(sideEffects.some((e) => e.type === 'SHOW_HINT')).toBe(true);
    expect(sideEffects.some((e) => e.type === 'PLAY_SOUND' && e.sound === 'wrong')).toBe(true);
  });
});

// ─── reflect → reinforce ──────────────────────────────────────────────────────

describe('learningCycle — reflect phase', () => {
  it('REFLECTION_COMPLETE transitions reflect → reinforce', () => {
    const ctx = makeCtx({ phase: 'reflect' });
    const { context } = reduceLearningCycle(ctx, { type: 'REFLECTION_COMPLETE' });
    expect(context.phase).toBe('reinforce');
    expect(context.reinforceCorrect).toBe(0);
  });
});

// ─── reinforce phase ──────────────────────────────────────────────────────────

describe('learningCycle — reinforce phase', () => {
  it('REINFORCE_CORRECT increments counter', () => {
    const ctx = makeCtx({ phase: 'reinforce', reinforceCorrect: 0, reinforceTarget: 2 });
    const { context } = reduceLearningCycle(ctx, { type: 'REINFORCE_CORRECT' });
    expect(context.reinforceCorrect).toBe(1);
    expect(context.phase).toBe('reinforce'); // not yet at target
  });

  it('reaching reinforceTarget transitions reinforce → progress', () => {
    const ctx = makeCtx({ phase: 'reinforce', reinforceCorrect: 1, reinforceTarget: 2 });
    const { context, sideEffects } = reduceLearningCycle(ctx, { type: 'REINFORCE_CORRECT' });
    expect(context.phase).toBe('progress');
    expect(sideEffects.some((e) => e.type === 'SHOW_CELEBRATION')).toBe(true);
    expect(sideEffects.some((e) => e.type === 'PLAY_SOUND' && e.sound === 'progress')).toBe(true);
  });

  it('REINFORCE_INCORRECT loops back reinforce → reflect', () => {
    const ctx = makeCtx({ phase: 'reinforce', reinforceCorrect: 1, reinforceTarget: 2 });
    const { context, sideEffects } = reduceLearningCycle(ctx, { type: 'REINFORCE_INCORRECT' });
    expect(context.phase).toBe('reflect');
    expect(context.reinforceCorrect).toBe(0); // reset
    expect(sideEffects.some((e) => e.type === 'PLAY_SOUND' && e.sound === 'wrong')).toBe(true);
  });
});

// ─── progress phase ───────────────────────────────────────────────────────────

describe('learningCycle — progress phase', () => {
  it('PROGRESS_ACKNOWLEDGED emits ADVANCE_LEVEL and resets to concept', () => {
    const ctx = makeCtx({ phase: 'progress' });
    const { context, sideEffects } = reduceLearningCycle(ctx, { type: 'PROGRESS_ACKNOWLEDGED' });
    expect(context.phase).toBe('concept');
    expect(sideEffects.some((e) => e.type === 'ADVANCE_LEVEL')).toBe(true);
  });
});

// ─── RESET ────────────────────────────────────────────────────────────────────

describe('learningCycle — RESET', () => {
  it('RESET from any phase returns to concept with cleared counters', () => {
    for (const phase of ['evaluate', 'reflect', 'reinforce', 'progress'] as const) {
      const ctx = makeCtx({ phase, evaluateStreak: 5, reinforceCorrect: 2 });
      const { context } = reduceLearningCycle(ctx, { type: 'RESET' });
      expect(context.phase).toBe('concept');
      expect(context.evaluateStreak).toBe(0);
      expect(context.reinforceCorrect).toBe(0);
    }
  });
});

// ─── PHASE_LABELS ────────────────────────────────────────────────────────────

describe('learningCycle — PHASE_LABELS', () => {
  it('all phases have EN and HI labels', () => {
    for (const label of Object.values(PHASE_LABELS)) {
      expect(typeof label.en).toBe('string');
      expect(typeof label.hi).toBe('string');
      expect(label.en.length).toBeGreaterThan(0);
      expect(label.hi.length).toBeGreaterThan(0);
    }
  });
});

