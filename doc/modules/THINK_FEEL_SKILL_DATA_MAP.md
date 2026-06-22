# Think-Feel (EQ) — Skills & Sub-Skills Data Map

> **Purpose:** Complete mapping of EQ sub-skills → competencies → age gates → data coverage.
> Source of truth: `types/dimensions.ts`, `data/index.ts`, `doc/skill-taxonomy.master.json`

---

## 1. Sub-Skill Registry

### Sub-Skill IDs (canonical — from `EQ_SUB_SKILLS` const)

| Sub-Skill ID | Description | Min Age | Eligible Bands |
|---|---|---|---|
| `EQ_EMOTION_AWARENESS` | Recognising emotions in self and others by observing facial/body cues | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_SELF_AWARENESS` | Knowing your own emotional patterns and triggers | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_EMOTION_UNDERSTANDING` | Understanding why emotions arise in a given situation | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_SELF_REGULATION` | Managing strong feelings constructively (self-soothing, pause-and-respond) | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_EMPATHY` | Recognising and sharing others' feelings; perspective-taking in action | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_SOCIAL_SKILLS` | Communicating needs, navigating group dynamics, turn-taking | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_CONFLICT_RESOLUTION` | Resolving disagreements constructively; finding win-win approaches | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_RELATIONSHIPS` | Building and maintaining trusting relationships over time | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_ETHICS` | Making decisions aligned with fairness and care for others | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `EQ_RESILIENCE` | Bouncing back from setbacks; maintaining identity through difficulty | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |

---

## 2. Bloom Taxonomy Gates per Band

Per `doc/BLOOM_TAXONOMY_LAYER.md` — cumulative (each band adds to previous):

| Age Band | Allowed Bloom Levels | Primary cognitive mode |
|----------|---------------------|----------------------|
| 3-5 | REMEMBER, UNDERSTAND | Concrete: name emotions, recognise faces |
| 5-7 | + APPLY | Familiar scenarios, identify what helps |
| 8-10 | + ANALYZE | Why did this happen? What caused the feeling? |
| 11-13 | + EVALUATE | Is this response fair? What are trade-offs? |
| 14-17 | + CREATE | Design new approaches; reason about patterns |

---

## 3. Competency Breakdown per Sub-Skill

Each sub-skill has multiple competencies that questions may target. These are the cognitive operations a question must exercise.

### `EQ_EMOTION_AWARENESS`
- Naming basic emotions (joy, sadness, fear, anger, surprise)
- Reading facial/body expression cues
- Distinguishing intensity (a little sad vs very sad)
- Recognising mixed emotions (happy AND nervous)

### `EQ_SELF_AWARENESS`
- Identifying personal triggers
- Recognising body signals (heart racing = nervous)
- Knowing personal strengths and coping strategies
- Calibrating self-confidence accurately

### `EQ_EMOTION_UNDERSTANDING`
- Explaining why a character feels as they do
- Linking events to emotional responses
- Understanding that same event creates different feelings for different people
- Temporal dimension: emotions change over time

### `EQ_SELF_REGULATION`
- Pause-before-acting (stop-and-think)
- Using calming strategies (deep breath, count to 10)
- Managing disappointment without destructive behaviour
- Sustaining effort when frustrated

### `EQ_EMPATHY`
- Taking the emotional perspective of another character
- Responding to another's distress with compassionate action
- Distinguishing sympathy from empathy
- Recognising when empathy requires no words

### `EQ_SOCIAL_SKILLS`
- Assertive communication (stating needs without aggression)
- Active listening (reflecting back what was heard)
- Turn-taking and sharing
- Reading social cues in group contexts

### `EQ_CONFLICT_RESOLUTION`
- Identifying what each party needs
- Generating multiple solutions
- Evaluating fairness of each option
- Repairing relationships after conflict

### `EQ_RELATIONSHIPS`
- Trust-building behaviours
- Recognising reciprocity in friendships
- Navigating changing relationships (new school, breakup)
- Maintaining relationships across disagreements

