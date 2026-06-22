# Question Set Architecture — All Modules

> **Version 1.1 — April 2026**
> Covers Logic Detectives, Think-Feel/EQ, LanguageBee, and all future modules.

---

## 1. Core Concept

A **Question Set** = 5 themed questions (or words) for one sub-skill × one age-band.
**Minimum: 6 sets per sub-skill per eligible age band** (updated from 5, April 2026).

> See `doc/UNIVERSAL_QUESTION_SET_STRUCTURE.md` for file structure & content requirements.
> See `doc/AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md` for batch content generation.
> See `doc/BLOOM_TAXONOMY_LAYER.md` for the Bloom Layer rules that govern set composition.

```
QuestionSetDefinition {
  id:                 "logic-detectives:LOGIC_SORTING:3-5:0"
  moduleId:           "logic-detectives"
  subSkillId:         "LOGIC_SORTING"
  ageBand:            "3-5"
  difficulty:         "easy"
  setIndex:           0           ← 0 = first set, 1 = second set (different theme)
  theme:              "Animal Friends Sorting"
  cognitiveObjective: "Group objects by a single visible attribute"
  questionIds:        [5 IDs]     ← each question carries its own competencyId + bloomLevel
  source?:            "system" | "teacher" | "parent"
  createdBy?:         "teacher-abc123"
  priority?:          0           ← lower = picked first
}
```

### Set composition rule (Bloom Layer — binding)

Each set of 5 MUST contain:
- **≥2 distinct competencies** (no single-competency sets)
- **≥2 distinct Bloom levels** when the age band has ≥2 eligible (per `BLOOM_GATING_BY_AGE`)
- **First question** at the lowest eligible Bloom level for the lead competency (warm-up)

Selector logic (in `QuestionSetSelector`) prefers sets that introduce the lowest
unmastered Bloom level first, then advance one level at a time per
`AdaptiveEngine.BloomProgressionStrategy` (see `UNIFIED_SESSION_ARCHITECTURE.md`).

---

## 2. Set Progression — How Sets Move Forward & Backward

### 2.1 Normal Flow (within an age-band)

```
Session 1: Set 0 (LOGIC_SORTING:3-5:0 — "Animal Friends")
Session 2: Set 1 (LOGIC_SORTING:3-5:1 — "Kitchen Helpers")    ← different theme!
Session 3: Set 2 (LOGIC_SORTING:3-5:2 — "Playground Colours")
...
Session 5: Set 4 (LOGIC_SORTING:3-5:4 — "Ocean Creatures")
Session 6: ← all 3-5 sets exhausted → ADVANCE to 5-7
```

### 2.2 Advance (sets exhausted → next age-band)

**Trigger:** All complete sets for current ageBand are done.
**Action:** `selectWithProgression(allSets, completed, age, minAge, 'advance')`
**Result:** Picks the first `easy` set from the next age-band.

```
Child age 6, current band 5-7
All LOGIC_SORTING:5-7 sets completed
→ Advance to LOGIC_SORTING:8-10:0 (easy)
```

**Already implemented:** `QuestionSetSelector.selectWithProgression()` + `AgeBandAdvisor.recommend()` with action `'level-up'`.

### 2.3 Fallback (struggling → previous age-band)

**Trigger:** `AgeBandAdvisor` detects severe struggling:
- Failure rate ≥ 60% in last 5 questions
- Average efficiency < 0.4
- Average attempts > 4

**Action:** `selectWithProgression(allSets, completed, age, minAge, 'fallback')`
**Result:** Picks a `hard` difficulty set from the previous age-band.

```
Child age 8, current band 8-10
Failing at LOGIC_PATTERNS:8-10 (easy) — 60% failure rate
→ Fallback to LOGIC_PATTERNS:5-7 (hard) — builds confidence with harder version of easier content
```

**Already implemented:** `AgeBandAdvisor.recommendForStruggling()` returns `'younger-age-band'` with `targetDifficulty: 'hard'`.

### 2.4 Decision Flow Diagram

```
SessionEngine.nextQuestion()
  │
  ├─ ISetProgressStore.getActiveSetProgress()
  │   └─ Has in-progress set? → RESUME it (session continuity)
  │
  ├─ AdaptiveEngine.decide()
  │   ├─ Strategy: spacing     → review mastered skill
  │   ├─ Strategy: weakness    → focus struggling skill
  │   ├─ Strategy: coverage    → breadth rotation
  │   ├─ Strategy: age-band    → advance or fallback
  │   └─ Strategy: zpd         → continue current
  │
  └─ QuestionSetSelector.selectWithProgression()
      ├─ direction='current'  → try current age-band
      ├─ direction='advance'  → try next age-band (easy)
      ├─ direction='fallback' → try previous age-band (hard)
      └─ null                 → all sets exhausted
```

