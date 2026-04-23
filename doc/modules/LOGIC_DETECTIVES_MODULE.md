# Logic Detectives Module Architecture
**Module ID:** `logic-detectives`  
**Status:** Active — Content Authoring In Progress  
**Last Updated:** April 2026

---

## 1. Purpose & Pedagogical Role

Logic Detectives is the **Cognitive Reasoning pillar** of the Thinking OS. It develops a child's capacity for logical thinking — pattern recognition, cause-effect reasoning, deductive chains, critical analysis, and strategic decision-making.

Children play as "detectives" solving real-world reasoning puzzles. The framing is investigative and playful, never academic.

**Age span:** 3–17 (sub-skills gated by cognitive readiness)  
**Skill domain:** `LOGIC` (main), with sub-skills across 17 reasoning categories

---

## 2. Sub-Skill Taxonomy

| Sub-Skill ID | Friendly Name | Min Age | Eligible Bands |
|---|---|---|---|
| `LOGIC_SORTING` | Sorting & Classification | 3 | 3-5, 5-7, 8-10 |
| `LOGIC_PATTERNS` | Pattern Recognition | 3 | 3-5, 5-7, 8-10 |
| `LOGIC_SEQUENCING` | Sequencing | 4 | 3-5, 5-7, 8-10 |
| `LOGIC_CAUSE_EFFECT` | Cause & Effect | 5 | 5-7, 8-10 |
| `LOGIC_CONDITIONAL` | Conditional Reasoning | 5 | 5-7, 8-10 |
| `LOGIC_INDUCTIVE` | Inductive Reasoning | 8 | 8-10, 11-13 |
| `LOGIC_HYPOTHESIS` | Hypothesis Testing | 8 | 8-10, 11-13 |
| `LOGIC_SYSTEMS` | Systems Thinking | 8 | 8-10, 11-13 |
| `LOGIC_METACOGNITION` | Metacognition | 8 | 8-10, 11-13, 14-17 |
| `LOGIC_FORMAL` | Formal Logic | 8 | 8-10, 11-13 |
| `LOGIC_PERSPECTIVE_SHIFT` | Perspective Shifting | 8 | 8-10, 11-13 |
| `LOGIC_DEDUCTIVE` | Deductive Reasoning | 11 | 11-13, 14-17 |
| `LOGIC_CRITICAL` | Critical Thinking | 11 | 11-13, 14-17 |
| `LOGIC_STRATEGIC` | Strategic Thinking | 11 | 11-13, 14-17 |
| `LOGIC_INFERENCE` | Inference | 5 | 5-7, 8-10, 11-13 |
| `LOGIC_SPATIAL` | Spatial Reasoning | 5 | 5-7, 8-10 |
| `LOGIC_PROBABILITY` | Probability & Uncertainty | 11 | 11-13, 14-17 |

→ **Reference:** `doc/CANONICAL_SKILLS_ARCHITECTURE.md`, `doc/skill-taxonomy.master.json`

---

## 3. Question Architecture

### 3.1 Two Question Families

**Family 1: LogicPuzzleQuestion (Ages 3-7)**
- Concrete, visual, tangible
- Sorting, patterns, sequencing activities
- Max 3 choices (ages 3-5), max 4 (ages 5-7)
- Uses emoji, images, illustrated options
- No text-only buttons for under-7

**Family 2: ScenarioQuestion (Ages 8-17)**
- Real-world reasoning scenarios
- 3-step anti-guessing consequence chain
- Step 1 → Step 2 → Step 3 reveals thinking process
- `rationalePrompt` available (ages 8+)
- `reflectionGate` triggered after 3 attempts

### 3.2 Scenario Question Schema (Ages 8-17)

```typescript
{
  id: string                    // globally unique
  ageBand: string               // data-level: '8-12', '12-15' (maps to system bands)
  difficulty: DifficultyLevel   // 'easy' | 'medium' | 'hard' | 'expert'
  mainSkill: 'LOGIC'
  subSkill: string              // LOGIC_* sub-skill ID
  scenario: { text: LocalizedString }  // en + hi + es required
  challenge: LocalizedString
  choices: [{
    id: string
    action: LocalizedString
    outcome: 'optimal' | 'suboptimal'
    attemptResult: {
      step1: { text: LocalizedString }
      step2: { text: LocalizedString }
      step3: { text: LocalizedString }
    }
  }]
  reflectionGate: {
    triggersAfter: number
    questions: [{ text: LocalizedString; required: boolean; minLength?: number }]
  }
}
```

