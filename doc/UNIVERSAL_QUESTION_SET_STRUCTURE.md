# Universal Question Set Structure — All Modules

> **Version 1.1 — April 2026 (Bloom Layer)**
> Canonical file structure and rules for question content across ALL modules.

---

## 1. Golden Rule (Updated)

**6 sets × per sub-skill × per eligible age band.**
**2 questions × per (competency × Bloom level) × per eligible age band.**

Each set = 5 themed questions (or words). No exceptions. No partial sets ship.
Each set MUST contain ≥2 distinct competencies AND (when eligible) ≥2 distinct Bloom levels.

> Full Bloom Layer rules: `doc/BLOOM_TAXONOMY_LAYER.md` (P0 binding).
> Every question declares `subSkill` + `competencyId` + `bloomLevel` + `ageBand`.

---

## 2. Canonical File Structure (Every Module)

```
apps/web/src/components/game/<module>/
├── data/
│   ├── sets/
│   │   └── index.ts               → exports QUESTION_SET_DEFINITIONS: QuestionSetDefinition[]
│   │                                  + getCompleteSets()
│   │                                  + getSetCoverageAudit()
│   ├── <subSkillSlug>.ts           → question content arrays (1 file per sub-skill)
│   └── index.ts                    → aggregates all questions, re-exports sets
├── engine/
│   ├── evaluator.ts                → pure scoring logic
│   ├── gating.ts                   → age-band gating, MIN_SETS_PER_SUBSKILL=6
│   └── index.ts
├── types/
│   └── core.ts                     → module-specific question types
├── __tests__/
│   ├── engine.test.ts
│   ├── ageBand.test.ts
│   ├── stateTransitions.integration.test.ts
│   ├── content.compliance.test.ts
│   ├── pedagogyRules.compliance.test.ts
│   └── questionSetContinuity.integration.test.ts
└── manifest.ts
```

---

## 3. Question Content File Convention

### 3.1 File Naming

| Module | Sub-skill file pattern | Example |
|--------|----------------------|---------|
| Think-Feel (EQ) | `<subSkillSlug>Questions.ts` | `emotionAwarenessQuestions.ts` |
| Logic Detectives | `<subSkillSlug>Questions.ts` | `sortingQuestions.ts` |
| Creative Lab | `<subSkillSlug>Prompts.ts` | `divergentPrompts.ts` |
| Focus Arena | `<subSkillSlug>Challenges.ts` | `initiationChallenges.ts` |
| LanguageBee | `words/<cefrLevel>/<topic>.ts` | `words/a1/animals.ts` |
| Quest Builder | `quests/<questSlug>.ts` | `quests/recyclingHero.ts` |

### 3.2 Question ID Convention

```
{module-prefix}-{subSkill-slug}-{ageBand}-s{setIndex}-q{qIndex}

Examples:
  tf-emoaware-35-s1-q1     (Think-Feel, Emotion Awareness, 3-5, Set 1, Q1)
  ld-sort-35-s1-q1          (Logic Detectives, Sorting, 3-5, Set 1, Q1)
  cl-div-35-s1-q1           (Creative Lab, Divergent, 3-5, Set 1, Q1)
  fa-init-35-s1-q1          (Focus Arena, Initiation, 3-5, Set 1, Q1)
  lb-a1-animals-s1-q1       (LanguageBee, A1, Animals, Set 1, Q1)
  qb-recycling-35-s1-q1     (Quest Builder, Recycling, 3-5, Set 1, Q1)
```

### 3.3 Module Prefixes

| Module | Prefix |
|--------|--------|
| Think-Feel | `tf` |
| Logic Detectives | `ld` |
| Creative Lab | `cl` |
| Focus Arena | `fa` |
| LanguageBee | `lb` |
| Clock Master | `cm` |
| Quest Builder | `qb` |

---

## 4. Question Content Types (Per Module)

### 4.1 ScenarioQuestion (Think-Feel, Logic Detectives)

```typescript
interface ScenarioQuestion {
  id: string;                       // e.g., 'tf-emoaware-35-s1-q1'
  subSkillId: string;               // from skill-taxonomy.master.json
  ageBand: AgeBand;                 // '3-5' | '5-7' | '8-10' | '11-13' | '14-17'
  setId: string;                    // matches QuestionSetDefinition.id
  setIndex: number;                 // position within set (1-5)
  scenario: LocalizedString;        // en + hi + es required
  choices: ScenarioChoice[];        // max per age: 3-5→3, 5-7→4, 8+→4-5
  reflection?: LocalizedString;     // post-answer reflection text
  pedagogyTags?: string[];
}

interface ScenarioChoice {
  id: string;
  text: LocalizedString;
  qualityRank: 0 | 1 | 2 | 3;     // NEVER isCorrect boolean
  consequence: LocalizedString;     // what happens if you choose this
}
```