---

## 3. Per-Module Set Architecture

### 3.1 Logic Detectives (17 sub-skills)

| Sub-Skill | Min Age | Age Bands | Sets per Band | Total Sets Needed |
|-----------|---------|-----------|---------------|-------------------|
| LOGIC_SORTING | 3 | 3-5, 5-7, 8-10 | 6 | 18 |
| LOGIC_PATTERNS | 3 | 3-5, 5-7, 8-10 | 6 | 18 |
| LOGIC_SEQUENCING | 4 | 3-5, 5-7, 8-10 | 6 | 18 |
| LOGIC_CAUSE_EFFECT | 5 | 5-7, 8-10 | 6 | 12 |
| LOGIC_PERSPECTIVE_SHIFT | 8 | 8-10, 11-13 | 6 | 12 |
| LOGIC_DEDUCTIVE | 11 | 11-13, 14-17 | 6 | 12 |
| LOGIC_CRITICAL | 11 | 11-13, 14-17 | 6 | 12 |
| LOGIC_STRATEGIC | 11 | 11-13, 14-17 | 6 | 12 |
| ... | ... | ... | 5 | ... |

**Set files:** `logic-detectives/data/sets/index.ts`
**Question files:** `logic-detectives/data/*.ts` (one per sub-skill)

### 3.2 Think-Feel / EQ (10 sub-skills — Canonical IDs)

> ⚠️ **MIGRATION NOTE (April 2026):** Legacy code uses `EQ_EMOTION_RECOGNITION`, `EQ_COMMUNICATION`, `EQ_PROBLEM_SOLVING`, `EQ_SOCIAL_AWARENESS`, `EQ_PERSPECTIVE_TAKING`. New content must use the canonical IDs below.

| Sub-Skill | Min Age | Age Bands | Sets per Band | Total Sets Needed |
|-----------|---------|-----------|---------------|-------------------|
| EQ_EMOTION_AWARENESS | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_SELF_AWARENESS | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_EMOTION_UNDERSTANDING | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_SELF_REGULATION | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_EMPATHY | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_SOCIAL_SKILLS | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_CONFLICT_RESOLUTION | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_RELATIONSHIPS | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_ETHICS | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |
| EQ_RESILIENCE | 3 | 3-5, 5-7, 8-10, 11-13, 14-17 | 6 | 30 |

**Total required: 1,500 EQ questions** (10 sub-skills × 5 bands × 6 sets × 5 questions)

**Set files:** `think-feel/data/sets/index.ts`

### 3.3 LanguageBee (5 CEFR-level sub-skills)

LanguageBee sets are **word-based** (5 words per set, not scenarios).

| Sub-Skill | CEFR | Min Age | Topics | Sets per Topic×Band | Note |
|-----------|------|---------|--------|---------------------|------|
| LANG_VOCAB_A1 | A1 | 3 | 8 topics | 6 | colours, animals, family, etc. |
| LANG_VOCAB_A2 | A2 | 5 | 8 topics | 6 | routines, feelings, school, etc. |
| LANG_VOCAB_B1 | B1 | 8 | 6 topics | 6 | travel, technology, etc. |
| LANG_VOCAB_B2 | B2 | 11 | 5 topics | 6 | abstract, identity, society |
| LANG_VOCAB_C1 | C1 | 14 | 4 topics | 6 | ethics, politics, literature |

**Set files:** `languagebee/data/sets/index.ts`
**Word files:** `languagebee/data/words/a1/*.ts`, `a2/*.ts`, `b1/*.ts`

**Custom Word Sets (Parent/Teacher):**
```typescript
// Parent provides 200 word IDs
const customSets = generateCustomWordSets(
  parentWordIds,       // 200 word IDs from parent
  'parent-abc123',     // who created them
  'parent',            // source
  '5-7',              // child's age band
  'A1',               // CEFR level
);
// → Generates 40 sets of 5 words each
// → Each set has source='parent', priority=2
// → Merged into SetRegistry alongside system sets
```

---

## 4. Non-Repetition Guarantee

```
Child profile → ISetProgressStore
  │
  ├─ completedSetIds: ['ld:SORTING:3-5:0', 'ld:SORTING:3-5:1', ...]
  ├─ activeSetId: 'ld:SORTING:3-5:2'    ← currently playing this
  └─ attemptedQuestionIds: ['q1', 'q2', 'q3', ...]  ← global, never repeat
```