### `EQ_ETHICS`
- Fairness: applying rules consistently
- Honesty vs kindness dilemmas
- Standing up for others (bystander ethics)
- Respecting others' autonomy

### `EQ_RESILIENCE`
- Cognitive reappraisal (finding a new meaning)
- Seeking social support
- Maintaining effort after failure
- Building identity that does not depend on outcomes

---

## 4. Context Pools per Age Band

Questions must rotate context to prevent habituation:

| Band | Allowed Contexts |
|------|-----------------|
| 3-5 | playground, classroom, home, new-place |
| 5-7 | playground, classroom, home, new-place |
| 8-10 | playground, classroom, home, new-place, **online** |
| 11-13 | playground, classroom, home, new-place, online |
| 14-17 | playground, classroom, home, new-place, online |

**`online` is BLOCKED for ages 3-5 and 5-7** (child safety rule).

---

## 5. Proximity Pool per Age Band

| Band | Allowed Proximity |
|------|------------------|
| 3-5 | stranger, friend, family (**no `self`**) |
| 5-7 | stranger, friend, family, self |
| 8-10 | all four |
| 11-13 | all four |
| 14-17 | all four |

**`self` proximity is BLOCKED for ages 3-5** (theory of mind not developed).

---

## 6. Track Distribution

Every question declares a `track`:
- **`EQ`** — empathy, emotion, relationship scenarios
- **`LOGICAL`** — problem-solving, logical social scenarios
- **`mindfulness`** — grounding/calming scenarios (Slot 0 only)

Pattern in `eqDimensionedQuestions.ts`:
```
tracks per 5-question set = ['EQ', 'LOGICAL', 'mindfulness', 'EQ', 'LOGICAL']
```

---

## 7. Data Coverage Audit

Coverage target (Golden Rule): **5 questions minimum** per sub-skill per eligible age band.
Declared in `data/index.ts → EQ_SUBSKILL_COVERAGE_REQUIREMENT`.

| Sub-Skill | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 | Total | Status |
|---|---|---|---|---|---|---|---|
| EQ_EMOTION_AWARENESS | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_SELF_AWARENESS | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_EMOTION_UNDERSTANDING | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_SELF_REGULATION | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_EMPATHY | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_SOCIAL_SKILLS | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_CONFLICT_RESOLUTION | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_RELATIONSHIPS | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_ETHICS | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| EQ_RESILIENCE | 5 | 5 | 5 | 5 | 5 | 25 | ✅ Target |
| **TOTAL** | **50** | **50** | **50** | **50** | **50** | **250** | |

---

## 8. Set Coverage Target (6 Sets per Sub-Skill per Band)

| Sub-Skill | Sets needed × 5 bands | Questions per sub-skill |
|---|---|---|
| Each of 10 sub-skills | 6 sets × 5 bands = 30 | 30 × 5 Qs = 150 |
| **All 10 sub-skills** | 300 sets total | 1,500 questions total target |

Current state: **250 questions** in dimensioned bank.
Missing: **~1,250 questions** to reach 6-sets-per-band target for all sub-skills.
The compliance test (`content.compliance.test.ts`) checks the **5-per-band minimum** (not the 6-set target).

---

## 9. Data File Ownership

| Sub-Skill | Primary data file | Secondary/legacy files |
|---|---|---|
| All 10 sub-skills | `eqDimensionedQuestions.ts` | age-band legacy files |
| Historical empathy, emotion | `data/index.ts` inline base | `consequenceQuestionsAges3to7Easy.ts` |
| All ages 3-5 legacy | `consequenceQuestionsAge3to5.ts` | — |
| All ages 8-10 legacy | `consequenceQuestionsAge8to10.ts` | — |
| All ages 11-13 legacy | `consequenceQuestionsAge11to13.ts` | — |
| All ages 14-17 legacy | `consequenceQuestionsAge14to17.ts` | — |

**Rule:** All new content MUST be added to `eqDimensionedQuestions.ts` using `EQQuestionDimensions` schema. Legacy `ConsequenceQuestion` files are frozen.

