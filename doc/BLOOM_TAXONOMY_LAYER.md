# 🧠 BLOOM'S TAXONOMY LAYER
## The Vertical Axis of the Thinking OS

**Version:** 1.0  
**Created:** April 24, 2026  
**Status:** P0 — Binding for ALL Modules (existing + new)  
**Source:** Anderson & Krathwohl (2001), *A Taxonomy for Learning, Teaching, and Assessing*  
**Authority:** Read this BEFORE authoring any new question, before adding any new sub-skill, and before changing the adaptive engine.

---

> **Pillar tells us WHICH brain we're training. Sub-skill tells us WHICH muscle.**  
> **Competency tells us WHICH movement. Bloom level tells us HOW DEEP the rep goes.**  
> Every question must answer all four.

---

## 1. WHY A BLOOM LAYER?

Sub-skills (`EQ_EMPATHY`, `LOGIC_DEDUCTIVE`, …) tell us **what** is being trained.  
Age bands tell us **for whom**.  
But two questions tagged `EQ_EMPATHY @ ages 8-10` can be cognitively miles apart:

- "Which face is sad?" → **REMEMBER** (recognition, ~1s thought)
- "Design a way to help a classmate who feels excluded." → **CREATE** (synthesis, multi-minute thought)

Without a vertical "depth-of-thinking" axis, the adaptive engine can't tell whether a child is **practising recall** or **constructing original responses** — and content authors silently mix the two.

The **Bloom Layer** makes that depth explicit, gates it by age, and lets the adaptive engine **progress a child from low to high Bloom levels within a sub-skill**, not just laterally across difficulty bands.

---

## 2. THE 6 BLOOM LEVELS

Anderson & Krathwohl (2001), in pedagogical order from concrete → abstract:

| # | Level | Cognitive Verb | Child Says... | Example Prompt (EQ_EMPATHY) |
|---|-------|---------------|---------------|------------------------------|
| 1 | **REMEMBER**    | recognize, recall, identify, name | "I know it." | "Which face is feeling sad?" |
| 2 | **UNDERSTAND**  | explain, describe, classify, compare | "I get why." | "Why might Maya feel sad here?" |
| 3 | **APPLY**       | use, choose, demonstrate, solve | "I can use it." | "Choose what you would say to Maya." |
| 4 | **ANALYZE**     | compare, contrast, examine, infer | "I can pull it apart." | "Compare how Maya and Aarav each feel about this." |
| 5 | **EVALUATE**    | judge, justify, critique, decide | "I can pick the best." | "Which response best supports Maya, and why?" |
| 6 | **CREATE**      | design, generate, construct, invent | "I can make my own." | "Write your own ending where everyone feels included." |

**Order is binding.** The adaptive engine NEVER serves a higher Bloom level for a sub-skill until the child is proficient at the lower one for that age band (see §6).

---

## 3. THE COMPETENCY LAYER

Every sub-skill is decomposed into **2–4 competencies**. Each competency owns **1–2 Bloom levels**.

### Worked example — `EQ_EMPATHY`

```
EQ_EMPATHY
├── EMOTION_RECOGNITION         (the perception muscle)
│   ├── REMEMBER:    Identify the emotion someone is showing
│   └── UNDERSTAND:  Explain what caused the emotion
├── PERSPECTIVE_TAKING          (the modelling-another-mind muscle)
│   ├── APPLY:       Choose a response that fits the other person's view
│   └── ANALYZE:     Compare two characters' perspectives on the same event
└── SOCIAL_DECISION_MAKING      (the responsible-action muscle)
    ├── EVALUATE:    Pick the best of several caring responses and justify it
    └── CREATE:      Generate an original kind response or solution
```

> The child progresses **left-to-right within a competency**, then **top-to-bottom across competencies**, with **age gating** filtering what is even visible.

### Naming convention

`competencyId = <SUB_SKILL_ID>.<COMPETENCY_NAME_UPPER_SNAKE>`

Examples:
- `EQ_EMPATHY.EMOTION_RECOGNITION`
- `EQ_EMPATHY.PERSPECTIVE_TAKING`
- `LOGIC_DEDUCTIVE.RULE_APPLICATION`
- `EXEC_PLANNING.STEP_SEQUENCING`

This format makes parent lookups trivial: `competencyId.startsWith(subSkillId + '.')`.

---

## 4. AGE-BLOOM GATING — HARD RULE

A Bloom level is only ever shown to a child whose age is at or above its minimum:

| Age Band | REMEMBER | UNDERSTAND | APPLY | ANALYZE | EVALUATE | CREATE |
|----------|:---:|:---:|:---:|:---:|:---:|:---:|
| **3-5**   (Tiny Explorers)  | ✅ | ✅ | 🚫 | 🚫 | 🚫 | 🚫 |
| **5-7**   (Early Explorers) | ✅ | ✅ | ✅ | 🚫 | 🚫 | 🚫 |
| **8-10**  (Young Thinkers)  | ✅ | ✅ | ✅ | ✅ | 🚫 | 🚫 |
| **11-13** (Preteens)        | ✅ | ✅ | ✅ | ✅ | ✅ | 🚫 |
| **14-17** (Teens)           | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

This table is encoded in code as `BLOOM_GATING_BY_AGE` (see `packages/shared/src/types/bloom.ts`) and is enforced by `pedagogyRules.compliance.test.ts`.

### Notes & exceptions

- **Why no `CREATE` before age 14?** *Graded* CREATE-level evaluation requires a child to construct an original answer that can be assessed against criteria — a metacognitive load only Formal-Operational thinkers can sustain. Young children absolutely create things in *Creative Lab* — those tasks are tagged `APPLY` (using divergent thinking) or `ANALYZE` (combining ideas), not `CREATE`. The label is reserved for the *evaluative depth*, not the *act of making*.
- **Why no `EVALUATE` before age 11?** Judging "best of several options with a reasoned justification" requires comparing multiple criteria simultaneously — beyond Concrete-Operational working memory.
- **Why no `ANALYZE` before age 8?** Decomposition and contrast require holding 2+ models in mind at once. Pre-Concrete children can't.
- **Language-module exception (decided 2026-09-27, `copilot-instructions.md` §15):** in language modules (e.g. LanguageBee), open `CREATE` language use is allowed at every age — call `isBloomAllowedForAge(level, ageBand, 'language')`. `CREATE` is formative practice only for ages 3–7 and may count as level evidence from age 8 (`isLanguageBloomEvidenceEligible`). All other levels keep the table above; the default `'general'` domain is unchanged.

These cutoffs align exactly with `AGE_COGNITIVE_PROFILES.md §7` (cross-age comparison table).

---

## 5. CONTENT GOLDEN RULE — UPDATED

> **2 questions × per (competency × Bloom level) × per eligible age band.**
> The existing **6 sets × per sub-skill × per eligible age band** rule is preserved at the *set* level.

A typical sub-skill has ~3 competencies, each with ~1–2 Bloom levels eligible at any age, → roughly **8–12 questions per sub-skill per age band** → fills the existing 6-set rule (5 questions per set with rotation) without bloat.

### Per-set composition

A set of 5 questions MUST contain:
- **≥2 distinct competencies** (no single-competency sets)
- **≥2 distinct Bloom levels** (when ≥2 are eligible for the age) — typically lowest-eligible + one above it
- **First question is always the lowest eligible Bloom level** for the lead competency (warm-up)

These are enforced by `content.compliance.test.ts` and `questionSetContinuity.integration.test.ts`.

---

## 6. ADAPTIVE ENGINE — BLOOM PROGRESSION

`AdaptiveEngine.decide()` adds a **`BloomProgressionStrategy`** step between *weakness* and *coverage*:

```
Step 1  pickReviewIfDue()                    ← spaced repetition
Step 2  pickWeakestSkill()                   ← lowest mastery first
Step 2.5 pickLowestUnmasteredBloomForSkill() ← NEW — lowest Bloom not yet proficient
Step 3  pickCoverageSkill()                  ← breadth
Step 4  fallback()
```

### The rule

> Within a session for a given `subSkillId`, always serve the **lowest Bloom level** that  
> **(a)** is age-eligible per `BLOOM_GATING_BY_AGE`, AND  
> **(b)** the child has not yet reached `proficient` mastery on (defined as ≥70% qualityRank ∈ {0,1} across the last 3 attempts at that bloom).
>
> Advance to the next Bloom level only when the previous is proficient.  
> Spaced-repetition reviews retain their *original* `bloomLevel` — the engine does not "level them up" automatically.

### State changes

`SkillMastery` now stores `bloomMasteryMap: Record<BloomLevel, MasteryState>` per sub-skill instead of one scalar. `AdaptiveDecision.bloomLevel` is added so the question selector can filter the bank.

---

## 7. PER-QUESTION SCHEMA

Every question MUST declare:

```typescript
interface QuestionSchema {
  // ...existing fields (id, ageBand, mainSkill, scenario, choices, …)
  subSkill:      SubSkillId;     // REQUIRED — already enforced
  competencyId:  string;         // NEW — REQUIRED, must match a declared competency on subSkill
  bloomLevel:    BloomLevel;     // NEW — REQUIRED, must be in competency.bloomLevels[]
                                 //                 AND in BLOOM_GATING_BY_AGE[ageBand]
}
```

The two NEW fields are introduced as **optional** in Phase 1 and become **required** at the end of Phase 4 (see §10).

---

## 8. TAXONOMY SCHEMA EXTENSION

`doc/skill-taxonomy.master.json` v1.3 adds a typed `competencies[]` block to every sub-skill:

```json
"EQ_EMPATHY": {
  "id": "EQ_EMPATHY",
  /* ...existing fields... */
  "competencies": [
    {
      "id": "EQ_EMPATHY.EMOTION_RECOGNITION",
      "name": "Emotion Recognition",
      "bloomLevels": ["REMEMBER", "UNDERSTAND"]
    },
    {
      "id": "EQ_EMPATHY.PERSPECTIVE_TAKING",
      "name": "Perspective Taking",
      "bloomLevels": ["APPLY", "ANALYZE"]
    },
    {
      "id": "EQ_EMPATHY.SOCIAL_DECISION_MAKING",
      "name": "Social Decision-Making",
      "bloomLevels": ["EVALUATE", "CREATE"]
    }
  ]
}
```

The legacy `coreCompetencies: string[]` field stays through Phase 3 as a deprecated mirror, then is removed in Phase 4. Schema is `doc/skill-taxonomy.schema.json` v1.3.

---

## 9. COMPLIANCE TESTS — REQUIRED ASSERTIONS

### `content.compliance.test.ts` — add

1. Every question declares `competencyId` matching one of its sub-skill's competencies.
2. Every question declares `bloomLevel` ∈ `BLOOM_LEVELS`.
3. `bloomLevel` is in that competency's declared `bloomLevels[]`.
4. `bloomLevel` is permitted for the question's `ageBand` per `BLOOM_GATING_BY_AGE`.
5. Each `(competencyId, bloomLevel, ageBand)` triple has **≥2 questions** in the bank.
6. Every published set of 5 contains **≥2 distinct competencies** AND (when eligible) **≥2 distinct Bloom levels**.

### `pedagogyRules.compliance.test.ts` — add

1. **No `CREATE` for ages 3-5, 5-7, 8-10, 11-13** (general domain; language modules follow the §4 language-module exception).
2. **No `EVALUATE` for ages 3-5, 5-7, 8-10.**
3. **No `ANALYZE` for ages 3-5, 5-7.**
4. **No `APPLY` for ages 3-5.**
5. Bloom level distribution per age is non-degenerate (e.g. not 100% REMEMBER for ages 11-13).

These assertions are P0. **Failing any of them = module does NOT ship.**

---

## 10. ROLLOUT PLAN — 4 PHASES

| Phase | Scope | Deliverables | Status |
|-------|-------|--------------|--------|
| **1 — Foundation** | Taxonomy + types + docs | `BLOOM_TAXONOMY_LAYER.md` (this doc), `bloom.ts` types, `BLOOM_GATING_BY_AGE`, schema bump v1.3, optional fields on `QuestionSchema`, all bibles updated | ✅ |
| **2 — Pilot** | `Think-Feel` / `EQ_EMPATHY` | All EQ_EMPATHY questions backfilled, `BloomProgressionStrategy` behind feature flag, strict tests for EQ_EMPATHY only | 🆕 |
| **3 — Rollout** | All other sub-skills, all modules | Backfill remaining sub-skills (script + audit); per-module `doc/modules/*.md` updated; CI warning for missing fields | 🆕 |
| **4 — Enforcement** | Make required | `competencyId` + `bloomLevel` become **required** in `QuestionSchema`; deprecated `coreCompetencies: string[]` removed; CI fails on uncovered triples | 🆕 |

### Backfill heuristic (Phase 2 script: `scripts/bloom/backfill-bloom.ts`)

| Prompt verb pattern | Default Bloom |
|---|---|
| identify / name / which / point / pick (single fact) | REMEMBER |
| why / explain / how does / what causes | UNDERSTAND |
| what would you do / choose / use / try | APPLY |
| compare / contrast / why might / what's different | ANALYZE |
| best / decide / judge / which is most | EVALUATE |
| design / invent / create / make your own / write your | CREATE |

The script writes a `bloom-backfill-report.csv` flagging low-confidence rows for human review. **Never auto-promote questions to a Bloom level above their age gate** — when in doubt, downgrade.

