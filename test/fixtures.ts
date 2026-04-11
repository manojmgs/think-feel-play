/**
 * Test Fixtures — Shared across all package tests.
 *
 * Provides factory functions for creating valid domain objects.
 * All factories return objects that pass Zod validation.
 */

import type { QuestionDefinition, QuestionChoice } from '../../packages/content/src/types';
import type { SkillMastery, HistoryEntry, AdaptiveInput, UserState, SkillState, SessionContext } from '../../packages/pedagogy/src/adaptive-engine/types';
import type { DifficultyLevel } from '../../packages/pedagogy/src/types/ruleEngine';

let questionCounter = 0;

export function makeQuestion(overrides: Partial<QuestionDefinition> = {}): QuestionDefinition {
  questionCounter++;
  return {
    id: `q-${questionCounter}`,
    version: 1,
    source: 'static',
    pillar: 'EQ',
    subSkillId: 'eq-empathy-01',
    ageBand: '5-7',
    difficulty: 'easy',
    questionType: 'consequence',
    scenario: {
      title: `Test Scenario ${questionCounter}`,
      description: `A child finds a lost toy. What should they do?`,
    },
    choices: [
      { id: 'c1', action: 'Return the toy', consequence: { immediate: 'The owner is happy!' }, qualityRank: 0 },
      { id: 'c2', action: 'Keep the toy', consequence: { immediate: 'You have a new toy, but someone is sad.' }, qualityRank: 1 },
    ],
    reflection: { prompt: 'How would you feel if you lost your toy?' },
    tags: ['empathy', 'sharing'],
    createdBy: 'system',
    createdAt: Date.now(),
    ...overrides,
  };
}

export function makeSkillMastery(overrides: Partial<SkillMastery> = {}): SkillMastery {
  return {
    skillId: 'eq',
    subSkillId: 'eq-empathy-01',
    mastery: 'learning',
    accuracy: 0.6,
    totalAttempts: 5,
    consecutiveCorrect: 2,
    lastPracticedAt: Date.now() - 3600_000, // 1h ago
    lastDifficulty: 'easy',
    ...overrides,
  };
}

export function makeHistoryEntry(overrides: Partial<HistoryEntry> = {}): HistoryEntry {
  return {
    subSkillId: 'eq-empathy-01',
    correct: true,
    difficulty: 'easy',
    responseTimeMs: 3000,
    timestamp: Date.now(),
    ...overrides,
  };
}

export function makeAdaptiveInput(overrides: Partial<AdaptiveInput> = {}): AdaptiveInput {
  const defaultUser: UserState = {
    profileId: 'profile-1',
    age: 6,
    ageGroup: '5-7',
    totalSessionsCompleted: 3,
    avgSessionDurationMs: 300_000,
    preferredDifficulty: 'easy',
  };

  const defaultSkills: SkillState = {
    masteryMap: new Map([
      ['eq-empathy-01', makeSkillMastery({ subSkillId: 'eq-empathy-01' })],
      ['eq-sharing-01', makeSkillMastery({ subSkillId: 'eq-sharing-01', accuracy: 0.4, mastery: 'novice' })],
    ]),
    weakSkills: ['eq-sharing-01'],
    strongSkills: [],
  };

  const defaultSession: SessionContext = {
    moduleId: 'think-feel',
    questionsAnswered: 0,
    questionsCorrect: 0,
    currentDifficulty: 'easy',
    elapsedMs: 0,
    skillsCoveredThisSession: [],
  };

  return {
    user: overrides.user ?? defaultUser,
    skills: overrides.skills ?? defaultSkills,
    session: overrides.session ?? defaultSession,
    history: overrides.history ?? [],
  };
}

