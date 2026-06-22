/**
 * @pequemente/pedagogy — Shared Types
 *
 * Types used across all rule-engine strategies.
 * Extracted from the monolithic RuleEngine.ts (Phase 2).
 */

export type Domain = 'Cog' | 'EQ' | 'Beh';
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';
export type GameModeId = 'think-feel' | 'logic-detectives' | 'language-games' | 'spanish-sudoku';

export const DIFFICULTY_ORDER: readonly DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];

export interface FeatureWeights {
  [domain: string]: number;
}

export interface Preset {
  profile: { [K in Domain]?: number };
  features: { [feature: string]: FeatureWeights };
}

/**
 * Performance tracking — measures how the child is doing per question.
 */
export interface PerformanceData {
  readonly userId: string;
  readonly sessionId: string;
  readonly gameMode: GameModeId;
  readonly difficulty: DifficultyLevel;
  readonly questionId: string;
  readonly attempts: number;
  readonly timeToComplete: number;
  readonly efficiency: number; // 0-1
  readonly planningTime: number;
  readonly hintsUsed: number;
  readonly optionsExamined: number;
  readonly totalOptions: number;
  readonly correct: boolean;
  readonly timestamp: number;
  readonly ageAtPlay: number;
}

/**
 * Detected thinking patterns.
 */
export interface DetectedPattern {
  readonly type: 'rushing' | 'systematic-comparison' | 'resource-awareness' | 'strategy-consistency' | 'random-guessing';
  readonly confidence: number;
  readonly intervention?: 'reflection-gate' | 'hint-prompt' | 'pause-and-think' | 'example-demo';
  readonly message: string;
  readonly milestone?: boolean;
}

/**
 * Difficulty recommendation from rule engine.
 */
export interface DifficultyRecommendation {
  readonly recommendation: 'level-up' | 'level-down' | 'add-scaffolding' | 'continue' | 'skip-ahead';
  readonly targetDifficulty: DifficultyLevel;
  readonly reason: string;
  readonly confidence: number;
  readonly scaffolding?: readonly string[];
}

/**
 * Cross-age-band recommendation.
 */
export interface AgeBandRecommendation {
  readonly recommendation: string;
  readonly targetAgeBand: string;
  readonly targetDifficulty: DifficultyLevel;
  readonly reason: string;
  readonly confidence: number;
}

/**
 * Full adaptive recommendation (public API shape).
 */
export interface AdaptiveRecommendation {
  readonly action: 'continue' | 'level-up' | 'level-down' | 'change-age-band' | 'add-scaffolding';
  readonly targetAgeBand: string;
  readonly targetDifficulty: DifficultyLevel;
  readonly reason: string;
  readonly message: string;
}

