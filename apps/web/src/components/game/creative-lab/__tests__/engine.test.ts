/**
 * Creative Lab — Engine tests (Rule 4: qualityRank, never isCorrect).
 */
import { describe, expect, it } from 'vitest';
import { parseIdeas, scoreDeterministicFloor } from '../engine/scoring';

describe('parseIdeas', () => {
  it('returns [] for empty input', () => {
    expect(parseIdeas('')).toEqual([]);
  });
  it('splits on newlines, commas, and semicolons', () => {
    expect(parseIdeas('a\nb,c;d')).toEqual(['a', 'b', 'c', 'd']);
  });
  it('trims whitespace and removes empties', () => {
    expect(parseIdeas(' a , , b ')).toEqual(['a', 'b']);
  });
});

describe('scoreDeterministicFloor', () => {
  it('returns qualityRank 3 when no ideas (needs scaffolding)', () => {
    expect(scoreDeterministicFloor([]).qualityRank).toBe(3);
  });
  it('returns qualityRank 0 when 5+ ideas (excellent)', () => {
    const score = scoreDeterministicFloor(['a', 'b', 'c', 'd', 'e']);
    expect(score.qualityRank).toBe(0);
    expect(score.fluency).toBe(5);
  });
  it('counts distinct first-words as flexibility', () => {
    const score = scoreDeterministicFloor(['cat run', 'cat jump', 'dog walk']);
    expect(score.flexibility).toBe(2);
  });
  it('never returns isCorrect (Rule 4)', () => {
    const score = scoreDeterministicFloor(['a']);
    expect(score).not.toHaveProperty('isCorrect');
  });
});