### 4.2 CreativePrompt (Creative Lab)

```typescript
interface CreativePrompt {
  id: string;                       // e.g., 'cl-div-35-s1-q1'
  subSkill: string;
  ageBand: AgeBand;
  setId: string;
  setIndex: number;
  prompt: LocalizedString;
  scaffold?: LocalizedString;       // optional hint for younger ages
  minIdeas: number;                 // fluency target (3 for 3-5, 5 for 8+)
  mode: 'creative';
}
```

### 4.3 ExecChallenge (Focus Arena)

```typescript
interface ExecChallenge {
  id: string;                       // e.g., 'fa-init-35-s1-q1'
  subSkill: string;
  ageBand: AgeBand;
  setId: string;
  setIndex: number;
  prompt: LocalizedString;
  timeBoxMs: number;                // time limit in milliseconds
  requiredSteps: number;
}
```

### 4.4 WordEntry (LanguageBee)

```typescript
interface WordEntry {
  id: string;                       // e.g., 'lb-a1-animals-s1-q1'
  word: LocalizedString;
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  topic: string;
  ageBand: AgeBand;
  setId: string;
  setIndex: number;
  pronunciation?: { en: string; hi: string; es: string };
  image?: string;
}
```

---

## 5. Set Registration (sets/index.ts)

Every module's `data/sets/index.ts` MUST export:

```typescript
import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';
import { generateSetId } from '@pequemente/pedagogy/question-set/types';

const MODULE_ID = '<module-id>';  // e.g., 'think-feel'

// One array per sub-skill
export const emotionAwarenessSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EQ_EMOTION_AWARENESS', '3-5', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EQ_EMOTION_AWARENESS',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 0,
    theme: 'Friendly Faces',
    cognitiveObjective: 'Identify 4 core emotions from facial cues',
    questionIds: ['tf-emoaware-35-s1-q1', ... , 'tf-emoaware-35-s1-q5'],
    pedagogyTags: ['emotion-recognition', 'concrete-visible'],
  },
  // ... sets 1-5 (minimum 6 sets per sub-skill per band)
];

// Combined export
export const QUESTION_SET_DEFINITIONS: readonly QuestionSetDefinition[] = [
  ...emotionAwarenessSets,
  // ... all sub-skill arrays
];

/** Get sets with exactly 5 questions — only these are selectable */
export function getCompleteSets(): QuestionSetDefinition[] {
  const REQUIRED_QUESTIONS = 5;
  return QUESTION_SET_DEFINITIONS.filter(s => s.questionIds.length >= REQUIRED_QUESTIONS);
}

/** Coverage audit: count complete sets per sub-skill per age band */
export function getSetCoverageAudit(): Record<string, Record<string, number>> {
  const audit: Record<string, Record<string, number>> = {};
  for (const set of getCompleteSets()) {
    if (!audit[set.subSkillId]) audit[set.subSkillId] = {};
    audit[set.subSkillId][set.ageBand] = (audit[set.subSkillId][set.ageBand] || 0) + 1;
  }
  return audit;
}
```

---

## 6. Adding New Sets — Developer Guide

### Step 1: Create questions in the sub-skill file

```typescript
// think-feel/data/emotionAwarenessQuestions.ts
export const emotionAwarenessSet2_3to5: ScenarioQuestion[] = [
  { id: 'tf-emoaware-35-s2-q1', ... },
  { id: 'tf-emoaware-35-s2-q2', ... },
  { id: 'tf-emoaware-35-s2-q3', ... },
  { id: 'tf-emoaware-35-s2-q4', ... },
  { id: 'tf-emoaware-35-s2-q5', ... },
];
```

### Step 2: Register the set

```typescript
// think-feel/data/sets/index.ts — add to emotionAwarenessSets[]
{
  id: generateSetId(MODULE_ID, 'EQ_EMOTION_AWARENESS', '3-5', 1),
  moduleId: MODULE_ID,
  subSkillId: 'EQ_EMOTION_AWARENESS',
  ageBand: '3-5',
  difficulty: 'easy',
  setIndex: 1,
  theme: 'Playground Feelings',
  cognitiveObjective: 'Recognize emotions from body language cues',
  questionIds: ['tf-emoaware-35-s2-q1', ... , 'tf-emoaware-35-s2-q5'],
  pedagogyTags: ['emotion-recognition', 'body-language'],
}
```

