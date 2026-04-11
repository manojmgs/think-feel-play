import { describe, it, expect } from 'vitest';
import { AdaptiveEngine } from '../AdaptiveEngine';
import type { AdaptiveInput, SkillMastery, SkillState, UserState, SessionContext, HistoryEntry } from '../types';

// ── Helpers ──

function makeUser(overrides: Partial<UserState> = {}): UserState {
  return {
    profileId: 'p1', age: 6, ageGroup: '5-7',
    totalSessionsCompleted: 3, avgSessionDurationMs: 300_000,
    preferredDifficulty: 'easy', ...overrides,
  };
}

function makeMastery(id: string, overrides: Partial<SkillMastery> = {}): SkillMastery {
  return {
    skillId: 'eq', subSkillId: id, mastery: 'learning',
    accuracy: 0.6, totalAttempts: 5, consecutiveCorrect: 2,
    lastPracticedAt: Date.now() - 3600_000, lastDifficulty: 'easy',
    ...overrides,
  };
}

function makeInput(overrides: Partial<AdaptiveInput> = {}): AdaptiveInput {
  const map = new Map<string, SkillMastery>([
    ['s1', makeMastery('s1')],
    ['s2', makeMastery('s2', { accuracy: 0.4, mastery: 'novice' })],
  ]);
  return {
    user: overrides.user ?? makeUser(),
    skills: overrides.skills ?? { masteryMap: map, weakSkills: ['s2'], strongSkills: [] },
    session: overrides.session ?? {
      moduleId: 'think-feel', questionsAnswered: 0, questionsCorrect: 0,
      currentDifficulty: 'easy', elapsedMs: 0, skillsCoveredThisSession: [],
    },
    history: overrides.history ?? [],
  };
}

// ── Tests ──

describe('AdaptiveEngine.decide()', () => {
  const engine = new AdaptiveEngine();

  it('returns spacing strategy when mastered skill is overdue', () => {
    const overdueMastery = makeMastery('s1', {
      mastery: 'mastered',
      consecutiveCorrect: 0,          // min interval = 60s * 2^0 = 60s
      lastPracticedAt: Date.now() - 120_000, // 2 min ago, well past 60s
    });
    const map = new Map([['s1', overdueMastery]]);
    const input = makeInput({
      skills: { masteryMap: map, weakSkills: [], strongSkills: ['s1'] },
    });

    const decision = engine.decide(input);
    expect(decision.strategy).toBe('spacing');
    expect(decision.nextSubSkillId).toBe('s1');
    expect(decision.spacingApplied).toBe(true);
  });

  it('returns weakness-first strategy when weak skills exist and no spacing due', () => {
    // No mastered skills → spacing won't trigger
    const input = makeInput();
    const decision = engine.decide(input);
    expect(decision.strategy).toBe('weakness-first');
    expect(decision.nextSubSkillId).toBe('s2'); // the weak skill
  });

  it('returns coverage strategy when skills are uncovered and weakness already covered', () => {
    const input = makeInput({
      skills: {
        masteryMap: new Map([
          ['s1', makeMastery('s1')],
          ['s2', makeMastery('s2')],
        ]),
        weakSkills: [],      // no weak skills → skip weakness-first
        strongSkills: [],
      },
      session: {
        moduleId: 'think-feel', questionsAnswered: 0, questionsCorrect: 0,
        currentDifficulty: 'easy', elapsedMs: 0,
        skillsCoveredThisSession: [],  // none covered yet
      },
    });

    const decision = engine.decide(input);
    expect(decision.strategy).toBe('coverage');
  });

  it('returns zpd strategy as fallback when all others are exhausted', () => {
    const input = makeInput({
      skills: {
        masteryMap: new Map([['s1', makeMastery('s1')]]),
        weakSkills: [],
        strongSkills: [],
      },
      session: {
        moduleId: 'think-feel', questionsAnswered: 0, questionsCorrect: 0,
        currentDifficulty: 'easy', elapsedMs: 0,
        skillsCoveredThisSession: ['s1'], // all covered
      },
    });

    const decision = engine.decide(input);
    expect(decision.strategy).toBe('zpd');
  });

  it('rotates question types based on questionsAnswered', () => {
    const types = ['consequence', 'scenario', 'sorting', 'matching', 'open-ended'];
    for (let i = 0; i < 5; i++) {
      const input = makeInput({
        skills: {
          masteryMap: new Map([['s1', makeMastery('s1')]]),
          weakSkills: [],
          strongSkills: [],
        },
        session: {
          moduleId: 'think-feel', questionsAnswered: i, questionsCorrect: 0,
          currentDifficulty: 'easy', elapsedMs: 0,
          skillsCoveredThisSession: ['s1'],
        },
      });
      const decision = engine.decide(input);
      expect(decision.questionType).toBe(types[i % 5]);
    }
  });
});

