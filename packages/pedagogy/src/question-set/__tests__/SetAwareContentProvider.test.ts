/**
 * SetAwareContentProvider — Unit Tests
 *
 * Tests the decorator that constrains content delivery to the active question set.
 * Verifies backward compatibility when no set is active.
 *
 * @see TEST_BIBLE §3
 */

import { describe, it, expect, vi } from 'vitest';
import { SetAwareContentProvider } from '../SetAwareContentProvider';
import type { IContentProvider, QuestionContent } from '../../session-engine/types';
import type { QuestionSetDefinition, SetProgress } from '../types';
import { generateSetId, createInitialSetProgress } from '../types';

// ── Mocks ─────────────────────────────────────────────────────────────────────

function makeContent(id: string): QuestionContent {
  return {
    id,
    scenario: { text: `Scenario for ${id}` },
    choices: [{ id: 'a', action: 'Do something' }],
  };
}

class FakeContentProvider implements IContentProvider {
  private questions: Map<string, QuestionContent>;

  constructor(ids: string[]) {
    this.questions = new Map(ids.map(id => [id, makeContent(id)]));
  }

  getQuestion(
    _subSkillId: string,
    _difficulty: string,
    _questionType: string,
    excludeIds: readonly string[],
  ): QuestionContent | null {
    for (const [id, content] of this.questions) {
      if (!excludeIds.includes(id)) return content;
    }
    return null;
  }
}

function makeSet(questionIds: string[]): QuestionSetDefinition {
  return {
    id: generateSetId('test', 'SKILL_A', '3-5', 0),
    moduleId: 'test',
    subSkillId: 'SKILL_A',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 0,
    theme: 'Test Theme',
    cognitiveObjective: 'Test objective',
    questionIds,
    pedagogyTags: ['test'],
  };
}

// ── Tests ────────────────────────────────────────────────────────────────��────

describe('SetAwareContentProvider', () => {
  const questionIds = ['q1', 'q2', 'q3', 'q4', 'q5'];
  const set = makeSet(questionIds);
  const allIds = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'];
  const inner = new FakeContentProvider(allIds);

  it('falls back to inner provider when no set is active', () => {
    const provider = new SetAwareContentProvider(inner);
    const result = provider.getQuestion('SKILL_A', 'easy', 'scenario', []);
    expect(result).not.toBeNull();
  });

  it('constrains to set when activated', () => {
    const provider = new SetAwareContentProvider(inner);
    const progress = createInitialSetProgress(set.id, 'child-1', 'test');
    provider.activateSet(set, progress);

    const result = provider.getQuestion('SKILL_A', 'easy', 'scenario', []);
    expect(result).not.toBeNull();
  });

  it('respects excludeIds from SessionEngine', () => {
    const provider = new SetAwareContentProvider(inner);
    const progress: SetProgress = {
      ...createInitialSetProgress(set.id, 'child-1', 'test'),
    };
    provider.activateSet(set, progress);

    // Exclude q1 — should skip to q2
    const result = provider.getQuestion('SKILL_A', 'easy', 'scenario', ['q1']);
    // The next question ID from the set is q1, but it's excluded → null
    // because the decorator returns null if nextId is excluded
    expect(result).toBeNull();
  });

  it('returns null when set is exhausted', () => {
    const provider = new SetAwareContentProvider(inner);
    const progress: SetProgress = {
      ...createInitialSetProgress(set.id, 'child-1', 'test'),
      attemptedQuestionIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
      currentIndex: 5,
      status: 'completed',
    };
    provider.activateSet(set, progress);

    const result = provider.getQuestion('SKILL_A', 'easy', 'scenario', []);
    expect(result).toBeNull();
  });

  it('isSetComplete returns true after all questions', () => {
    const provider = new SetAwareContentProvider(inner);
    const progress: SetProgress = {
      ...createInitialSetProgress(set.id, 'child-1', 'test'),
      attemptedQuestionIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
    };
    provider.activateSet(set, progress);
    expect(provider.isSetComplete()).toBe(true);
  });

  it('isSetComplete returns false when questions remain', () => {
    const provider = new SetAwareContentProvider(inner);
    const progress: SetProgress = {
      ...createInitialSetProgress(set.id, 'child-1', 'test'),
      attemptedQuestionIds: ['q1', 'q2'],
    };
    provider.activateSet(set, progress);
    expect(provider.isSetComplete()).toBe(false);
  });

  it('getRemainingInSet returns correct count', () => {
    const provider = new SetAwareContentProvider(inner);
    const progress: SetProgress = {
      ...createInitialSetProgress(set.id, 'child-1', 'test'),
      attemptedQuestionIds: ['q1', 'q2', 'q3'],
    };
    provider.activateSet(set, progress);
    expect(provider.getRemainingInSet()).toBe(2);
  });

  it('deactivateSet restores fallback behavior', () => {
    const provider = new SetAwareContentProvider(inner);
    const progress = createInitialSetProgress(set.id, 'child-1', 'test');
    provider.activateSet(set, progress);
    provider.deactivateSet();

    expect(provider.getActiveSet()).toBeNull();
    const result = provider.getQuestion('SKILL_A', 'easy', 'scenario', []);
    expect(result).not.toBeNull();
  });
});

