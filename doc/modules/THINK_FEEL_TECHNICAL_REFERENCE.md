# Think-Feel (EQ) — Technical Reference

> **Purpose:** Complete technical + functional guide for engineers, content authors, and external AI auditors.
> Source of truth: `apps/web/src/components/game/think-feel/`

---

## 1. Module Overview

Think-Feel is the **Emotional Intelligence (EQ) module**. It presents consequence-based social scenarios where a child selects how a character responds. There is no binary "right/wrong" — every choice has a graded `qualityRank` (0–3) and reveals a consequence that teaches empathy through outcome awareness.

| Property | Value |
|----------|-------|
| Pillar | EQ |
| Age range | 3–17 (all 5 bands) |
| Path | `apps/web/src/components/game/think-feel/` |
| Status | ✅ Production |

---

## 2. Directory Structure

```
think-feel/
  data/
    index.ts                        ← single data import surface
    eqDimensionedQuestions.ts       ← 250 EQ_* questions (10 sub-skills × 5 bands × 5 Qs)
    consequenceQuestionsAge3to5.ts  ← legacy ConsequenceQuestion bank, ages 3-5
    consequenceQuestionsAges3to7Easy.ts
    consequenceQuestionsExtended.ts
    consequenceQuestionsAge8to10.ts
    consequenceQuestionsAge11to13.ts
    consequenceQuestionsAge14to17.ts
    sets/                           ← question-set definitions (6 sets per sub-skill per band)
  engine/
    sessionRules.ts       ← 6 sequencing rules + pickNextQuestion + advanceSequenceState
    sessionContinuity.ts  ← resume/start/assign/record — persistence layer
    reflectionGate.ts     ← reflection FSM: fires when qualityRank ≥ 2
    ageBand.ts            ← band helper functions
    gamificationConfig.ts ← identity-language config (no points/badges)
    postSessionBandHook.ts← band-promotion post-session hook
    index.ts
  types/
    dimensions.ts   ← EQQuestionDimensions, all dimension types, EQ_SUB_SKILLS const
    core.ts
    index.ts
  i18n/             ← module-owned translations
  __tests__/        ← 6 mandatory test files
```

---

## 3. Question Schema

### 3.1 Primary Schema: `EQQuestionDimensions`

Used by `eqDimensionedQuestions.ts` (the **canonical, dimensioned** question bank). Every field is required.

```typescript
interface EQQuestionDimensions {
  // Identity
  id: string;               // globally unique, e.g. "eq-empathy-3-5-s0-1"
  subSkill: EQSubSkillId;   // canonical EQ_* ID from skill-taxonomy.master.json
  ageBand: AgeBand;         // '3-5' | '5-7' | '8-10' | '11-13' | '14-17'

  // Session-sequencing dimensions (used by engine/sessionRules.ts)
  context: QuestionContext;           // 'playground'|'classroom'|'home'|'new-place'|'online'
  perspective: Perspective;           // 'actor'|'observer'|'recipient'|'bystander'
  emotionalProximity: EmotionalProximity; // 'stranger'|'friend'|'family'|'self'
  regulationRequired: 1 | 2 | 3;     // emotional load — 3 = HIGH, gated by childRegulationScore
  track: QuestionTrack;               // 'EQ' | 'LOGICAL' | 'mindfulness'

  // Content
  scenario: { text: LocalizedString };  // en + hi + es + fr + ar + de
  choices: ReadonlyArray<{
    id: string;
    action: LocalizedString;        // what the character does
    qualityRank: 0 | 1 | 2 | 3;    // 0 = most empathic, 3 = least — NEVER isCorrect
    outcome: { text: LocalizedString }; // consequence text shown after choice
  }>;
}
```

**Key invariants enforced by the engine (not the type system):**
- `qualityRank` NEVER expresses correctness — always expressed as empathic quality gradient
- `'online'` context → only for bands `'8-10'`, `'11-13'`, `'14-17'`
- `'self'` proximity → only for bands `'5-7'` and older
- `regulationRequired = 3` → never served when `childRegulationScore < 3`

### 3.2 Legacy Schema: `ConsequenceQuestion` (backward-compat)

Used by `consequenceQuestionsAge*.ts` files. These are richer objects still supported via `allConsequenceQuestions`.