### 3.3 Age Band Mapping (Data vs System)

The data files use non-standard band labels that map to system bands:

| Data `ageBand` | System Band | Notes |
|---|---|---|
| `'3-5'` | `'3-5'` | Direct |
| `'5-7'` | `'5-7'` | Direct |
| `'8-12'` | `'8-10'` + `'11-13'` | Split across two system bands |
| `'12-15'` | `'14-17'` | Maps to top system band |
| `'15-17'` | `'14-17'` | Stored as `'12-15'` for map compatibility |

→ **Implementation:** `apps/web/src/components/game/logic-detectives/data/index.ts` (SCENARIO_BAND_MAP)

---

## 4. Question Set System

### 4.1 Golden Rule
**5 questions × 5 sets = 25 questions per sub-skill per eligible age band minimum**

### 4.2 Current Status (April 2026)

| Sub-Skill | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 | Status |
|---|---|---|---|---|---|---|
| LOGIC_SORTING | Set 0 (partial) | TODO | TODO | — | — | 🔴 Incomplete |
| LOGIC_PATTERNS | Set 0 (partial) | TODO | TODO | — | — | 🔴 Incomplete |
| LOGIC_SEQUENCING | Set 0 (partial) | TODO | TODO | — | — | 🔴 Incomplete |
| LOGIC_CAUSE_EFFECT | — | Set 0 (4Q) | TODO | — | — | 🟡 Near complete |
| LOGIC_STRATEGIC | — | — | — | Set 0 (1Q) | **Set 0 COMPLETE** ✅ | 🟡 Mixed |
| LOGIC_DEDUCTIVE | — | — | — | Set 0 (partial) | Set 0 (1Q) + Set 1 (2Q) | 🔴 Incomplete |
| LOGIC_CRITICAL | — | — | — | Set 0 (partial) | Set 0 (1Q) | 🔴 Incomplete |

**Complete sets (5/5 questions, ship-ready):**
- `logic-detectives:LOGIC_STRATEGIC:14-17:0` ✅ (`ld-strat-1215-001` through `ld-strat-1215-005`)

→ **Set registry:** `apps/web/src/components/game/logic-detectives/data/sets/index.ts`

### 4.3 Set ID Format
```
{moduleId}:{subSkillId}:{ageBand}:{setIndex}
e.g. logic-detectives:LOGIC_SORTING:3-5:0
```

---

## 5. Content Files Structure

```
apps/web/src/components/game/logic-detectives/
├── data/
│   ├── index.ts                          ← barrel, combined pools, coverage audit
│   ├── puzzlesAge3to5.ts                 ← LogicPuzzleQuestion (3-5)
│   ├── puzzlesAge5to7.ts                 ← LogicPuzzleQuestion (5-7)
│   ├── scenariosAge8to10.ts              ← ScenarioQuestion (8-10)
│   ├── scenariosAge11to13.ts             ← ScenarioQuestion (11-13)
│   ├── scenariosAge14to17.ts             ← ScenarioQuestion (14-17, Set 0 base)
│   ├── scenarios14to17_advanced.ts       ← Set 0 completions + Set 1 starts (Apr 2026)
│   ├── sortingQuestions.ts
│   ├── sequencingQuestions.ts
│   ├── perspectiveShiftQuestions.ts
│   ├── conditionalQuestions.ts
│   ├── inductiveQuestions.ts
│   ├── hypothesisQuestions.ts
│   ├── systemsThinkingQuestions.ts
│   ├── metacognitionQuestions.ts
│   ├── formalLogicQuestions.ts
│   ├── advancedReasoningQuestions.ts
│   └── sets/
│       └── index.ts                      ← QuestionSetDefinition registry
├── engine/
│   └── levelAgeGating.ts                 ← LEVEL_MIN_AGE, SUBSKILL_COVERAGE_REQUIREMENT
├── types/
│   └── core.ts                           ← ScenarioQuestion, LogicPuzzleQuestion
└── __tests__/
    ├── engine.test.ts
    ├── ageBand.test.ts
    ├── stateTransitions.integration.test.ts
    ├── content.compliance.test.ts
    ├── pedagogyRules.compliance.test.ts
    └── questionSetContinuity.integration.test.ts
```

---

## 6. Session Architecture

Logic Detectives uses the platform-level `SessionEngine` + `AdaptiveEngine`:

```
SessionEngine.nextQuestion()
  → AdaptiveEngine.decide()        ← ZPD, spacing, weakness, coverage
  → selectWithProgression()        ← current band → advance → fallback
  → SetAwareContentProvider        ← constrains to active question set
```

