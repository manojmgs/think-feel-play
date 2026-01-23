export type AgeBand = '8-12' | '12-15';

export type DomainPrimary = 'critical-thinking' | 'math' | 'science' | 'language' | 'creativity';

export type ScenarioDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type ConsequenceStep = {
  text: string;
  visual: string;
  sound?: string;
  vfx?: string;
};

export type AttemptResult = {
  step1: ConsequenceStep;
  step2: ConsequenceStep;
  step3: ConsequenceStep;
  tryAgainPrompt?: string;
};

export type ScenarioChoiceOutcome = 'optimal' | 'suboptimal' | 'risky';

export type ScenarioChoice = {
  id: string;
  action: string;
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
  summary: string;
  deepDive?: {
    empathy: { score: number; explanation: string };
    longTermThinking: { score: number; explanation: string };
    fairness: { score: number; explanation: string };
  };
};

export type ReflectionGateConfig = {
  triggersAfter: 3;
  questions: { text: string; required: true; minLength?: number }[];
};

export type ScenarioQuestion = {
  id: string;
  ageBand: AgeBand;
  difficulty: ScenarioDifficulty;

  domain: ScenarioDomain;
  tokenConfig: TokenConfig;

  scenario: {
    text: string;
    visualAssets: {
      background: string;
      characters: { main: string; secondary?: string };
      objects?: string[];
    };
  };

  challenge: string;
  choices: ScenarioChoice[];

  rationalePrompt?: { enabled: true; soft: true };
  reflectionGate?: ReflectionGateConfig;
  postSolutionAnalysis?: PostSolutionAnalysis;
};
