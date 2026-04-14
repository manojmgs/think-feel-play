export type AgeBand = '8-12' | '12-15';

import type { LocalizedString } from './localizedString';

export type DomainPrimary = 'critical-thinking' | 'math' | 'science' | 'language' | 'creativity';

export type ScenarioDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type ConsequenceStep = {
  /** Step outcome text — MUST be LocalizedString */
  text: LocalizedString;
  visual: string;
  sound?: string;
  vfx?: string;
};

export type AttemptResult = {
  step1: ConsequenceStep;
  step2: ConsequenceStep;
  step3: ConsequenceStep;
  /** Try-again guidance — MUST be LocalizedString when present */
  tryAgainPrompt?: LocalizedString;
};

/**
 * Outcome quality for a scenario choice.
 *  optimal    → qualityRank 0 (best strategic approach)
 *  good       → qualityRank 1 (valid, minor gaps — near-miss promotes, Decision D1)
 *  suboptimal → qualityRank 2 (partial, needs scaffolding)
 *  risky      → qualityRank 3 (creates new problems — triggers reflection)
 */
export type ScenarioChoiceOutcome = 'optimal' | 'good' | 'suboptimal' | 'risky';

export type ScenarioChoice = {
  id: string;
  /** Action label — MUST be LocalizedString */
  action: LocalizedString;
  emoji: string;
  attemptResult: AttemptResult;

  /** Internal-only. Never show as right/wrong; only used to end the scenario or choose prompts/insights. */
  outcome: ScenarioChoiceOutcome;
};

export type ScenarioDomain = {
  primary: DomainPrimary;
  secondary?: DomainPrimary[];
  curriculum?: {
    commonCore?: string[] | null;
    ngss?: string[] | null;
    casel?: string[] | null;
    cefr?: string | null;
  };
  skills: {
    cognitive: string[];
    emotional: string[];
    logical: string[];
    mathematical: string[];
    scientific: string[];
    linguistic: string[];
  };
};

export type TokenConfig = {
  earnPotential: {
    thoughtfulPlanning: 0 | 1;
    efficientSolution: 0 | 1;
    novelStrategy: 0 | 2;
  };
  domainMultiplier: number;
  languageBonus?: 0 | 0.1;
};

export type PostSolutionAnalysis = {
  /** Summary text — MUST be LocalizedString */
  summary: LocalizedString;
  deepDive?: {
    empathy: { score: number; explanation: LocalizedString };
    longTermThinking: { score: number; explanation: LocalizedString };
    fairness: { score: number; explanation: LocalizedString };
  };
};

export type ReflectionGateConfig = {
  triggersAfter: 3;
  /** Reflection questions — MUST use LocalizedString */
  questions: { text: LocalizedString; required: true; minLength?: number }[];
};

export type ScenarioQuestion = {
  id: string;
  ageBand: AgeBand;
  difficulty: ScenarioDifficulty;

  domain: ScenarioDomain;
  tokenConfig: TokenConfig;

  scenario: {
    /** Scenario narrative text — MUST be LocalizedString */
    text: LocalizedString;
    visualAssets: {
      background: string;
      characters: { main: string; secondary?: string };
      objects?: string[];
    };
  };

  /** The challenge/decision question — MUST be LocalizedString */
  challenge: LocalizedString;
  choices: ScenarioChoice[];

  rationalePrompt?: { enabled: true; soft: true };
  reflectionGate?: ReflectionGateConfig;
  postSolutionAnalysis?: PostSolutionAnalysis;

  // ============================================
  // NEW: Granular Skill Tagging (Phase 1)
  // @see SKILL_BASED_QUESTION_SYSTEM.md
  // ============================================

  /** Main skill category: EQ or LOGIC */
  mainSkill?: 'EQ' | 'LOGIC';

  /** Specific sub-skill being tested */
  subSkill?: string;

  /** Competencies tested by this question */
  competencies?: string[];

  /** Question presentation type */
  questionType?: string;

  // ============================================
  // NEW: Translation & Source Support
  // ============================================

  /** Original language this question was created in */
  originalLanguage?: string;

  /** Source of this question */
  source?: 'system' | 'teacher' | 'parent';

  /** Creator ID (for teacher/parent questions) */
  creatorId?: string;

  /** Tags for organization */
  tags?: string[];
};
