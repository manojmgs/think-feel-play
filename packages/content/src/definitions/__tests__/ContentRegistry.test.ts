import { describe, it, expect, beforeEach } from 'vitest';
import { ContentRegistry } from '../ContentRegistry';
import type { QuestionDefinition } from '../../types';

let counter = 0;
function makeQ(overrides: Partial<QuestionDefinition> = {}): QuestionDefinition {
  counter++;
  return {
    id: `q-${counter}`,
    version: 1,
    source: 'static',
    pillar: 'EQ',
    subSkillId: 'eq-empathy-01',
    ageBand: '5-7',
    difficulty: 'easy',
    questionType: 'consequence',
    scenario: { title: `T${counter}`, description: `D${counter}` },
    choices: [
      { id: 'c1', action: 'A', consequence: { immediate: 'I' }, qualityRank: 0 },
      { id: 'c2', action: 'B', consequence: { immediate: 'J' }, qualityRank: 1 },
    ],
    tags: ['test'],
    createdBy: 'system',
    createdAt: Date.now(),
    ...overrides,
  };
}

describe('ContentRegistry', () => {
  let registry: ContentRegistry;

  beforeEach(() => {
    counter = 0;
    registry = new ContentRegistry();
  });

  it('add() + getById() round-trip', () => {
    const q = makeQ({ id: 'unique-1' });
    registry.add(q);
    expect(registry.getById('unique-1')).toEqual(q);
  });

  it('findOne() with subSkillId + difficulty uses index', () => {
    registry.add(makeQ({ subSkillId: 'logic-01', difficulty: 'hard' }));
    registry.add(makeQ({ subSkillId: 'eq-01', difficulty: 'easy' }));

    const result = registry.findOne({ subSkillId: 'logic-01', difficulty: 'hard' });
    expect(result).not.toBeNull();
    expect(result!.subSkillId).toBe('logic-01');
    expect(result!.difficulty).toBe('hard');
  });

  it('find() filters by pillar, questionType, source, ageBand', () => {
    registry.addBatch([
      makeQ({ pillar: 'EQ', questionType: 'consequence', source: 'static', ageBand: '5-7' }),
      makeQ({ pillar: 'LOGIC', questionType: 'sorting', source: 'teacher', ageBand: '8-10' }),
      makeQ({ pillar: 'EQ', questionType: 'scenario', source: 'static', ageBand: '5-7' }),
    ]);

    expect(registry.find({ pillar: 'EQ' })).toHaveLength(2);
    expect(registry.find({ questionType: 'sorting' })).toHaveLength(1);
    expect(registry.find({ source: 'teacher' })).toHaveLength(1);
    expect(registry.find({ ageBand: '8-10' })).toHaveLength(1);
  });

  it('excludeIds filtering works', () => {
    const q1 = makeQ({ id: 'keep' });
    const q2 = makeQ({ id: 'skip' });
    registry.addBatch([q1, q2]);

    const results = registry.find({ excludeIds: ['skip'] });
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('keep');
  });

  it('addBatch() + size', () => {
    registry.addBatch([makeQ(), makeQ(), makeQ()]);
    expect(registry.size).toBe(3);
  });

  it('clear() empties everything', () => {
    registry.addBatch([makeQ(), makeQ()]);
    expect(registry.size).toBe(2);
    registry.clear();
    expect(registry.size).toBe(0);
    expect(registry.getById('q-1')).toBeNull();
  });

  it('throws on invalid question when validateOnAdd is true', () => {
    const validated = new ContentRegistry({ validateOnAdd: true });
    const invalid = { ...makeQ(), id: '' }; // empty id fails Zod
    expect(() => validated.add(invalid as any)).toThrow('[ContentRegistry] Invalid question');
  });

  it('allows per-call validate override', () => {
    // Registry without validation by default
    const q = makeQ();
    const bad = { ...q, id: '' };
    // Should throw when validate=true passed explicitly
    expect(() => registry.add(bad as any, true)).toThrow('[ContentRegistry] Invalid question');
  });
});