### Step 3: Done

`SetRegistry` discovers new sets automatically. Tests will pass if:
- Set has exactly 5 questions
- All questions exist in the data files
- Coverage audit shows ≥ 6 sets per sub-skill per eligible age band

---

## 7. Randomness Engine — How Sets Are Selected

### 7.1 Selection Priority

```
1. Teacher-created sets (priority=1) — picked first
2. Parent-created sets (priority=2)   — picked second
3. System sets (priority=0)          — default pool
```

### 7.2 Within Same Priority: Fisher-Yates Shuffle

Sets within the same priority tier are shuffled randomly.
The child never gets a predictable order.

### 7.3 Non-Repetition (Three Levels)

```
ISetProgressStore per child:
  ├── completedSetIds: ['tf:EMOAWARE:3-5:0', 'tf:EMOAWARE:3-5:1', ...]
  ├── activeSetId: 'tf:EMOAWARE:3-5:2'
  └── attemptedQuestionIds: ['q1', 'q2', ...]  ← global, never repeat
```

1. **Within-set:** Tracks which of 5 questions are answered
2. **Across-sets:** Completed set IDs excluded from selection
3. **Cross-session:** `getAllAttemptedQuestionIds()` ensures no question repeats

### 7.4 Wrap-Around (All Sets Exhausted)

When ALL sets for a sub-skill × all age bands are completed:
1. Clear `completedSetIds` for that sub-skill
2. Increment `cycleCount`
3. Re-shuffle and start fresh cycle
4. `attemptedQuestionIds` still prevents exact Q repetition within a cycle

### 7.5 Set Pool Expansion (Hot Reload)

When new sets are added to `data/sets/index.ts`:
- Available at the next session start
- No migration needed
- `SetRegistry` auto-discovers from `QUESTION_SET_DEFINITIONS`
- Existing `completedSetIds` still correct — new set has a new ID

---

## 8. Content Requirements Per Module

### 8.1 Think-Feel (EQ) — 11 sub-skills

| Sub-Skill | minAge | Eligible Bands | Sets/Band | Total Sets | Questions |
|-----------|--------|----------------|-----------|------------|-----------|
| EQ_MINDFULNESS | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 | 150 |
| EQ_EMOTION_AWARENESS | 3 | 5 bands | 6 | 30 | 150 |
| EQ_SELF_AWARENESS | 3 | 5 bands | 6 | 30 | 150 |
| EQ_EMOTION_UNDERSTANDING | 3 | 5 bands | 6 | 30 | 150 |
| EQ_SELF_REGULATION | 3 | 5 bands | 6 | 30 | 150 |
| EQ_EMPATHY | 3 | 5 bands | 6 | 30 | 150 |
| EQ_SOCIAL_SKILLS | 3 | 5 bands | 6 | 30 | 150 |
| EQ_CONFLICT_RESOLUTION | 3 | 5 bands | 6 | 30 | 150 |
| EQ_RELATIONSHIPS | 3 | 5 bands | 6 | 30 | 150 |
| EQ_ETHICS | 3 | 5 bands | 6 | 30 | 150 |
| EQ_RESILIENCE | 3 | 5 bands | 6 | 30 | 150 |
| **TOTAL** | | | | **330** | **1,650** |

### 8.2 Logic Detectives — 18 sub-skills