---

## 11. CROSS-DOC REFERENCES

This layer touches the following binding docs. Each contains a **short pointer back here**; the full rules live ONLY in this document:

- `.github/copilot-instructions.md` — NEVER rules, Content Golden Rule, Taxonomy table
- `.github/MODULE_BIBLE.md` — §4.5 Bloom Gating, §10 question schema, §15 pre-ship checklist
- `.github/TEST_BIBLE.md` — Rule 10 (Bloom coverage & gating)
- `doc/PEDAGOGY_REFERENCE.md` — appended section "Bloom's Revised Taxonomy as Vertical Layer"
- `doc/AGE_COGNITIVE_PROFILES.md` — §7 cross-age table includes the Bloom row
- `doc/THINKING_OS_BLUEPRINT_V1.md` — hierarchy diagram updated
- `doc/THINKING_OS_CONTENT_ROADMAP.md` — coverage matrix becomes 3D
- `doc/QUESTION_SET_ARCHITECTURE.md` — set composition rule + selector logic
- `doc/UNIFIED_SESSION_ARCHITECTURE.md` — adaptive flow Bloom step
- `doc/UNIVERSAL_QUESTION_SET_STRUCTURE.md` — required per-question fields
- `doc/AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md` — prompt asks model to declare competency + bloom
- `doc/skill-taxonomy.master.json` (v1.3) and `doc/skill-taxonomy.schema.json` (v1.3)
- `packages/shared/src/types/bloom.ts` (NEW) and `packages/shared/src/types/question.ts` (additive)
- `packages/config/src/skills/ids.ts` — exports `BLOOM_LEVELS`, `BLOOM_ORDER`
- All `doc/modules/*.md` — per-module competency table

---

## 12. ANTI-PATTERNS — NEVER DO THIS

| ❌ Anti-pattern | ✅ Correct |
|----------------|-----------|
| Tag the same scenario with multiple Bloom levels to "save authoring time" | One question = one Bloom level; rewrite the prompt for the next level |
| Use `CREATE` for any child under 14 (outside language modules) | Use `APPLY` or `ANALYZE`; reserve `CREATE` for graded teen-level synthesis — language modules use the §4 exception |
| Skip Bloom levels in adaptive selection (e.g., go REMEMBER → EVALUATE) | Engine must walk levels in order within a sub-skill |
| Invent a competency outside `skill-taxonomy.master.json` | Add the competency to the taxonomy first; PR-review it; then author questions |
| Hard-code `bloomLevel === 'CREATE'` in age-3 module code | Always check via `isBloomAllowedForAge(level, age)` |
| Mix Bloom levels arbitrarily in one set of 5 | Compose sets per §5 (≥2 levels, lowest first) |

---

## 13. QUICK REFERENCE CARD

```
┌──────────────────────────────────────────────────────────┐
│              BLOOM LAYER — QUICK REFERENCE                │
├──────────────────────────────────────────────────────────┤
│ 6 LEVELS (low→high):                                      │
│   REMEMBER → UNDERSTAND → APPLY → ANALYZE                 │
│             → EVALUATE → CREATE                           │
├──────────────────────────────────────────────────────────┤
│ AGE GATES (cumulative):                                   │
│   3-5    : REMEMBER, UNDERSTAND                           │
│   5-7    : + APPLY                                        │
│   8-10   : + ANALYZE                                      │
│   11-13  : + EVALUATE                                     │
│   14-17  : + CREATE                                       │
├──────────────────────────────────────────────────────────┤
│ EVERY QUESTION DECLARES: subSkill + competencyId          │
│                          + bloomLevel + ageBand           │
├──────────────────────────────────────────────────────────┤
│ COVERAGE: 2 questions per (competency × bloom × age)      │
│ SET RULE: ≥2 competencies, ≥2 Bloom levels per set of 5   │
│ ENGINE  : Lowest unmastered Bloom first; advance on ≥70%  │
├──────────────────────────────────────────────────────────┤
│ When in doubt about a Bloom tag: DOWNGRADE.               │
│ When in doubt about an age gate: BLOCK.                   │
└──────────────────────────────────────────────────────────┘
```

---

**END OF BLOOM TAXONOMY LAYER v1.0**

> If a question has no `competencyId` and `bloomLevel`, it is not a question yet — it is a draft.  
> If the engine cannot select by Bloom, it is not adaptive yet — it is just a shuffler.  
> If the doc you are updating contradicts this one, this one wins. Then fix that doc in the same PR.

