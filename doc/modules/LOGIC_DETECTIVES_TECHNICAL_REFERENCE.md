# Logic Detectives — Technical Reference

> **Purpose:** Complete technical + functional guide for engineers, content authors, and external AI auditors.
> Source of truth: `apps/web/src/components/game/logic-detectives/`

---

## 1. Module Overview

Logic Detectives teaches **logical reasoning and critical thinking** through two distinct question families:
- **Ages 3-7** — concrete puzzle-style questions (`LogicPuzzleQuestion`): sorting, pattern recognition, cause-effect, sequencing
- **Ages 8-17** — scenario-based multi-step consequence chains (`ScenarioQuestion`): hypothesis, deductive, systems thinking

There is no binary "right/wrong" — every choice yields a `qualityRank` (0–3) and shows a consequence.

| Property | Value |
|----------|-------|
| Pillar | LOGIC |
| Age range | 3–17 (all 5 bands) |
| Path | `apps/web/src/components/game/logic-detectives/` |
| Status | ✅ Production (partial content) |

---

## 2. Directory Structure

```
logic-detectives/
  data/
    index.ts                       ← single import surface; allLogicPuzzles + allLogicScenarios pools
    puzzlesAge3to5.ts              ← LogicPuzzleQuestion for 3-5
    puzzlesAge5to7.ts              ← LogicPuzzleQuestion for 5-7
    scenariosAge8to10.ts           ← ScenarioQuestion for 8-10
    scenariosAge11to13.ts          ← ScenarioQuestion for 11-13
    scenariosAge14to17.ts          ← ScenarioQuestion for 14-17
    scenarios14to17_advanced.ts    ← LOGIC_STRATEGIC + LOGIC_DEDUCTIVE advanced content
    sortingQuestions.ts            ← LOGIC_SORTING dedicated file
    sequencingQuestions.ts         ← LOGIC_SEQUENCING dedicated file
    perspectiveShiftQuestions.ts   ← LOGIC_PERSPECTIVE_SHIFT dedicated file
    conditionalQuestions.ts        ← LOGIC_CONDITIONAL (puzzles + scenarios)
    inductiveQuestions.ts          ← LOGIC_INDUCTIVE dedicated file
    hypothesisQuestions.ts         ← LOGIC_HYPOTHESIS dedicated file
    systemsThinkingQuestions.ts    ← LOGIC_SYSTEMS dedicated file
    metacognitionQuestions.ts      ← LOGIC_METACOGNITION dedicated file
    formalLogicQuestions.ts        ← LOGIC_FORMAL dedicated file
    argumentationQuestions.ts      ← LOGIC_ARGUMENTATION dedicated file
    advancedReasoningQuestions.ts  ← LOGIC_DEDUCTIVE + LOGIC_CRITICAL + LOGIC_STRATEGIC
    sets/                          ← question-set definitions
  engine/
    levelAgeGating.ts    ← LEVEL_MIN_AGE, SUBSKILL_MIN_AGE, SUBSKILL_COVERAGE_REQUIREMENT
    difficulty.ts        ← getDifficultyConfig per age band
    evaluator.ts         ← evaluateScenarioChoice + evaluatePuzzleChoice → EvaluationResult
    learningCycle.ts     ← 5-phase FSM: concept → evaluate → reflect → reinforce → progress
    reflectionGate.ts    ← 5-state FSM: idle → notice → explain → fix_attempt → transfer → complete
    tokenEngine.ts       ← planning token budget (ages 14-17 only)
    conceptIntro.ts      ← concept-introduction card generator
    index.ts
  types/
    core.ts              ← all types: LogicPuzzleQuestion, ScenarioQuestion, EvaluationResult, etc.
  state/                 ← game state management
  ui/                    ← UI components
  i18n/                  ← module-owned translations
  __tests__/             ← 6 mandatory test files
```

---

## 3. Question Schemas

### 3.1 Puzzle Family: `LogicPuzzleQuestion` (ages 3-7)

```typescript
interface LogicPuzzleQuestion {
  id: string;              // e.g. "ld-sort-35-001"
  ageBand: '3-5' | '5-7'; // ONLY these two bands
  difficulty: 'easy';      // always 'easy' for this family
  
  interactionType: PuzzleInteractionType; // see §3.1.1
  
  scenario: {
    setup: LocalizedString;    // story setup — en + hi + es required
    character?: string;        // optional character name
    visualAsset?: string;      // optional image path
  };
  
  challenge: LocalizedString;  // the question being asked
  
  choices: LogicPuzzleChoice[];
  
  feedback?: {
    bestChoice: string;            // id of rank-0 choice
    scaffoldHint: LocalizedString; // hint shown after suboptimal choice
  };
  
  subSkill: string;    // LOGIC_* ID from canonical taxonomy
  tags?: string[];
  optimalTimeSeconds?: number;
}

interface LogicPuzzleChoice {
  id: string;             // 'a' | 'b' | 'c'
  text: LocalizedString;  // choice text
  emoji: string;          // visual cue (required for ages 3-7)
  qualityRank: QualityRank; // 0 | 1 | 2 | 3 — NEVER isCorrect
  consequence: LocalizedString; // what happens after this choice
}
```

