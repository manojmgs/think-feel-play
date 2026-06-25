/**
 * Mission Engine — Unit Tests
 *
 * Tests validation, pool execution, composition checks.
 */

import { describe, it, expect } from 'vitest';
import { MissionValidator } from '../MissionValidator';
import { MissionEngine } from '../MissionEngine';
import type { MissionSpec } from '../types';
import type { IMissionContentPool } from '../MissionEngine';

function makeMission(overrides: Partial<MissionSpec> = {}): MissionSpec {
  return {
    id: 'mission-1',
    moduleId: 'think-feel',
    story: { title: 'Jungle Adventure', narrative: 'Help the monkey find friends.', theme: 'jungle-adventure' },
    constraints: {
      ageBand: '6-7',
      requiredBloomLevels: ['REMEMBER', 'UNDERSTAND'],
      maxChoices: 3,
      minDistinctBloomPerSet: 2,
      minDistinctCompetenciesPerSet: 2,
    },
    skillMapping: {
      pillar: 'EQ',
      subSkillIds: ['EQ_EMPATHY'],
      cognitiveObjective: 'Recognize and understand emotions in social situations.',
    },
    difficulty: { level: 'easy', progressionCurve: 'ascending', isClimaxSet: false },
    source: 'system',
    createdAt: Date.now(),
    targetSetIndex: 0,
    ...overrides,
  };
}

class FakeContentPool implements IMissionContentPool {
  constructor(private count: number = 5) {}
  findMatchingQuestions(): readonly string[] {
    return Array.from({ length: this.count }, (_, i) => `q-${i}`);
  }
}

describe('MissionValidator', () => {
  const validator = new MissionValidator();

  it('validates a correct mission spec', () => {
    const result = validator.validate(makeMission());
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects invalid Bloom level for age band', () => {
    const result = validator.validate(makeMission({
      constraints: { ...makeMission().constraints, requiredBloomLevels: ['ANALYZE'] },
    }));
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'constraints.requiredBloomLevels')).toBe(true);
  });

  it('rejects maxChoices exceeding WM limit', () => {
    const result = validator.validate(makeMission({
      constraints: { ...makeMission().constraints, ageBand: '3-5', maxChoices: 5 },
    }));
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'constraints.maxChoices')).toBe(true);
  });

  it('rejects empty sub-skills', () => {
    const result = validator.validate(makeMission({
      skillMapping: { ...makeMission().skillMapping, subSkillIds: [] },
    }));
    expect(result.valid).toBe(false);
  });

  it('rejects minDistinctCompetenciesPerSet < 2', () => {
    const result = validator.validate(makeMission({
      constraints: { ...makeMission().constraints, minDistinctCompetenciesPerSet: 1 },
    }));
    expect(result.valid).toBe(false);
  });

  it('rejects climax set not at index 5', () => {
    const result = validator.validate(makeMission({
      difficulty: { ...makeMission().difficulty, isClimaxSet: true },
      targetSetIndex: 3,
    }));
    expect(result.valid).toBe(false);
  });

  it('allows climax set at index 5', () => {
    const result = validator.validate(makeMission({
      difficulty: { ...makeMission().difficulty, isClimaxSet: true },
      targetSetIndex: 5,
    }));
    expect(result.valid).toBe(true);
  });

  it('warns on too many sub-skills', () => {
    const result = validator.validate(makeMission({
      skillMapping: { ...makeMission().skillMapping, subSkillIds: ['a', 'b', 'c', 'd'] },
    }));
    expect(result.warnings.length).toBeGreaterThan(0);
  });
});

describe('MissionEngine', () => {
  const engine = new MissionEngine();

  it('succeeds with valid mission + pool with enough questions', () => {
    const result = engine.executeFromPool(makeMission(), new FakeContentPool(5));
    expect(result.success).toBe(true);
    expect(result.questionSet).not.toBeNull();
    expect(result.questionSet!.questionIds).toHaveLength(5);
    expect(result.questionSet!.moduleId).toBe('think-feel');
  });

  it('fails when pool has insufficient questions', () => {
    const result = engine.executeFromPool(makeMission(), new FakeContentPool(3));
    expect(result.success).toBe(false);
    expect(result.notes.some((n) => n.includes('Insufficient'))).toBe(true);
  });

  it('fails on invalid mission spec', () => {
    const result = engine.executeFromPool(
      makeMission({ constraints: { ...makeMission().constraints, requiredBloomLevels: ['CREATE'] } }),
      new FakeContentPool(5),
    );
    expect(result.success).toBe(false);
    expect(result.notes.some((n) => n.includes('rejected'))).toBe(true);
  });

  it('validateOnly returns result without generating', () => {
    const result = engine.validateOnly(makeMission());
    expect(result.valid).toBe(true);
  });

  it('assembled set has correct ID format', () => {
    const result = engine.executeFromPool(makeMission(), new FakeContentPool(5));
    expect(result.questionSet!.id).toBe('think-feel:EQ_EMPATHY:6-7:0');
  });
});

