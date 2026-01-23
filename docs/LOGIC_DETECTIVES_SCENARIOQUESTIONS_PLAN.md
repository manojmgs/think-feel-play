# Logic Detectives + EQ Refactor Plan (Blueprint v3.1)

**Doc owner:** Engineering

**Date:** 2026-01-23

## 0) Scope (what we are doing now)

### In-scope (this execution)
- **Logic Detectives:** Refactor from MCQ-style `logicQuestions` into **ScenarioQuestions** (consequence-first, anti-guessing).
- Implement **ageBand** ONLY for ScenarioQuestions: `"8-12" | "12-15"`.
- Implement attempt tracking **per-scenario instance**.
- Implement **Reflection Gate canonical rule**: attempts 1–3 free; attempt 4+ requires completing the gate to unlock more retries.
- Add **soft one-sentence rationale** after each choice (non-blocking).
- Add **Post-solution analysis** (required for `ageBand === '12-15'`) with brief summary + optional deep dive.
- Add **Planning Tokens** engine support for `ageBand === '12-15'`:
  - Session scoped; start 5, max 10
  - Domain multiplier uses **floor rounding**: `MULTIPLIER_ROUNDING = 'floor'`
  - Earnings/spend conditions as per framework
- Create **5 Scenario stubs** (2–3 for 8–12, 2–3 for 12–15) as initial dataset.

### EQ (Think & Feel) alignment (small changes only)
- Do NOT break existing EQ pipeline.
- Keep `ConsequenceCard` and `ConsequenceQuestion` working.
- Add "soft rationale" prompt support to EQ later (optional), but **not a blocker** for Logic Detectives refactor.

### Out-of-scope (explicitly deferred)
- Foreign Language Mode for ScenarioQuestions (we’ll design, but implement after core engine works).
- Full migration of EQ `consequenceQuestions` → `scenarioQuestions`.
- Removing existing legacy `ageGroup` usage across the platform.

## 1) Design Contracts (data + UI)

### 1.1 ScenarioQuestions data contract (minimal v1)
A ScenarioQuestion is **not multiple-choice correctness**. A choice is an *attempt*, and each attempt reveals a 3-step consequence chain.

**Key principles**
- No `isCorrect`.
- No `helpfulness` shown during play.
- Consequences always: `step1 → step2 → step3`.
- `ageBand` REQUIRED: `"8-12" | "12-15"`.
- `domain` REQUIRED (primary + token multiplier).

**Proposed v1 shape**
```ts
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
  tryAgainPrompt?: string; // only for non-optimal
};

export type ScenarioChoice = {
  id: string;
  action: string;
  emoji: string;
  attemptResult: AttemptResult;

  // internal-only evaluation (never show as right/wrong)
  outcome: 'optimal' | 'suboptimal' | 'risky';
};

export type ScenarioDomain = {
  primary: DomainPrimary;
  secondary?: DomainPrimary[];
  curriculum?: { commonCore?: string[] | null; ngss?: string[] | null; casel?: string[] | null; cefr?: string | null };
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
  earnPotential: { thoughtfulPlanning: 0 | 1; efficientSolution: 0 | 1; novelStrategy: 0 | 2 };
  domainMultiplier: number; // from DOMAINS constant
  languageBonus?: 0 | 0.1;
};

export type PostSolutionAnalysis = {
  summary: string; // short positive summary
  deepDive?: {
    empathy: { score: number; explanation: string };
    longTermThinking: { score: number; explanation: string };
    fairness: { score: number; explanation: string };
  };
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

  challenge: string; // action-based
  choices: ScenarioChoice[];

  // UX rules per band:
  rationalePrompt?: { enabled: true; soft: true };

  // canonical gate config
  reflectionGate?: {
    triggersAfter: 3;
    questions: { text: string; required: true; minLength?: number }[];
  };

  // required for 12-15
  postSolutionAnalysis?: PostSolutionAnalysis;
};
```

### 1.2 Rationale prompt contract
- Display after each attempt
- Non-blocking
- Stored for analytics only

### 1.3 Reflection gate canonical behavior
- Attempt 1–3: immediate retry
- Attempt 4+: reflection gate required before retry

### 1.4 Tokens contract
- Only for `ageBand === '12-15'`
- Session scope: resets on new session
- Rounding: `floor` for multipliers

## 2) Engine plan (Logic Detectives)

### 2.1 Constants
- `DOMAINS` multipliers:
  - critical-thinking: 1.0
  - math: 1.2
  - science: 1.1
  - language: 0.9
  - creativity: 0.8
- `MULTIPLIER_ROUNDING = 'floor'`

### 2.2 Attempt tracking
- Storage is per scenario instance:
  - increments when a choice is attempted
  - resets when scenario id changes

### 2.3 Completion rule
- A scenario can be completed when the child chooses an `outcome: 'optimal'`.
- Suboptimal attempts show consequences and allow retry.

### 2.4 Token spend gates (12-15 only)
- Attempt 4+: retry requires reflection gate AND costs tokens (as configured).

## 3) UI plan

### 3.1 New component: `ScenarioCard`
Phases:
1. Scenario (show context)
2. Challenge
3. Choices (actions)
4. Attempt Result (3-step consequence reveal)
5. Soft one-sentence rationale prompt
6. Retry or Complete
7. Post-solution analysis (12-15 only: brief summary + button for deep dive)

### 3.2 Integration points
- Add a new play path for `logic-detectives` to use ScenarioQuestions instead of `logicQuestions`.
- Keep old `logicQuestions` file temporarily for rollback.

## 4) Data plan (create 5 stubs)

### 4.1 8–12 (3 stubs)
- Dom: critical-thinking
- Difficulty: easy/medium/hard
- Focus: concrete logical consequences, visible trade-offs

### 4.2 12–15 (2 stubs)
- Dom: critical-thinking (optionally one science later)
- Include planning tokens + post-solution analysis

## 5) Testing plan

### Unit tests
- ScenarioQuestions API returns correct schema
- Reflection gate trigger logic:
  - 0–3 attempts => no gate
  - attempt 4 => gate visible
- Token multiplier rounding uses floor

### Smoke test
- Start Logic Detectives, play through 1–2 scenarios
- Confirm no MCQ “correct/wrong” labels
- Confirm post-solution analysis visible only after completion for 12–15

## 6) Step-by-step execution checklist (do in order)

1. **Add types** for ScenarioQuestions (`src/types/scenarioQuestions.ts`).
2. **Add constants** for domains + multiplier rounding (`src/data/domains.ts` or similar).
3. **Create data pack** `src/data/scenarioQuestions/logicDetectives.ts` with 5 stubs.
4. **Create API** `src/api/scenarioQuestions.ts`.
5. **Create UI component** `ScenarioCard`.
6. **Wire into game flow** (`ThinkFeelGame.tsx` or a dedicated LogicDetectives route/component).
7. **Add tests**.
8. Run:
   - `npm test`
   - `npm run build`

## 7) Acceptance Criteria
- Logic Detectives uses ScenarioQuestions, not MCQ.
- ageBand is enforced for ScenarioQuestions without breaking legacy `ageGroup`.
- Reflection gate triggers after attempt 3 (gate on attempt 4).
- For 12–15: brief post-solution summary always appears, deep dive optional.
- Planning tokens exist only for 12–15 and apply floor rounding.
- Build + tests are green.
