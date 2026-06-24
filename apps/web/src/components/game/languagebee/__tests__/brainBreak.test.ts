// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  shouldOfferBrainBreak,
  BRAIN_BREAK_MIN_STRUGGLES,
  BRAIN_BREAK_STRUGGLE_RATIO,
} from '../engine/brainBreak';

describe('shouldOfferBrainBreak — Emotional-Safety trigger (§19 / Pillar 8)', () => {
  it('never triggers on an empty session', () => {
    expect(shouldOfferBrainBreak([])).toBe(false);
  });

  it('never triggers after a smooth session (all best quality)', () => {
    expect(shouldOfferBrainBreak([0, 0, 0, 0])).toBe(false);
  });

  it('does not trigger below the absolute struggle floor, even at 100% ratio', () => {
    // 2 struggles only — below BRAIN_BREAK_MIN_STRUGGLES (3).
    expect(BRAIN_BREAK_MIN_STRUGGLES).toBe(3);
    expect(shouldOfferBrainBreak([3, 3])).toBe(false);
  });

  it('does not trigger when struggles are below the ratio, even past the floor', () => {
    // 3 struggles but only 3/8 = 0.375 < 0.5.
    expect(BRAIN_BREAK_STRUGGLE_RATIO).toBe(0.5);
    expect(shouldOfferBrainBreak([3, 3, 3, 0, 0, 0, 0, 0])).toBe(false);
  });

  it('triggers when the child clearly struggled (≥ floor AND ≥ ratio)', () => {
    expect(shouldOfferBrainBreak([3, 3, 3])).toBe(true);
    expect(shouldOfferBrainBreak([3, 3, 3, 0, 1, 2])).toBe(true);
  });

  it('only counts qualityRank 3 (needs-scaffolding), not partial misses', () => {
    // Plenty of rank-2 misses but only 1 true struggle → no break.
    expect(shouldOfferBrainBreak([2, 2, 2, 2, 3])).toBe(false);
  });
});