**Three levels of non-repetition:**
1. **Within-set:** Progress tracks which of the 5 questions are answered
2. **Across-sets:** Completed set IDs are excluded from selection
3. **Cross-session:** `getAllAttemptedQuestionIds()` ensures no question ever repeats

---

## 5. Adding New Sets — Developer Guide

### Step 1: Create question data
```typescript
// logic-detectives/data/sorting-35-set1.ts
export const sortingSet1Questions: ScenarioQuestion[] = [
  { id: 'ld-sort-35-set1-001', ... },
  { id: 'ld-sort-35-set1-002', ... },
  // ... 5 total
];
```

### Step 2: Register the set
```typescript
// logic-detectives/data/sets/index.ts
{
  id: generateSetId('logic-detectives', 'LOGIC_SORTING', '3-5', 1),
  moduleId: 'logic-detectives',
  subSkillId: 'LOGIC_SORTING',
  ageBand: '3-5',
  difficulty: 'easy',
  setIndex: 1,  // ← second set for this sub-skill+band
  theme: 'Kitchen Helpers Sorting',
  cognitiveObjective: 'Sort kitchen items by shape, size, and use',
  questionIds: ['ld-sort-35-set1-001', ..., 'ld-sort-35-set1-005'],
  pedagogyTags: ['visual-classification', 'daily-life'],
}
```

### Step 3: Done
SetRegistry discovers it automatically. No other changes needed.

---

## 6. Custom Sets — Teacher/Parent Guide (Future UI)

### Teacher creates custom word set for LanguageBee:
1. Teacher enters 200 vocabulary words via Teacher Dashboard
2. System validates: LocalizedString (en+hi+es), age-appropriate
3. `generateCustomWordSets()` creates 40 sets of 5 words
4. Saved via `ICustomSetStore.saveCustomSet()`
5. At child's next session → `SetRegistry.registerCustomSets()`
6. Custom sets appear with `priority=1` (before system sets)

### Parent creates custom set:
Same flow, but `source='parent'`, `priority=2` (after teacher sets).

---

## 7. Randomness Engine — Set Selection Algorithm

### 7.1 Selection Priority Order

```
1. Teacher-created sets (source='teacher', priority=1) — always picked first
2. Parent-created sets (source='parent', priority=2)   — picked second
3. System sets (source='system', priority=0)           — default pool
```

### 7.2 Fisher-Yates Shuffle (Within Same Priority)

Sets within the same priority tier are shuffled using Fisher-Yates.
The child never gets a predictable order. Each session start re-shuffles.

### 7.3 Wrap-Around (All Sets Exhausted)

When ALL sets for a sub-skill across ALL eligible age bands are completed:
1. Clear `completedSetIds` for that sub-skill
2. Increment `cycleCount` in the child's progress store
3. Re-shuffle and start a fresh cycle
4. `attemptedQuestionIds` still prevents exact question repetition within a cycle
5. After 2+ cycles, even `attemptedQuestionIds` can be cleared for that sub-skill

### 7.4 Adding New Sets — Hot Reload

When new sets are appended to `data/sets/index.ts`:
- `SetRegistry` discovers them automatically at next session start
- Existing `completedSetIds` remain valid (new set has a new unique ID)
- No migration, no config change — just add and go
- Tests will require ≥6 complete sets per sub-skill/band before shipping

---

## 8. Key Files Reference

| File | Purpose |
|------|---------|
| `packages/pedagogy/src/question-set/types.ts` | Core types: QuestionSetDefinition, SetProgress, SetAssignment |
| `packages/pedagogy/src/question-set/QuestionSetSelector.ts` | Selection, progression, validation (pure logic) |
| `packages/pedagogy/src/question-set/SetRegistry.ts` | In-memory registry, breadth-first selection |
| `packages/pedagogy/src/adaptive-engine/AdaptiveEngine.ts` | Decides: advance, fallback, or continue |
| `packages/pedagogy/src/strategies/AgeBandAdvisor.ts` | Cross-age-band recommendations |
| `packages/shared/src/ports/ISetProgressStore.ts` | Port: persisting set progress |
| `packages/shared/src/ports/ICustomSetStore.ts` | Port: persisting custom sets |
| `apps/web/.../logic-detectives/data/sets/index.ts` | Logic module sets |
| `apps/web/.../think-feel/data/sets/index.ts` | EQ module sets |
| `apps/web/.../languagebee/data/sets/index.ts` | Language module sets + custom generator |

