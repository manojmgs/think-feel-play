import { describe, it, expect } from 'vitest';
import { shouldShowHanoiStuckHint } from '../engine/hintGate';
import type { HanoiHintGateContext } from '../types/core';

const BASE_CTX: HanoiHintGateContext = {
  profileId: 'test-profile',
  disks: 3,
  nowMs: Date.now(),
  moveCount: 5,
  optimalMoves: 7,
  msSinceLastValidMove: 10_000,
  invalidMoveStreak: 0,
};

describe('hintGate', () => {
  it('does not show hint under normal conditions', () => {
    const result = shouldShowHanoiStuckHint(BASE_CTX);
    expect(result.show).toBe(false);
  });

  it('shows hint after 3 invalid moves in a row', () => {
    const ctx = { ...BASE_CTX, invalidMoveStreak: 3 };
    const result = shouldShowHanoiStuckHint(ctx);
    expect(result.show).toBe(true);
    expect(result.reason).toBe('invalid-streak');
    expect(result.tier).toBe('nudge');
  });

  it('shows hint after 45s idle', () => {
    const ctx = { ...BASE_CTX, msSinceLastValidMove: 45_000 };
    const result = shouldShowHanoiStuckHint(ctx);
    expect(result.show).toBe(true);
    expect(result.reason).toBe('idle');
  });

  it('shows hint when moves far exceed optimal', () => {
    const ctx = { ...BASE_CTX, moveCount: 15, optimalMoves: 7 };
    const result = shouldShowHanoiStuckHint(ctx);
    expect(result.show).toBe(true);
    expect(result.reason).toBe('moves-high');
    expect(result.tier).toBe('show-targets');
  });

  it('does not trigger moves-high for low move counts', () => {
    const ctx = { ...BASE_CTX, moveCount: 6, optimalMoves: 3 };
    const result = shouldShowHanoiStuckHint(ctx);
    // ratio is 2.0 but moveCount < 8
    expect(result.show).toBe(false);
  });
});

