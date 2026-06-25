/**
 * Session Engine — Integration Test
 *
 * Verifies the full lifecycle: startSession → nextQuestion → submitAnswer → endSession
 * using real adapters (ContentProviderAdapter + MasteryStoreAdapter with in-memory storage).
 *
 * Phase 0, Task 0.5.
 */

import { describe, it, expect, beforeEach } from 'vitest';

import { SessionEngine } from '../SessionEngine';
import type { IEventSink } from '../SessionEngine';
import type { IContentProvider, IMasteryStore, QuestionContent, AnswerSubmission } from '../types';
import type { SkillMastery } from '../../adaptive-engine/types';

// ── In-memory test doubles ──

class InMemoryContentProvider implements IContentProvider {
  private questions: QuestionContent[] = [];

  add(q: QuestionContent) {
    this.questions.push(q);
  }

  getQuestion(
    subSkillId: string,
    _difficulty: string,
    _questionType: string,
    excludeIds: readonly string[],
  ): QuestionContent | null {
    const excludeSet = new Set(excludeIds);
    return (
      this.questions.find(
        (q) => !excludeSet.has(q.id),
      ) ?? null
    );
  }
}

class InMemoryMasteryStore implements IMasteryStore {
  private data = new Map<string, Map<string, SkillMastery>>();

  async getSkillMastery(profileId: string, subSkillId: string): Promise<SkillMastery | null> {
    return this.data.get(profileId)?.get(subSkillId) ?? null;
  }

  async getAllMastery(profileId: string): Promise<Map<string, SkillMastery>> {
    return this.data.get(profileId) ?? new Map();
  }

  async getWeakSkills(profileId: string, threshold: number): Promise<string[]> {
    const map = this.data.get(profileId);
    if (!map) return [];
    return Array.from(map.values())
      .filter((m) => m.accuracy < threshold)
      .map((m) => m.subSkillId);
  }

  async updateSkillMastery(profileId: string, subSkillId: string, update: Partial<SkillMastery>): Promise<void> {
    if (!this.data.has(profileId)) this.data.set(profileId, new Map());
    const existing = this.data.get(profileId)!.get(subSkillId);
    this.data.get(profileId)!.set(subSkillId, {
      skillId: update.skillId ?? existing?.skillId ?? subSkillId,
      subSkillId,
      mastery: update.mastery ?? existing?.mastery ?? 'novice',
      accuracy: update.accuracy ?? existing?.accuracy ?? 0,
      totalAttempts: update.totalAttempts ?? existing?.totalAttempts ?? 0,
      consecutiveCorrect: update.consecutiveCorrect ?? existing?.consecutiveCorrect ?? 0,
      lastPracticedAt: update.lastPracticedAt ?? existing?.lastPracticedAt ?? Date.now(),
      lastDifficulty: update.lastDifficulty ?? existing?.lastDifficulty ?? 'easy',
    });
  }
}

class RecordingEventSink implements IEventSink {
  events: { event: string; payload?: Record<string, unknown> }[] = [];

  publish(event: string, payload?: Record<string, unknown>): void {
    this.events.push({ event, payload });
  }
}

// ── Test fixtures ──

function makeQuestion(id: string): QuestionContent {
  return {
    id,
    scenario: { title: 'Test Scenario', description: 'A child faces a decision.' },
    choices: [
      { id: `${id}-c1`, action: 'Help the friend', consequence: { immediate: 'The friend smiles.', longTermHint: 'Trust grows.' } },
      { id: `${id}-c2`, action: 'Walk away', consequence: { immediate: 'The friend feels alone.' } },
    ],
    reflection: { prompt: 'What did you notice about your choice?' },
  };
}

/** Helper: build a valid AnswerSubmission with required v2 fields */
function makeSubmission(
  questionId: string,
  choiceId: string,
  overrides: Partial<AnswerSubmission> = {},
): AnswerSubmission {
  return {
    questionId,
    choiceId,
    responseTimeMs: 3000,
    hintsUsed: 0,
    optionsExamined: 2,
    interactionEvents: [],
    answerChanges: 0,
    ...overrides,
  };
}

// ── Tests ──

