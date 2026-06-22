/**
 * Adaptive Engine — The Brain
 *
 * Central decision engine that composes all pedagogical strategies:
 *   1. ZPD Strategy       → determines optimal challenge level
 *   2. Spaced Repetition  → surfaces skills due for review
 *   3. Difficulty Strategy → adjusts difficulty based on performance
 *   4. Pattern Detection   → identifies thinking patterns needing intervention
 *
 * Single entry point: adaptiveEngine.decide(input) → AdaptiveDecision
 *
 * Pure logic — no I/O, no storage, no side effects.
 * All state is passed in via AdaptiveInput.
 */

import { ZPDStrategy } from './ZPDStrategy';
import { SpacedRepetitionStrategy } from './SpacedRepetitionStrategy';
import { AdaptiveDifficultyStrategy } from '../strategies/AdaptiveDifficultyStrategy';
import { PatternDetectionStrategy } from '../strategies/PatternDetectionStrategy';
import { AgeBandAdvisor } from '../strategies/AgeBandAdvisor';

import type {
  AdaptiveInput,
  AdaptiveDecision,
  SkillMastery,
  SpacingConfig,
  ZPDConfig,
  HistoryEntry,
} from './types';
import type { DifficultyLevel, PerformanceData } from '../types/ruleEngine';

// ── Decision strategy priority (highest first) ──

type StrategyName = AdaptiveDecision['strategy'];

const QUESTION_TYPES: AdaptiveDecision['questionType'][] = [
  'consequence', 'scenario', 'sorting', 'matching', 'open-ended',
];

export interface AdaptiveEngineConfig {
  readonly spacing?: Partial<SpacingConfig>;
  readonly zpd?: Partial<ZPDConfig>;
  readonly maxQuestionsPerSession?: number;
  readonly weaknessThreshold?: number;       // accuracy below this = "weak"
  readonly coverageTargetPerSession?: number; // target distinct skills per session
}

const DEFAULTS: Required<AdaptiveEngineConfig> = {
  spacing: {},
  zpd: {},
  maxQuestionsPerSession: 15,
  weaknessThreshold: 0.6,
  coverageTargetPerSession: 3,
};

export class AdaptiveEngine {
  private readonly zpd: ZPDStrategy;
  private readonly spacing: SpacedRepetitionStrategy;
  private readonly difficulty: AdaptiveDifficultyStrategy;
  private readonly patterns: PatternDetectionStrategy;
  private readonly ageBandAdvisor: AgeBandAdvisor;
  private readonly config: Required<AdaptiveEngineConfig>;

  constructor(config: AdaptiveEngineConfig = {}) {
    this.config = { ...DEFAULTS, ...config };
    this.zpd = new ZPDStrategy(this.config.zpd);
    this.spacing = new SpacedRepetitionStrategy(this.config.spacing);
    this.difficulty = new AdaptiveDifficultyStrategy();
    this.patterns = new PatternDetectionStrategy();
    this.ageBandAdvisor = new AgeBandAdvisor(this.difficulty);
  }

  /**
   * THE single decision method.
   * Called by SessionEngine on every nextQuestion().
   */
  decide(input: AdaptiveInput): AdaptiveDecision {
    const now = Date.now();

    // ── Step 1: Check spaced repetition — any mastered skill due for review? ──
    const spacingDecision = this.checkSpacing(input, now);
    if (spacingDecision) return spacingDecision;

    // ── Step 2: Check weaknesses — any struggling skill needing focus? ──
    const weaknessDecision = this.checkWeaknesses(input);
    if (weaknessDecision) return weaknessDecision;

    // ── Step 3: Coverage — pick an uncovered skill this session ──
    const coverageDecision = this.checkCoverage(input);
    if (coverageDecision) return coverageDecision;

    // ── Step 3.5: Age-Band Check — cross-age-band adjustment based on performance ──
    const ageBandDecision = this.checkAgeBand(input);
    if (ageBandDecision) return ageBandDecision;

    // ── Step 4: ZPD — continue with current skill, adjust difficulty ──
    return this.zpdDecision(input);
  }

  // ── Strategy 1: Spaced Repetition ──

  private checkSpacing(input: AdaptiveInput, now: number): AdaptiveDecision | null {
    const masteredSkills = Array.from(input.skills.masteryMap.values())
      .filter((s) => s.mastery === 'mastered' || s.mastery === 'proficient');

    if (masteredSkills.length === 0) return null;

    const dueSkills = this.spacing.getDueForReview(masteredSkills, now);
    if (dueSkills.length === 0) return null;

    const most = dueSkills[0];
    const skill = input.skills.masteryMap.get(most.subSkillId);
    if (!skill) return null;

    return {
      nextSubSkillId: most.subSkillId,
      nextDifficulty: skill.lastDifficulty,
      questionType: this.pickQuestionType(input.session.questionsAnswered),
      reason: `Review due — last practiced ${this.timeAgo(skill.lastPracticedAt, now)}`,
      strategy: 'spacing',
      spacingApplied: true,
      confidence: 0.85,
    };
  }

  // ── Strategy 2: Weakness Focus ──