| Sub-Skill | minAge | Eligible Bands | Sets/Band | Total Sets | Questions |
|-----------|--------|----------------|-----------|------------|-----------|
| LOGIC_SORTING | 3 | 3-5, 5-7 | 6 | 12 | 60 |
| LOGIC_PATTERNS | 3 | 3-5, 5-7, 8-10 | 6 | 18 | 90 |
| LOGIC_COMPARING | 3 | 3-5, 5-7, 8-10 | 6 | 18 | 90 |
| LOGIC_SEQUENCING | 4 | 3-5, 5-7, 8-10 | 6 | 18 | 90 |
| LOGIC_CAUSE_EFFECT | 5 | 5-7, 8-10, 11-13 | 6 | 18 | 90 |
| LOGIC_CLASSIFICATION | 7 | 8-10, 11-13 | 6 | 12 | 60 |
| LOGIC_CONDITIONAL | 7 | 8-10, 11-13 | 6 | 12 | 60 |
| LOGIC_PROBLEM_SOLVING | 7 | 8-10, 11-13 | 6 | 12 | 60 |
| LOGIC_PERSPECTIVE_SHIFT | 8 | 8-10, 11-13, 14-17 | 6 | 18 | 90 |
| LOGIC_HYPOTHESIS | 8 | 8-10, 11-13 | 6 | 12 | 60 |
| LOGIC_SYSTEMS | 8 | 8-10, 11-13, 14-17 | 6 | 18 | 90 |
| LOGIC_ARGUMENTATION | 9 | 8-10, 11-13, 14-17 | 6 | 18 | 90 |
| LOGIC_DEDUCTIVE | 11 | 11-13, 14-17 | 6 | 12 | 60 |
| LOGIC_INDUCTIVE | 11 | 11-13, 14-17 | 6 | 12 | 60 |
| LOGIC_CRITICAL | 11 | 11-13, 14-17 | 6 | 12 | 60 |
| LOGIC_STRATEGIC | 11 | 11-13, 14-17 | 6 | 12 | 60 |
| LOGIC_METACOGNITION | 12 | 11-13, 14-17 | 6 | 12 | 60 |
| LOGIC_FORMAL | 13 | 14-17 | 6 | 6 | 30 |
| **TOTAL** | | | | **252** | **1,260** |

### 8.3 Creative Lab — 6 sub-skills

| Sub-Skill | minAge | Eligible Bands | Sets/Band | Total Sets | Questions |
|-----------|--------|----------------|-----------|------------|-----------|
| CREATE_DIVERGENT | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 | 150 |
| CREATE_REFRAMING | 6 | 5-7, 8-10, 11-13, 14-17 | 6 | 24 | 120 |
| CREATE_COMBINATION | 5 | 5-7, 8-10, 11-13, 14-17 | 6 | 24 | 120 |
| CREATE_QUESTIONING | 4 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 | 150 |
| CREATE_NARRATIVE | 4 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 | 150 |
| CREATE_AESTHETIC | 7 | 8-10, 11-13, 14-17 | 6 | 18 | 90 |
| **TOTAL** | | | | **156** | **780** |

### 8.4 Focus Arena — 8 sub-skills

| Sub-Skill | minAge | Eligible Bands | Sets/Band | Total Sets | Questions |
|-----------|--------|----------------|-----------|------------|-----------|
| EXEC_INITIATION | 4 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 | 150 |
| EXEC_PLANNING | 6 | 5-7, 8-10, 11-13, 14-17 | 6 | 24 | 120 |
| EXEC_FOCUS | 5 | 5-7, 8-10, 11-13, 14-17 | 6 | 24 | 120 |
| EXEC_INHIBITION | 4 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 | 150 |
| EXEC_FLEXIBILITY | 6 | 5-7, 8-10, 11-13, 14-17 | 6 | 24 | 120 |
| EXEC_COMPLETION | 5 | 5-7, 8-10, 11-13, 14-17 | 6 | 24 | 120 |
| EXEC_TIME_MGMT | 8 | 8-10, 11-13, 14-17 | 6 | 18 | 90 |
| EXEC_PRESENTATION | 8 | 8-10, 11-13, 14-17 | 6 | 18 | 90 |
| **TOTAL** | | | | **192** | **960** |

### Grand Total (Free Pillars)

| Module | Total Sets | Total Questions |
|--------|-----------|-----------------|
| Think-Feel (EQ) | 330 | 1,650 |
| Logic Detectives (LOGIC) | 252 | 1,260 |
| Creative Lab (CREATIVITY) | 156 | 780 |
| Focus Arena (EXEC) | 192 | 960 |
| **GRAND TOTAL** | **930** | **4,650** |

---

## 9. Compliance Test Contract

Every module's `content.compliance.test.ts` MUST assert:

```typescript
const MIN_SETS_PER_SUBSKILL_PER_BAND = 6;

describe('Content Coverage Compliance', () => {
  const audit = getSetCoverageAudit();
  
  for (const [subSkillId, bands] of Object.entries(ELIGIBLE_BANDS)) {
    for (const band of bands) {
      it(`${subSkillId} × ${band} has ≥ ${MIN_SETS_PER_SUBSKILL_PER_BAND} complete sets`, () => {
        expect(audit[subSkillId]?.[band] ?? 0)
          .toBeGreaterThanOrEqual(MIN_SETS_PER_SUBSKILL_PER_BAND);
      });
    }
  }
});
```

**Failing compliance = module DOES NOT ship.**