**Track separation:**  
Logic questions belong to the `'LOGICAL'` track. They alternate with `'EQ'` track questions in multi-module sessions. No Logic question belongs to the EQ pool — they are completely separate.

---

## 7. Age-Band Design Rules

### Ages 3-5 (Concrete / Pre-operational)
- Sorting, pattern, sequencing only — NO abstract reasoning
- Max 3 choices, all illustrated
- Concrete objects: animals, toys, food, daily routines
- TTS mandatory auto-play
- No text input

### Ages 5-7 (Early Concrete)
- Cause-effect introduced, simple if-then
- Max 4 choices, illustrated + short labels
- Scenarios: familiar school, home, playground contexts

### Ages 8-10 (Concrete Operational)
- Hypothesis testing, inductive reasoning, systems thinking
- Scenario format (3-step anti-guessing chain)
- Human characters (Maya, Sam)
- Reflection gate enabled

### Ages 11-13 (Early Formal)
- Deductive reasoning, critical thinking, formal logic
- Multi-premise arguments
- Peer context scenarios (school projects, social dynamics)

### Ages 14-17 (Formal Operational)
- Expert-level: modus tollens, Kantian ethics, game theory, Nash equilibria
- Near-adult scenarios: scientific, legal, ethical, economic
- Written reflection prompts (minLength: 25+)
- No characters — clean card UI

---

## 8. Adaptive Progression

### Advance (Exhaustion → Next Band)
When all complete sets in current age-band are finished:
→ `selectWithProgression(direction: 'advance')` picks `easy` sets from next band

### Fallback (Struggling → Previous Band)
When `AgeBandAdvisor` detects ≥60% failure rate:
→ `selectWithProgression(direction: 'fallback')` picks `hard` sets from previous band

→ **Reference:** `doc/QUESTION_SET_ARCHITECTURE.md §2`, `packages/pedagogy/src/strategies/AgeBandAdvisor.ts`

---

## 9. Content Authoring Status & Roadmap

**Immediate priority (Q2 2026):**
- Complete all Set 0 skeleton sets (fill Q2-Q5 for partial sets)
- LOGIC_SORTING:3-5 — needs Q4, Q5
- LOGIC_PATTERNS:3-5 — needs Q2-Q5
- LOGIC_SEQUENCING:3-5 — needs Q3-Q5
- LOGIC_CAUSE_EFFECT:5-7 — needs Q5

**Next priority:**
- Add Set 1 for all sub-skills with complete Set 0
- Add '11-13' sets for LOGIC_DEDUCTIVE, LOGIC_CRITICAL, LOGIC_STRATEGIC

**Full coverage target:**
~305 questions (17 sub-skills × avg 3.6 eligible bands × 5 questions)

---

## 10. Compliance Checklist (Pre-Ship)

- [ ] All 6 `__tests__/` files present and green
- [ ] Zero `isCorrect` — only `qualityRank` or `outcome: 'optimal' | 'suboptimal'`
- [ ] All `scenario.text`, `challenge`, `choices[].action` have `en + hi + es`
- [ ] No banned words: `wrong`, `incorrect`, `failed`, `game over`
- [ ] `QUESTION_SET_DEFINITIONS` exported from `data/sets/index.ts`
- [ ] `SUBSKILL_COVERAGE_REQUIREMENT` exported from `engine/levelAgeGating.ts`
- [ ] `content.compliance.test.ts` passes before engine tests
- [ ] No `TINY_EXPLORERS` question has `context: 'online'`
- [ ] No incomplete set (< 5 questions) is included in `getCompleteSets()`

---

## 11. Key Reference Documents

| Need | Document |
|------|---------|
| Scenario question spec | `doc/SCENARIOQUESTIONS_TECHNICAL.md` |
| Consequence question spec | `doc/CONSEQUENCE_QUESTIONS_TECHNICAL.md` |
| Reflection gate | `doc/REFLECTION_GATE_SPECIFICATION_V1.1.md` |
| Question set system | `doc/QUESTION_SET_ARCHITECTURE.md` |
| Skills taxonomy | `doc/CANONICAL_SKILLS_ARCHITECTURE.md` |
| Age cognitive limits | `doc/AGE_COGNITIVE_PROFILES.md` |
| Pedagogy rules | `doc/PEDAGOGY_REFERENCE.md` |
| Module dev law | `.github/MODULE_BIBLE.md` |
| Test rules | `.github/TEST_BIBLE.md` |