#### 3.1.1 `PuzzleInteractionType` Values

| Type | Description | Allowed Ages |
|------|-------------|-------------|
| `image-choice` | Tap a picture | 3-5 |
| `yes-no` | Simple binary choice | 3-5 |
| `what-next` | Sequence completion | 3-5, 5-7 |
| `pattern-completion` | Fill missing pattern item | 3-5, 5-7 |
| `scenario-choice` | Short story, pick next | 3-5, 5-7 |
| `drag-sort` | Drag into labelled bucket | 3-7 |
| `drag-match` | Drag to matching pair | 5-7 |

### 3.2 Scenario Family: `ScenarioQuestion` (ages 8-17)

Defined in `@pequemente/shared/types/scenarioQuestions` and re-exported from `types/core.ts`.

```typescript
interface ScenarioQuestion {
  id: string;              // e.g. "ld-hyp-810-001"
  ageBand: string;         // stored as '8-12' or '12-15' (see §7 band mapping)
  difficulty: ScenarioDifficulty; // 'medium' | 'hard' | 'advanced'
  
  domain: ScenarioDomain;  // thematic domain (science, social, civic, etc.)
  subSkill?: string;       // LOGIC_* ID
  
  scenario: {
    setup: LocalizedString;    // context/premise
    character?: string;
    situation?: LocalizedString;
  };
  
  // 3-step consequence chain (anti-guessing)
  steps: ConsequenceStep[]; // each step has choices + qualityRanked outcomes
  
  choices: ScenarioChoice[];  // top-level choices
  
  tokenConfig?: TokenConfig;       // 14-17 only
  postSolutionAnalysis?: PostSolutionAnalysis; // 14-17 only
  reflectionGateConfig?: ReflectionGateConfig;
  
  tags?: string[];
}

interface ScenarioChoice {
  id: string;
  action: LocalizedString;
  outcome: ScenarioChoiceOutcome;  // 'optimal' | 'good' | 'suboptimal' | 'risky'
  consequence: ConsequenceStep;
}

type ScenarioChoiceOutcome = 'optimal' | 'good' | 'suboptimal' | 'risky';
```

**`outcome` maps directly to `qualityRank`:**
```
'optimal'    → 0
'good'       → 1
'suboptimal' → 2
'risky'      → 3
```

---

## 4. Session Engine

### 4.1 Learning Cycle FSM (`learningCycle.ts`)

5 phases in order:

```
concept → evaluate → reflect → reinforce → progress
```

| Phase | Description |
|-------|-------------|
| `concept` | First question in session: concept introduction card shown first |
| `evaluate` | Active question: child makes choice, outcome shown |
| `reflect` | Reflection gate: fires after 4+ suboptimal attempts |
| `reinforce` | Practice with scaffolding (same skill, slightly easier) |
| `progress` | Advance to next level/skill band |

**`getLearningPhase(sessionQuestionIndex, hasReflected)` logic:**
```
index === 0          → 'concept'
!hasReflected        → 'evaluate'
else                 → 'reinforce'
```

### 4.2 Session Flow (full)

```
Child opens Logic Detectives
      ↓
getAgeBand(playerAge) → band
getDifficultyConfig(band) → DifficultyConfig
      ↓
getLearningPhase(0, false) → 'concept'
conceptIntro card shown for active sub-skill
      ↓
question from pool served (filtered by ageBand + subSkill)
      ↓
Child selects choice
      ↓
evaluateScenarioChoice(choice, ageBand, attemptNumber)
  OR evaluatePuzzleChoice(qualityRank, ageBand, subSkill)
  → EvaluationResult { qualityRank, outcomeTag, supportMessage, shouldTriggerReflection }
      ↓
shouldTriggerReflection?
  ├─ NO: advance, show outcome, next question
  └─ YES (attempt ≥ 4 AND qualityRank > 1):
        reflectionGate FSM: idle → notice → explain → fix_attempt → transfer → complete
      ↓
advanceCycle(phase) → next phase
      ↓
questionsPerSession[band] reached? → end session
```

### 4.3 Questions Per Session (from `difficulty.ts`)

| Band | Questions | Session limit | Max choices | TTS | Reflection type |
|------|-----------|--------------|-------------|-----|----------------|
| 3-5 | 3 | 15 min | 3 | auto | emoji-face |
| 5-7 | 4 | 20 min | 4 | auto (3s delay) | mc-know-or-guess |
| 8-10 | 5 | 25 min | 5 | on-demand | strategy-mc |
| 11-13 | 6 | 30 min | 6 | on-demand | free-text |
| 14-17 | 7 | 40 min | 7 | off | free-text |

