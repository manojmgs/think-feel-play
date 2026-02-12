/**
 * ScenarioQuestions Types (Blueprint v3.1)
 *
 * NOTE:
 * - This file introduces the new ScenarioQuestions engine types.
 * - Existing legacy systems should continue to use `AgeGroup` without change.
 * - `ageBand` is exclusive to ScenarioQuestions and currently supports: "8-12" | "12-15".
 */

export type AgeBand = '8-12' | '12-15';

export type DomainPrimary = 'critical-thinking' | 'math' | 'science' | 'language' | 'creativity';

export type DomainSkillGroup = {
  cognitive: string[];
  emotional: string[];
  logical: string[];
  mathematical: string[];
  scientific: string[];
  linguistic: string[];
};

export type DomainCurriculum = {
  commonCore: string[] | null;
  ngss: string[] | null;
  casel: string[] | null;
  cefr: 'A1' | 'A2' | 'B1' | 'B2' | null;
};

export type DomainSchema = {
  primary: DomainPrimary;
  secondary: DomainPrimary[];
  curriculum: DomainCurriculum;
  skills: DomainSkillGroup;
};

export type TokenEarnPotential = {
  thoughtfulPlanning: 0 | 1;
  efficientSolution: 0 | 1;
  novelStrategy: 0 | 2;
};

export type TokenConfig = {
  earnPotential: TokenEarnPotential;
  /** Derived from DOMAINS[domain.primary].tokenMultiplier */
  domainMultiplier: number;
  /** Optional +10% boost for cross-domain + language challenges */
  languageBonus?: 0 | 0.1;
};

export type VisualAssets = {
  background: string;
  characters: {
    main: string;
    secondary?: string;
  };
  objects?: string[];
};

export type ConsequenceStep = {
  text: string;
  visual: string;
  sound?: string;
  vfx?: string;
  /** Optional native-speaker narration asset id for foreign language mode */
  audioNarration?: string;
};

export type ConsequenceChain = {
  step1: ConsequenceStep;
  step2: ConsequenceStep;
  step3: ConsequenceStep;
  /** Optional prompt shown after suboptimal choice (non-blocking) */
  tryAgainPrompt?: string;
};

export type ReflectionGateQuestion = {
  text: string;
  options?: string[];
  inputType?: 'text' | 'selection';
  required: boolean;
  minLength?: number;
};

export type ReflectionGate = {
  triggersAfter: 3;
  showReplay: true;
  highlightDecisions: true;
  questions: ReflectionGateQuestion[];
  unlockRetry: true;
  trackResponse: true;
};

export type PostSolutionMetric = {
  score: number;
  explanation: string;
};

export type PostSolutionAnalysis = {
  showAfterCompletion: true;
  metrics: {
    empathy: PostSolutionMetric;
    longTermThinking: PostSolutionMetric;
    fairness: PostSolutionMetric;
  };
  replayPrompt: string;
  portfolioValue: string;
  /** Optional: short positive summary used as default UI; deep-dive is opt-in */
  summary?: string;
};

export type ForeignLanguageMode = {
  enabled: true;
  languagePair: {
    primary: string;
    reference: string;
    setBy: 'parent' | 'teacher';
    childCanRequest: boolean;
  };
  /** Scenario/setup text can be bilingual; consequence text must be primary-only */
  consequenceTranslationAllowed: false;
};

export type ScenarioText = {
  primary?: string;
  reference?: string;
};

export type ScenarioSetup = {
  text: string | ScenarioText;
  visualAssets: VisualAssets;
};

export type ScenarioChoice = {
  id: string;
  action: string;
  emoji?: string;
  consequence: ConsequenceChain;
  /** Engine-only (not shown as score): used to detect "optimal" / "suboptimal" */
  outcomeQuality?: 'optimal' | 'mixed' | 'suboptimal';
};

export type ScenarioQuestion = {
  id: string;
  /** Only used by ScenarioQuestions engine. Legacy games continue to use AgeGroup. */
  ageBand: AgeBand;

  /** Logic Detectives etc can still keep existing legacy fields externally; this engine uses domain. */
  domain: DomainSchema;
  tokenConfig: TokenConfig;

  scenario: ScenarioSetup;
  challenge: string | ScenarioText;
  choices: ScenarioChoice[];

  /** Canonical: reflection gate blocks retry on attempt 4+ */
  reflectionGate?: ReflectionGate;

  /** Required for ageBand '12-15' per framework; optional for '8-12' */
  postSolutionAnalysis?: PostSolutionAnalysis;

  /** Optional: Foreign language mode metadata */
  foreignLanguageMode?: ForeignLanguageMode;

  tags?: string[];
  difficulty?: 'easy' | 'medium' | 'hard' | 'expert';
};

export type ScenarioAttemptContext = {
  scenarioId: string;
  attempts: number;
};
