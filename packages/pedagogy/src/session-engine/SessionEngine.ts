/**
 * Session Engine — The Orchestrator
 *
 * Owns the entire learning session lifecycle:
 *   startSession → nextQuestion → submitAnswer → ... → endSession
 *
 * Composes:
 *   - AdaptiveEngine (decides WHAT to teach next)
 *   - IContentProvider (fetches the actual question)
 *   - IMasteryStore (reads/writes mastery state)
 *   - IEventBusPort (publishes domain events)
 *
 * Pure orchestration — delegates all intelligence to composed systems.
 * Runs on client (offline) AND server (validation).
 */

import { AdaptiveEngine } from '../adaptive-engine/AdaptiveEngine';
import type { AdaptiveEngineConfig } from '../adaptive-engine/AdaptiveEngine';
import type { AdaptiveInput, SkillState, UserState, HistoryEntry, SkillMastery } from '../adaptive-engine/types';
import type { DifficultyLevel } from '../types/ruleEngine';

import type {
  SessionConfig,
  SessionState,
  SessionPhase,
  QuestionDelivery,
  AnswerSubmission,
  AnswerEvaluation,
  AnswerRecord,
  SessionSummary,
  IContentProvider,
  IMasteryStore,
} from './types';
import { DEFAULT_SESSION_CONFIG } from './types';

// ── Events published by the Session Engine ──

export const SESSION_EVENTS = {
  STARTED: 'session:started',
  QUESTION_SERVED: 'session:question-served',
  ANSWER_SUBMITTED: 'session:answer-submitted',
  MASTERY_UPDATED: 'session:mastery-updated',
  PATTERN_DETECTED: 'session:pattern-detected',
  COMPLETED: 'session:completed',
  PAUSED: 'session:paused',
  RESUMED: 'session:resumed',
  SET_COMPLETED: 'session:set-completed',
  SET_ASSIGNED: 'session:set-assigned',
} as const;

export interface IEventSink {
  publish(event: string, payload?: Record<string, unknown>): void;
}

export interface SessionEngineConfig {
  adaptive?: AdaptiveEngineConfig;
}

let sessionCounter = 0;
function generateSessionId(): string {
  sessionCounter += 1;
  return `session_${Date.now()}_${sessionCounter}`;
}

export class SessionEngine {
  private readonly adaptive: AdaptiveEngine;
  private state: SessionState | null = null;
  private contentProvider: IContentProvider;
  private masteryStore: IMasteryStore;
  private events: IEventSink;

  constructor(
    contentProvider: IContentProvider,
    masteryStore: IMasteryStore,
    events: IEventSink,
    config: SessionEngineConfig = {},
  ) {
    this.contentProvider = contentProvider;
    this.masteryStore = masteryStore;
    this.events = events;
    this.adaptive = new AdaptiveEngine(config.adaptive);
  }

  // ── Lifecycle: Start ──

  async startSession(config: Partial<SessionConfig> & Pick<SessionConfig, 'moduleId' | 'profileId' | 'age' | 'ageGroup' | 'language'>): Promise<SessionState> {
    const fullConfig: SessionConfig = {
      ...DEFAULT_SESSION_CONFIG,
      ...config,
      maxQuestions: config.maxQuestions ?? 10,
      timeLimitMs: config.timeLimitMs ?? 0,
      initialDifficulty: config.initialDifficulty ?? 'easy',
    } as SessionConfig;

    this.state = {
      id: generateSessionId(),
      config: fullConfig,
      phase: 'active',
      startedAt: Date.now(),
      questionsAnswered: 0,
      questionsCorrect: 0,
      currentQuestion: null,
      skillsCovered: [],
      currentDifficulty: fullConfig.initialDifficulty,
      elapsedMs: 0,
      history: [],
    };

    this.events.publish(SESSION_EVENTS.STARTED, {
      sessionId: this.state.id,
      profileId: fullConfig.profileId,
      moduleId: fullConfig.moduleId,
    });

    return this.state;
  }

  // ── Lifecycle: Next Question ──

  async nextQuestion(): Promise<QuestionDelivery | null> {
    if (!this.state || this.state.phase !== 'active') return null;

    // Check if session should end
    if (this.state.questionsAnswered >= this.state.config.maxQuestions) {
      return null; // caller should call endSession()
    }

    // Build AdaptiveInput from current state
    const adaptiveInput = await this.buildAdaptiveInput();
    const decision = this.adaptive.decide(adaptiveInput);

    // Fetch a question from content provider
    const excludeIds = this.state.history.map((h) => h.questionId);
    const content = this.contentProvider.getQuestion(
      decision.nextSubSkillId,
      decision.nextDifficulty,
      decision.questionType,
      excludeIds,
    );

    if (!content) {
      // Content exhausted — end session early
      return null;
    }

    const delivery: QuestionDelivery = {
      questionId: content.id,
      subSkillId: decision.nextSubSkillId,
      difficulty: decision.nextDifficulty,
      questionType: decision.questionType,
      content,
      decision,
      servedAt: Date.now(),
    };

    // Update state immutably
    this.state = {
      ...this.state,
      currentQuestion: delivery,
      currentDifficulty: decision.nextDifficulty,
    };

    this.events.publish(SESSION_EVENTS.QUESTION_SERVED, {
      sessionId: this.state.id,
      questionId: content.id,
      subSkillId: decision.nextSubSkillId,
      difficulty: decision.nextDifficulty,
      strategy: decision.strategy,
    });

    return delivery;
  }