### 4.4 Age-Band → Level Map (`levelAgeGating.ts`)

```
Level 0 (age 3+)  — band '3-5': sorting, patterns, comparing
Level 1 (age 5+)  — band '5-7': sequencing
Level 2 (age 8+)  — band '8-10': cause-effect, classification, conditional, problem-solving + ScenarioQuestion begins
Level 3 (age 11+) — band '11-13': deductive, inductive, critical, strategic
Level 4 (age 14+) — band '14-17': metacognition, formal logic
```

---

## 5. Evaluator (`evaluator.ts`)

### 5.1 `evaluateScenarioChoice`

```
Input:  ScenarioChoice, LogicAgeBand, attemptNumber
Output: EvaluationResult

qualityRank = OUTCOME_TO_RANK[choice.outcome]
              ('optimal'→0, 'good'→1, 'suboptimal'→2, 'risky'→3)

shouldTriggerReflection = qualityRank > 1 AND attemptNumber >= 4
```

Key rule: **qualityRank 1 ('good') promotes WITHOUT reflection** (Decision D1). Reflection is reserved for suboptimal + risky patterns.

### 5.2 `evaluatePuzzleChoice`

```
Input:  QualityRank (pre-computed), LogicAgeBand, subSkill
Output: EvaluationResult

shouldTriggerReflection = false  (NEVER for ages 3-7)
```

### 5.3 Support Messages (age-banded, no "Wrong")

Each `qualityRank × ageBand` combination has a localised `supportMessage` that:
- For rank 0: celebrates the thinking strategy used
- For rank 1: acknowledges + invites deeper exploration
- For rank 2: names the side-effect, asks for refinement
- For rank 3: names the new problem created, invites revision

---

## 6. Reflection Gate (`reflectionGate.ts`)

### 6.1 5-State FSM

```
idle → notice → explain → fix_attempt → transfer → complete
```

| State | Prompt style | Example (English, ages 8-10) |
|-------|-------------|------------------------------|
| `idle` | (not active) | — |
| `notice` | What pattern did you see? | "What pattern do you notice across your tries?" |
| `explain` | Why did it happen? | "Why do you think that choice created that result?" |
| `fix_attempt` | What would you change? | "What will you do differently on the next attempt?" |
| `transfer` | Where else does this apply? | "Think of a real situation where this same thinking would help." |
| `complete` | Celebration | "Reflection complete — you are thinking like a detective." |

### 6.2 Trigger Condition

```
REFLECTION_TRIGGER_THRESHOLD = 4
shouldTriggerGate(attemptCount) = attemptCount >= 4
```

Gate opens on the **4th+ attempt** (after 3 suboptimal tries). Never opens for ages 3-7.

### 6.3 Skill-Specific Reflection Prompts

Every sub-skill has dedicated `notice` + `strategy` prompts per age band in `SKILL_REFLECTION_PROMPTS`. These are **more specific** than the generic FSM prompts.
Example for `LOGIC_CONDITIONAL` at age 11-13:
- notice: "I missed one condition"
- strategy: "There are two conditions — let's check both"

---

## 7. Planning Token Engine (`tokenEngine.ts`)

**Ages 14-17 only** (`enablePlanningTokens: true`).

```
TOKEN_START = 10 (session max)
canSpend(budget, cost) = budget.remaining >= cost
earnToken(budget) = { ...budget, remaining: min(remaining + 1, max) }
```

Tokens let older teens "buy" additional context clues before answering. This teaches deliberate information-gathering as a thinking strategy.

---

## 8. Data File Map & Combined Pools

### 8.1 `allLogicPuzzles` (LogicPuzzleQuestion[])

Composed from:
```
puzzlesAge3to5     + sortingQuestions + sequencingQuestions +
conditionalPuzzles + puzzlesAge5to7
```

### 8.2 `allLogicScenarios` (ScenarioQuestion[])

Composed from:
```
scenariosAge8to10 + scenariosAge11to13 + scenariosAge14to17 +
strategicAdvanced + deductiveAdvanced +
perspectiveShiftQuestions + conditionalScenarios +
inductiveQuestions + hypothesisQuestions + systemsQuestions +
metacognitionQuestions + formalLogicQuestions +
argumentationQuestions + deductiveQuestions +
criticalThinkingQuestions + strategicQuestions
```

### 8.3 ageBand Normalization Note

Scenario files store `ageBand` as:
- `'8-12'` → covers module bands `'8-10'` AND `'11-13'`
- `'12-15'` → covers module band `'14-17'`

`getSubSkillCoverageAudit()` handles this mapping via `SCENARIO_BAND_MAP`.

---

## 9. Coverage Requirement (Golden Rule)

Declared in `engine/levelAgeGating.ts → SUBSKILL_COVERAGE_REQUIREMENT`.
Minimum: **5 questions per sub-skill per eligible age band**.