```typescript
interface ConsequenceQuestion {
  id: string;
  scenario: {
    setup: LocalizedString;
    character: string;
    emotion: string;
    otherCharacters?: string[];
  };
  challenge: LocalizedString;       // the question prompt
  choices: Array<{
    id: string;
    action: LocalizedString;
    consequence: {
      immediate: LocalizedString;
      characterReaction: string;    // 'calm'|'happy'|'frustrated'|'sad'|'relieved'|'proud'
      situationChange: 'improves'|'worsens'|'stays-same';
      longTermHint?: LocalizedString;
    };
    thinkingPattern: string;        // e.g. "Self-regulation + Communication"
    helpfulness: 1|2|3|4|5;        // internal scoring, never shown to child
    emoji: string;
  }>;
  reflection: {
    prompt: LocalizedString;
    insightToReveal: LocalizedString;
  };
  skill: string;                    // legacy short-form, e.g. "empathy"
  ageGroup: string;                 // legacy band, e.g. "5-7"
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
}
```

---

## 4. Session Engine

### 4.1 Session Flow

```
Child opens Think-Feel
      ↓
resumeOrStartSession(progress, setQuestionIds)
      ↓
  active set found?
  ├─ YES: remaining Qs > 0 → resume (keep SessionSequenceState)
  │       remaining Qs = 0 → mark set mastered, clear activeSetId
  └─ NO:  assignSet(progress, nextSetId)
      ↓
pickNextQuestion(pool, state, ageBand, completedIds, sessionSeed)
      ↓
  → applies 6 rules → returns EQQuestionDimensions | null
      ↓
Child sees scenario + choices
      ↓
Child selects choice
      ↓
evaluateReflectionGate(input) → shouldFire?
  ├─ NO (qualityRank < 2): advance immediately
  └─ YES (qualityRank ≥ 2): show reflection gate → exit choice (retry/micro/course)
      ↓
recordAnswer(progress, question, advanceSequenceState(state, question))
      ↓
isSetMastered? → mark complete if all set Qs answered
      ↓
isSessionComplete(state, ageBand)? → end session
```

### 4.2 The 6 Sequencing Rules (`sessionRules.ts`)

| Rule | Name | Logic |
|------|------|-------|
| 1 | Context Rotation | `q.context !== state.lastContext` |
| 2 | Perspective Coverage | All 4 perspectives must appear in a 6-Q session |
| 3 | Regulation Gate | `q.regulationRequired === 3` only when `childRegulationScore ≥ 3`. `self` proximity also gated. |
| 4 | Sub-Skill Window | Exclude last 2 sub-skills served (window size = 2) |
| 5 | Slot Constraint | Slot 0 = `track:'mindfulness'`; Slot 1 = `emotionalProximity:'stranger'`; Slots 2+ = not mindfulness |
| 6 | Track Alternation | `EQ` and `LOGICAL` tracks must alternate; `mindfulness` is neutral |

All rules run as guard clauses in `isEligibleForSlot()` — **all must pass**. Evaluation order is: age-band gate → slot constraint → context → regulation → sub-skill window → track.

### 4.3 Session Limits by Age Band

```
'3-5':   3 questions
'5-7':   4 questions
'8-10':  5 questions
'11-13': 6 questions
'14-17': 6 questions
```

### 4.4 Question Shuffling

`pickNextQuestion` uses a **seeded LCG shuffle** (`seededShuffle`). Seed is derived from `profileId + timestamp` via a hash function. This ensures:
- Different sessions see different orderings
- Same session-resume sees same ordering (consistent UX on app restart)

---

## 5. Question Set System

### 5.1 Relationship

```
Sub-skill (e.g. EQ_EMPATHY)
  └── Age band (e.g. '5-7')
        └── Set 0 → 5 questions
        └── Set 1 → 5 questions
        └── Set 2 → 5 questions
        └── Set 3 → 5 questions
        └── Set 4 → 5 questions
        └── Set 5 → 5 questions
        (6 sets × 5 questions = 30 per sub-skill per band target)
```

### 5.2 Set Lifecycle

1. **Assign**: `assignSet(progress, setId)` — rejects if already mastered
2. **Active**: questions from set served via `pickNextQuestion`
3. **Mastered**: all 5 Qs answered → `completedSetIds` grows, `activeSetId → null`
4. **Non-repeatable**: mastered sets are **never re-assigned** (global non-repetition guarantee)
5. **Cross-set non-repetition**: `answeredQuestionIds` is a global list — same question never served twice even in different sets