  // ── Lifecycle: Submit Answer ──

  async submitAnswer(submission: AnswerSubmission): Promise<AnswerEvaluation> {
    if (!this.state || !this.state.currentQuestion) {
      throw new Error('No active question to answer');
    }

    const question = this.state.currentQuestion;
    const correct = this.evaluateCorrectness(question, submission);
    const efficiency = this.calculateEfficiency(submission, correct);

    // Build answer record
    const record: AnswerRecord = {
      questionId: submission.questionId,
      subSkillId: question.subSkillId,
      choiceId: submission.choiceId,
      correct,
      efficiency,
      responseTimeMs: submission.responseTimeMs,
      difficulty: question.difficulty,
      timestamp: Date.now(),
    };

    // Update mastery
    const masteryUpdate = await this.updateMastery(
      this.state.config.profileId,
      question.subSkillId,
      correct,
      question.difficulty,
    );

    // Update session state
    const newSkills = this.state.skillsCovered.includes(question.subSkillId)
      ? this.state.skillsCovered
      : [...this.state.skillsCovered, question.subSkillId];

    this.state = {
      ...this.state,
      questionsAnswered: this.state.questionsAnswered + 1,
      questionsCorrect: this.state.questionsCorrect + (correct ? 1 : 0),
      currentQuestion: null,
      skillsCovered: newSkills,
      elapsedMs: Date.now() - this.state.startedAt,
      history: [...this.state.history, record],
    };

    const evaluation: AnswerEvaluation = {
      correct,
      efficiency,
      feedback: this.generateFeedback(correct, question, submission),
      consequence: this.getConsequenceText(question, submission),
      masteryUpdate: masteryUpdate
        ? { ...masteryUpdate, subSkillId: question.subSkillId }
        : undefined,
    };

    this.events.publish(SESSION_EVENTS.ANSWER_SUBMITTED, {
      sessionId: this.state.id,
      ...record,
    });

    return evaluation;
  }

  // ── Lifecycle: End ──

  async endSession(): Promise<SessionSummary> {
    if (!this.state) throw new Error('No active session');

    const now = Date.now();
    const totalMs = now - this.state.startedAt;

    const avgResponseMs = this.state.history.length > 0
      ? this.state.history.reduce((sum, h) => sum + h.responseTimeMs, 0) / this.state.history.length
      : 0;

    const highestDifficulty = this.state.history.reduce<DifficultyLevel>(
      (max, h) => {
        const order: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
        return order.indexOf(h.difficulty) > order.indexOf(max) ? h.difficulty : max;
      },
      'easy',
    );

    const summary: SessionSummary = {
      sessionId: this.state.id,
      profileId: this.state.config.profileId,
      moduleId: this.state.config.moduleId,
      duration: { totalMs, activeMs: this.state.elapsedMs, avgResponseMs },
      performance: {
        totalQuestions: this.state.questionsAnswered,
        correctAnswers: this.state.questionsCorrect,
        accuracy: this.state.questionsAnswered > 0
          ? this.state.questionsCorrect / this.state.questionsAnswered
          : 0,
        highestDifficulty,
      },
      skills: {
        covered: this.state.skillsCovered,
        improved: [],   // populated by mastery store reads
        needsAttention: [],
      },
      patterns: [],
      completedAt: now,
    };

    this.state = { ...this.state, phase: 'completed' };

    this.events.publish(SESSION_EVENTS.COMPLETED, {
      sessionId: summary.sessionId,
      profileId: summary.profileId,
      accuracy: summary.performance.accuracy,
      totalQuestions: summary.performance.totalQuestions,
      durationMs: totalMs,
    });

    return summary;
  }

  // ── Lifecycle: Pause / Resume ──

  pause(): void {
    if (this.state?.phase === 'active') {
      this.state = { ...this.state, phase: 'paused', elapsedMs: Date.now() - this.state.startedAt };
      this.events.publish(SESSION_EVENTS.PAUSED, { sessionId: this.state.id });
    }
  }

  resume(): void {
    if (this.state?.phase === 'paused') {
      this.state = { ...this.state, phase: 'active' };
      this.events.publish(SESSION_EVENTS.RESUMED, { sessionId: this.state.id });
    }
  }

  // ── Query ──

