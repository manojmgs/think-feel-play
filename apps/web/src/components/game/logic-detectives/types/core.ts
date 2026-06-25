/**
 * Logic Detectives — All Module Types (MODULE_BIBLE §3 — one file)
 *
 * Two question families:
 *  - LogicPuzzleQuestion  → ages 3-7  (concrete classification, patterns, cause-effect)
 *  - ScenarioQuestion     → ages 8-17 (3-step consequence chains, anti-guessing)
 *    (re-exported from @pequemente/shared/types/scenarioQuestions for convenience)
 *
 * NEVER use isCorrect: boolean — use QualityRank (0-3) or ScenarioChoiceOutcome.
 */

// ── Re-export shared ScenarioQuestion types ──────────────────────────────────
export type {
  AgeBand,
  DomainPrimary,
  ScenarioDifficulty,
  ConsequenceStep,
  AttemptResult,
  ScenarioChoiceOutcome,
  ScenarioChoice,
  ScenarioDomain,
  TokenConfig,
  PostSolutionAnalysis,
  ReflectionGateConfig,
  ScenarioQuestion,
} from '@pequemente/shared/types/scenarioQuestions';

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
export type { LocalizedString } from '@pequemente/shared/types/localizedString';

// ── Quality rank (MODULE_BIBLE Commandment #1 — never isCorrect) ─────────────
export type QualityRank = 0 | 1 | 2 | 3;
// 0 = optimal / best insight, 1 = good, 2 = partial/suboptimal, 3 = risky/needs reflection

// ── Module levels ────────────────────────────────────────────────────────────
export type LogicLevel = 0 | 1 | 2 | 3 | 4;
// 0=3+, 1=5+, 2=8+, 3=11+, 4=14+

export type LogicAgeBand = '3-5' | '6-7' | '8-10' | '11-13' | '14-18';

// ── Logic Puzzle (ages 3-7) ───────────────────────────────────────────────────
export type PuzzleInteractionType =
  | 'image-choice'       // tap a picture
  | 'yes-no'             // simple binary
  | 'what-next'          // sequence completion
  | 'pattern-completion' // fill the missing item
  | 'scenario-choice'    // short story, pick what happens next
  | 'drag-sort'          // drag item into labelled category bucket (ages 3-7)
  | 'drag-match';        // drag item to its matching pair (ages 5-7)

export type LogicPuzzleChoice = {
  id: string;
  /** Display text — MUST be LocalizedString */
  text: LocalizedString;
  emoji: string;
  /** qualityRank: never isCorrect (MODULE_BIBLE Commandment #1) */
  qualityRank: QualityRank;
  /** Consequence text — MUST be LocalizedString */
  consequence: LocalizedString;
};

export type LogicPuzzleQuestion = {
  id: string;
  ageBand: '3-5' | '6-7';
  difficulty: 'easy';
  interactionType: PuzzleInteractionType;
  scenario: {
    /** Scenario setup — MUST be LocalizedString */
    setup: LocalizedString;
    character?: string;
    visualAsset?: string;
  };
  /** Challenge question — MUST be LocalizedString */
  challenge: LocalizedString;
  choices: LogicPuzzleChoice[];
  feedback?: {
    bestChoice: string; // id of best choice
    /** Scaffold hint — MUST be LocalizedString */
    scaffoldHint: LocalizedString;
  };
  /** Sub-skill from canonical taxonomy (CANONICAL_SKILLS_ARCHITECTURE.md) */
  subSkill: string;
  tags?: string[];
  optimalTimeSeconds?: number;
};

// ── Evaluation ────────────────────────────────────────────────────────────────
export type EvaluationResult = {
  qualityRank: QualityRank;
  /**
   * Internal outcome tag — never shown as right/wrong.
   * near-optimal = qualityRank 1 (promotes like optimal, per Decision D1)
   */
  outcomeTag: 'optimal' | 'near-optimal' | 'suboptimal' | 'risky' | 'off-track';
  skillTag: string;
  /** Scaffolding support message shown to child — MUST be LocalizedString */
  supportMessage: LocalizedString;
  /** Triggers reflection gate if true */
  shouldTriggerReflection: boolean;
};

// ── Reflection Gate FSM ────────────────────────────────────────────────────────
export type ReflectionGateState =
  | 'idle'
  | 'notice'        // "what did you notice?"
  | 'explain'       // "what happened here?"
  | 'fix_attempt'   // "what could you try instead?"
  | 'transfer'      // "where else does this apply?"
  | 'complete';

// ── Learning Cycle FSM ────────────────────────────────────────────────────────
export type LearningPhase =
  | 'concept'       // concept intro card
  | 'evaluate'      // active question
  | 'reflect'       // reflection gate
  | 'reinforce'     // practice with scaffolding
  | 'progress';     // advance to next level/skill

// ── Token Budget (ages 12-15 only — SCENARIOQUESTIONS_TECHNICAL §3.4) ─────────
export type TokenBudget = {
  /** Tokens remaining in this session */
  remaining: number;
  /** Tokens spent so far */
  spent: number;
  /** Session max (always 10 per spec) */
  max: 10;
};

// ── Difficulty config returned by getDifficultyConfig() ─────────────────────
export type DifficultyConfig = {
  ageBand: LogicAgeBand;
  questionFamily: 'puzzle' | 'scenario';
  maxChoices: number;
  ttsMode: 'auto' | 'on-demand' | 'off';
  ttsDelayMs: number;
  enablePlanningTokens: boolean;
  enablePostSolutionAnalysis: boolean;
  reflectionType: 'emoji-face' | 'mc-know-or-guess' | 'strategy-mc' | 'free-text';
  sessionLimitMinutes: number;
  questionsPerSession: number;
};

// ── Union for engine use ──────────────────────────────────────────────────────
export type LogicQuestion =
  | LogicPuzzleQuestion
  | import('@pequemente/shared/types/scenarioQuestions').ScenarioQuestion;