describe('SessionEngine Integration', () => {
  let contentProvider: InMemoryContentProvider;
  let masteryStore: InMemoryMasteryStore;
  let events: RecordingEventSink;
  let engine: SessionEngine;

  beforeEach(() => {
    contentProvider = new InMemoryContentProvider();
    masteryStore = new InMemoryMasteryStore();
    events = new RecordingEventSink();
    engine = new SessionEngine(contentProvider, masteryStore, events);

    // Seed content
    contentProvider.add(makeQuestion('q1'));
    contentProvider.add(makeQuestion('q2'));
    contentProvider.add(makeQuestion('q3'));
  });

  it('completes the full lifecycle: start → next → answer → end', async () => {
    // Start
    const session = await engine.startSession({
      moduleId: 'think-feel',
      profileId: 'kid-1',
      age: 8,
      ageGroup: '8-10',
      language: 'en',
      maxQuestions: 2,
    });

    expect(session.phase).toBe('active');
    expect(session.questionsAnswered).toBe(0);
    expect(events.events[0].event).toBe('session:started');

    // Next question
    const q1 = await engine.nextQuestion();
    expect(q1).not.toBeNull();
    expect(q1!.content.choices.length).toBe(2);
    expect(events.events.some((e) => e.event === 'session:question-served')).toBe(true);

    // Submit answer (best choice)
    const eval1 = await engine.submitAnswer(makeSubmission(
      q1!.questionId,
      q1!.content.choices[0].id,
      { responseTimeMs: 3000, hintsUsed: 0, optionsExamined: 2 },
    ));

    expect(eval1.feedback).toBeTruthy();
    expect(eval1.consequence).toBeTruthy();
    expect(events.events.some((e) => e.event === 'session:answer-submitted')).toBe(true);

    // Next question
    const q2 = await engine.nextQuestion();
    expect(q2).not.toBeNull();

    // Submit second answer
    await engine.submitAnswer(makeSubmission(
      q2!.questionId,
      q2!.content.choices[1].id,
      { responseTimeMs: 5000, hintsUsed: 1, optionsExamined: 2 },
    ));

    // End session
    const summary = await engine.endSession();

    expect(summary.performance.totalQuestions).toBe(2);
    expect(summary.performance.accuracy).toBeGreaterThanOrEqual(0);
    expect(summary.profileId).toBe('kid-1');
    expect(summary.moduleId).toBe('think-feel');
    expect(events.events.some((e) => e.event === 'session:completed')).toBe(true);
  });

  it('returns null when content is exhausted', async () => {
    // Empty content provider
    const emptyProvider = new InMemoryContentProvider();
    const eng = new SessionEngine(emptyProvider, masteryStore, events);

    await eng.startSession({
      moduleId: 'test',
      profileId: 'kid-1',
      age: 6,
      ageGroup: '6-7',
      language: 'en',
      maxQuestions: 5,
    });

    const q = await eng.nextQuestion();
    expect(q).toBeNull();
  });

  it('returns null after maxQuestions reached', async () => {
    await engine.startSession({
      moduleId: 'test',
      profileId: 'kid-1',
      age: 10,
      ageGroup: '8-10',
      language: 'en',
      maxQuestions: 1,
    });

    const q1 = await engine.nextQuestion();
    expect(q1).not.toBeNull();

    await engine.submitAnswer(makeSubmission(
      q1!.questionId,
      q1!.content.choices[0].id,
      { responseTimeMs: 2000, hintsUsed: 0, optionsExamined: 1 },
    ));

    const q2 = await engine.nextQuestion();
    expect(q2).toBeNull();
  });

  it('updates mastery in the store after each answer', async () => {
    await engine.startSession({
      moduleId: 'test',
      profileId: 'kid-2',
      age: 9,
      ageGroup: '8-10',
      language: 'en',
      maxQuestions: 3,
    });

    const q = await engine.nextQuestion();
    await engine.submitAnswer(makeSubmission(
      q!.questionId,
      q!.content.choices[0].id,
      { responseTimeMs: 1500, hintsUsed: 0, optionsExamined: 2 },
    ));

    const mastery = await masteryStore.getSkillMastery('kid-2', q!.subSkillId);
    expect(mastery).not.toBeNull();
    expect(mastery!.totalAttempts).toBe(1);
  });

  it('publishes events for every lifecycle step', async () => {
    await engine.startSession({
      moduleId: 'eq',
      profileId: 'kid-3',
      age: 7,
      ageGroup: '6-7',
      language: 'en',
      maxQuestions: 1,
    });

    const q = await engine.nextQuestion();
    await engine.submitAnswer(makeSubmission(
      q!.questionId,
      q!.content.choices[0].id,
      { responseTimeMs: 2000, hintsUsed: 0, optionsExamined: 1 },
    ));

    await engine.endSession();

    const eventTypes = events.events.map((e) => e.event);
    expect(eventTypes).toContain('session:started');
    expect(eventTypes).toContain('session:question-served');
    expect(eventTypes).toContain('session:answer-submitted');
    expect(eventTypes).toContain('session:completed');
  });

  it('supports pause and resume', async () => {
    await engine.startSession({
      moduleId: 'test',
      profileId: 'kid-4',
      age: 11,
      ageGroup: '11-13',
      language: 'en',
    });

    engine.pause();
    expect(engine.getState()?.phase).toBe('paused');

    engine.resume();
    expect(engine.getState()?.phase).toBe('active');
  });
});

