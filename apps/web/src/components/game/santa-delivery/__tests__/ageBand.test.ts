/**
 * Santa's Delivery — Age-band compliance tests.
 *
 * TEST_BIBLE Rule 1: Piaget boundary tests at ages 4, 6, 9, 12, 16.
 * TEST_BIBLE Rule 6: choice-cap caps per age band
 *   • 3-5 → max 3 outgoing edges per node
 *   • 5-7 → max 4
 *   • 8-10 → max 6
 *   • 11+ → no hard cap
 */
import { describe, it, expect } from 'vitest';
import { ALL_LEVELS, getLevelById } from '../engine/levels';
import { isLevelAllowed, LEVEL_MIN_AGE } from '../engine/levelAgeGating';
import type { SantaAgeGroup } from '../types/core';

// ── isLevelAllowed boundary tests ───────────────────────────────────────────

describe('isLevelAllowed (Piaget boundaries)', () => {
  it('age 4: explorer (3-5) allowed, planner (5-7) blocked', () => {
    expect(isLevelAllowed('explorer-1', 4)).toBe(true);
    expect(isLevelAllowed('planner-1', 4)).toBe(false);
  });

  it('age 6: planner (5-7) allowed, strategist (8-10) blocked', () => {
    expect(isLevelAllowed('planner-1', 6)).toBe(true);
    expect(isLevelAllowed('strategist-1', 6)).toBe(false);
  });

  it('age 9: strategist (8-10) allowed, optimizer (11-13) blocked', () => {
    expect(isLevelAllowed('strategist-1', 9)).toBe(true);
    expect(isLevelAllowed('optimizer-1', 9)).toBe(false);
  });

  it('age 12: optimizer (11-13) allowed, master (14-17) blocked', () => {
    expect(isLevelAllowed('optimizer-1', 12)).toBe(true);
    expect(isLevelAllowed('master-1', 12)).toBe(false);
  });

  it('age 16: every level allowed', () => {
    ALL_LEVELS.forEach((l) => expect(isLevelAllowed(l.id, 16)).toBe(true));
  });

  it('unknown levelId fails closed', () => {
    expect(isLevelAllowed('does-not-exist', 99)).toBe(false);
  });

  it('LEVEL_MIN_AGE has an entry for every level', () => {
    ALL_LEVELS.forEach((l) =>
      expect(typeof LEVEL_MIN_AGE[l.id]).toBe('number'),
    );
  });
});

// ── Choice-cap (cognitive-load) per age band ────────────────────────────────

const MAX_DEGREE_BY_BAND: Readonly<Record<SantaAgeGroup, number>> = {
  '3-5': 3,
  '6-7': 4,
  '8-10': 6,
  '11-13': 8,
  '14-18': 99,
};

const outDegree = (levelId: string, nodeId: string): number => {
  const level = getLevelById(levelId)!;
  return level.edges.filter(
    (e) => (e.from === nodeId || e.to === nodeId) && e.type !== 'blocked',
  ).length;
};

describe('cognitive load: max outgoing edges per node respects age band', () => {
  ALL_LEVELS.forEach((level) => {
    const cap = MAX_DEGREE_BY_BAND[level.ageGroup];
    level.nodes.forEach((node) => {
      it(`${level.id}/${node.id} (${level.ageGroup}) ≤ ${cap} choices`, () => {
        expect(outDegree(level.id, node.id)).toBeLessThanOrEqual(cap);
      });
    });
  });
});