### 5.3 `EQSessionProgress` (persisted state)

```typescript
interface EQSessionProgress {
  profileId: string;
  activeSetId: string | null;
  completedSetIds: readonly string[];       // mastered sets — never re-assigned
  answeredQuestionIds: readonly string[];   // global dedup list
  sessionState: SessionSequenceState;       // 6-rule state within current session
  ageBand: AgeBand;
  lastActivityAt: number;                   // epoch ms
  sessionSeed: number;                      // for deterministic shuffle
}
```

**Storage key:** `eq_session_progress_{profileId}` in localStorage. Serialized via `JSON.stringify`.

### 5.4 `SessionSequenceState` (within-session tracking)

```typescript
interface SessionSequenceState {
  questionsServed: number;
  lastContext: QuestionContext | null;
  lastSubSkills: readonly string[];        // last 2 served (Rule 4 window)
  perspectivesUsed: readonly Perspective[]; // Rule 2 coverage
  lastTrack: QuestionTrack | null;         // Rule 6 alternation
  childRegulationScore: number;            // 1–5, controls Rule 3
}
```

---

## 6. Reflection Gate (`reflectionGate.ts`)

### 6.1 Trigger Condition

Gate fires when child's choice `qualityRank >= 2` (suboptimal or risky).

### 6.2 Three Exits

| Exit | Available | Description |
|------|-----------|-------------|
| `retry` | All bands | Immediate retry of same scenario |
| `micro` | 5-7+ | 60-second micro-lesson, then retry |
| `course` | 8-10+ | Redirect to targeted course for that skill/sub-skill |

### 6.3 Gate Language Formula (3 steps — never skip)

```
Step 1: VALIDATE   — honour the choice, never say "wrong"
Step 2: REFRAME    — show consequence from other character's perspective
Step 3: INVITE     — curiosity-hook to try again
```

### 6.4 Gate Characters per Age Band

| Band | Character | Style |
|------|-----------|-------|
| 3-5 | Benny Bear | animal-curiosity |
| 5-7 | Luna Owl | character-story |
| 8-10 | Maya | human-consequence |
| 11-13 | (none) | peer-framing |
| 14-17 | (none) | insight-first |

### 6.5 Under-7 Active Reflection Rule

Ages `'3-5'` and `'5-7'` **must** render the gate as **interactive** (tap/choose). NEVER render as passive text. `ReflectionGateOutput.isInteractive === true` for these bands.

---

## 7. Data File Map

| File | Content | Age bands |
|------|---------|-----------|
| `eqDimensionedQuestions.ts` | 10 sub-skills × 5 bands × 5 Qs = 250 questions (EQQuestionDimensions) | All |
| `consequenceQuestionsAge3to5.ts` | Legacy ConsequenceQuestion, ages 3-5 | 3-5 |
| `consequenceQuestionsAges3to7Easy.ts` | Legacy easy pool, ages 3-7 | 3-5, 5-7 |
| `consequenceQuestionsExtended.ts` | Additional legacy questions | 5-7, 8-10 |
| `consequenceQuestionsAge8to10.ts` | Legacy bank, ages 8-10 | 8-10 |
| `consequenceQuestionsAge11to13.ts` | Legacy bank, ages 11-13 | 11-13 |
| `consequenceQuestionsAge14to17.ts` | Legacy bank, ages 14-17 | 14-17 |
| `sets/` | Question set definitions — 6 sets per sub-skill per band | All |

**Combined export:** `allConsequenceQuestions` = all legacy arrays merged.
**Dimensioned export:** `EQ_DIMENSIONED_QUESTIONS` from `eqDimensionedQuestions.ts`.

---

## 8. Coverage Requirement (Golden Rule)

Declared in `data/index.ts → EQ_SUBSKILL_COVERAGE_REQUIREMENT`:

```
Minimum: 5 questions per sub-skill per eligible age band
Sets: 6 sets per sub-skill per eligible age band (target, enforced by content.compliance.test.ts)
```

All 10 sub-skills are eligible for all 5 bands (min age = 3 for all EQ sub-skills).