  private checkWeaknesses(input: AdaptiveInput): AdaptiveDecision | null {
    const weakSkills = input.skills.weakSkills;
    if (weakSkills.length === 0) return null;

    // Pick the weakest skill not yet covered this session
    const uncoveredWeak = weakSkills.find(
      (s) => !input.session.skillsCoveredThisSession.includes(s),
    );

    const targetId = uncoveredWeak ?? weakSkills[0];
    const skill = input.skills.masteryMap.get(targetId);

    // Use ZPD to determine appropriate difficulty for the weak skill
    const historyForSkill = input.history.filter((h) => h.subSkillId === targetId);
    const zpdResult = this.zpd.assess(historyForSkill, skill?.lastDifficulty ?? 'easy');

    return {
      nextSubSkillId: targetId,
      nextDifficulty: zpdResult.suggestedDifficulty,
      questionType: this.pickQuestionType(input.session.questionsAnswered),
      reason: `Weakness focus — ${zpdResult.reason}`,
      strategy: 'weakness-first',
      spacingApplied: false,
      confidence: 0.8,
    };
  }

  // ── Strategy 3: Coverage (breadth) ──

  private checkCoverage(input: AdaptiveInput): AdaptiveDecision | null {
    const coveredCount = input.session.skillsCoveredThisSession.length;
    if (coveredCount >= this.config.coverageTargetPerSession) return null;

    // Find a skill not yet covered in this session
    const allSkillIds = Array.from(input.skills.masteryMap.keys());
    const uncovered = allSkillIds.find(
      (s) => !input.session.skillsCoveredThisSession.includes(s),
    );

    if (!uncovered) return null;

    const skill = input.skills.masteryMap.get(uncovered);
    const historyForSkill = input.history.filter((h) => h.subSkillId === uncovered);
    const zpdResult = this.zpd.assess(historyForSkill, skill?.lastDifficulty ?? 'easy');

    return {
      nextSubSkillId: uncovered,
      nextDifficulty: zpdResult.suggestedDifficulty,
      questionType: this.pickQuestionType(input.session.questionsAnswered),
      reason: `Coverage — exploring skill ${coveredCount + 1}/${this.config.coverageTargetPerSession}`,
      strategy: 'coverage',
      spacingApplied: false,
      confidence: 0.7,
    };
  }

  // ── Strategy 3.5: Age-Band Advisor (cross-age-band adjustment) ──

  private checkAgeBand(input: AdaptiveInput): AdaptiveDecision | null {
    // Need enough data for meaningful evaluation
    if (input.session.questionsAnswered < 5) return null;

    // Convert HistoryEntry[] to PerformanceData[] for AgeBandAdvisor
    const perfHistory: PerformanceData[] = input.history.map((h) => ({
      userId: input.user.profileId,
      sessionId: '',
      gameMode: input.session.moduleId as PerformanceData['gameMode'],
      difficulty: h.difficulty,
      questionId: '',
      attempts: 1,
      timeToComplete: h.responseTimeMs,
      efficiency: h.correct ? 0.8 : 0.2,
      planningTime: 0,
      hintsUsed: 0,
      optionsExamined: 4,
      totalOptions: 4,
      correct: h.correct,
      timestamp: h.timestamp,
      ageAtPlay: input.user.age,
    }));

    const rec = this.ageBandAdvisor.recommend(input.user.age, perfHistory);

    // Only intervene on actual changes (not 'continue')
    if (rec.action === 'change-age-band' || rec.action === 'add-scaffolding') {
      const subSkillId = input.skills.weakSkills[0]
        ?? Array.from(input.skills.masteryMap.keys())[0]
        ?? 'default';

      return {
        nextSubSkillId: subSkillId,
        nextDifficulty: rec.targetDifficulty,
        questionType: this.pickQuestionType(input.session.questionsAnswered),
        reason: `Age-band — ${rec.reason} (${rec.message})`,
        strategy: 'age-band',
        spacingApplied: false,
        confidence: 0.9,
      };
    }

    return null;
  }

  // ── Strategy 4: ZPD (default) ──

  private zpdDecision(input: AdaptiveInput): AdaptiveDecision {
    // Continue with the most recently practiced skill
    const recent = input.history.length > 0
      ? input.history[input.history.length - 1]
      : null;

    const subSkillId = recent?.subSkillId
      ?? input.skills.weakSkills[0]
      ?? Array.from(input.skills.masteryMap.keys())[0]
      ?? 'default';

    const historyForSkill = input.history.filter((h) => h.subSkillId === subSkillId);
    const zpdResult = this.zpd.assess(historyForSkill, input.session.currentDifficulty);

    return {
      nextSubSkillId: subSkillId,
      nextDifficulty: zpdResult.suggestedDifficulty,
      questionType: this.pickQuestionType(input.session.questionsAnswered),
      reason: `ZPD — ${zpdResult.reason}`,
      strategy: 'zpd',
      spacingApplied: false,
      confidence: 0.75,
    };
  }

  // ── Helpers ──

  private pickQuestionType(questionsAnswered: number): AdaptiveDecision['questionType'] {
    // Rotate through question types for variety
    return QUESTION_TYPES[questionsAnswered % QUESTION_TYPES.length];
  }

  private timeAgo(timestamp: number, now: number): string {
    const diffMs = now - timestamp;
    const hours = Math.floor(diffMs / 3_600_000);
    if (hours < 1) return 'recently';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}