  getState(): Readonly<SessionState> | null {
    return this.state;
  }

  isActive(): boolean {
    return this.state?.phase === 'active';
  }

  // ── Private helpers ──

  private async buildAdaptiveInput(): Promise<AdaptiveInput> {
    const s = this.state!;
    const profileId = s.config.profileId;

    const masteryMap = await this.masteryStore.getAllMastery(profileId);
    const weakSkills = await this.masteryStore.getWeakSkills(profileId, 0.6);

    const user: UserState = {
      profileId,
      age: s.config.age,
      ageGroup: s.config.ageGroup,
      totalSessionsCompleted: 0, // caller can enrich if needed
      avgSessionDurationMs: 0,
      preferredDifficulty: s.currentDifficulty,
    };

    const skills: SkillState = {
      masteryMap,
      weakSkills,
      strongSkills: Array.from(masteryMap.values())
        .filter((m) => m.mastery === 'mastered')
        .map((m) => m.subSkillId),
    };

    const history: HistoryEntry[] = s.history.map((h) => ({
      subSkillId: h.subSkillId,
      correct: h.correct,
      difficulty: h.difficulty,
      responseTimeMs: h.responseTimeMs,
      timestamp: h.timestamp,
    }));

    return {
      user,
      skills,
      session: {
        moduleId: s.config.moduleId,
        questionsAnswered: s.questionsAnswered,
        questionsCorrect: s.questionsCorrect,
        currentDifficulty: s.currentDifficulty,
        elapsedMs: s.elapsedMs,
        skillsCoveredThisSession: [...s.skillsCovered],
      },
      history,
    };
  }

  private evaluateCorrectness(question: QuestionDelivery, submission: AnswerSubmission): boolean {
    // Consequence-based system: there's no single "correct" answer.
    // Evaluate based on the choice's consequence quality.
    // For now: first choice is considered optimal (content defines order by quality).
    const choices = question.content.choices;
    if (choices.length === 0) return true;
    return submission.choiceId === choices[0].id;
  }

  private calculateEfficiency(submission: AnswerSubmission, correct: boolean): number {
    if (!correct) return 0;
    // Efficiency: 1.0 = fast + no hints, degrades with time and hints
    const timePenalty = Math.min(submission.responseTimeMs / 60_000, 0.5); // max 50% penalty
    const hintPenalty = submission.hintsUsed * 0.15;
    return Math.max(0, 1 - timePenalty - hintPenalty);
  }

  private generateFeedback(correct: boolean, question: QuestionDelivery, submission: AnswerSubmission): string {
    // Per ARCHITECT.md: NO "correct/wrong" — consequence-based feedback
    const choice = question.content.choices.find((c) => c.id === submission.choiceId);
    return choice?.consequence?.immediate ?? 'Your choice leads to an interesting outcome.';
  }

  private getConsequenceText(question: QuestionDelivery, submission: AnswerSubmission): string {
    const choice = question.content.choices.find((c) => c.id === submission.choiceId);
    return choice?.consequence?.longTermHint ?? '';
  }

  private async updateMastery(
    profileId: string,
    subSkillId: string,
    correct: boolean,
    difficulty: DifficultyLevel,
  ) {
    const current = await this.masteryStore.getSkillMastery(profileId, subSkillId);

    const newConsecutive = correct ? (current?.consecutiveCorrect ?? 0) + 1 : 0;
    const newAttempts = (current?.totalAttempts ?? 0) + 1;
    const accuracy = ((current?.accuracy ?? 0) * (newAttempts - 1) + (correct ? 1 : 0)) / newAttempts;

    const newMastery = this.computeMasteryLevel(accuracy, newConsecutive, newAttempts);
    const previousMastery = current?.mastery ?? 'novice';

    await this.masteryStore.updateSkillMastery(profileId, subSkillId, {
      accuracy,
      totalAttempts: newAttempts,
      consecutiveCorrect: newConsecutive,
      lastPracticedAt: Date.now(),
      lastDifficulty: difficulty,
      mastery: newMastery,
    });

    if (newMastery !== previousMastery) {
      this.events.publish(SESSION_EVENTS.MASTERY_UPDATED, {
        profileId, subSkillId, previousMastery, newMastery,
      });
      return {
        previousMastery,
        newMastery,
        direction: (newMastery === 'mastered' || newMastery === 'proficient') && previousMastery === 'novice'
          ? 'up' as const : newMastery === previousMastery ? 'stable' as const : 'up' as const,
      };
    }

    return null;
  }

  private computeMasteryLevel(accuracy: number, consecutive: number, totalAttempts: number): SkillMastery['mastery'] {
    if (totalAttempts < 3) return 'novice';
    if (accuracy >= 0.9 && consecutive >= 5) return 'mastered';
    if (accuracy >= 0.7 && consecutive >= 3) return 'proficient';
    if (accuracy >= 0.4) return 'learning';
    return 'novice';
  }
}

