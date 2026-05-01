# Architecture Diagnosis & Mission Engine Explanation

**Author:** Architect Review  
**Date:** April 30, 2026  
**Audience:** Engineering team, anyone confused by data layout

---

## PART 1: WHY YOU HAVE `src/data/` AND `<module>/data/` — The Confusion Explained

### What you actually have (reality map)

```
apps/web/src/
│
├── data/                          ← LEGACY ZONE (pre-module-bible era)
│   ├── games/
│   │   ├── thinkFeelQuestions.ts  ← OLD EQ data (MultiLangQuestion format)
│   │   ├── logicQuestions.ts      ← OLD Logic data (MultiLangQuestion format)
│   ├── consequenceQuestions.ts    ← OLD EQ data (DUPLICATE of module data)
│   ├── consequenceQuestionsAge*.ts ← DUPLICATED into module too
│   └── multiLangQuestions.ts      ← Old shared type (has isCorrect: boolean ← BANNED)
│
└── components/game/
    ├── think-feel/
    │   └── data/                  ← CANONICAL ZONE (module-bible compliant)
    │       ├── consequenceQuestionsAge3to5.ts
    │       ├── consequenceQuestionsAge8to10.ts
    │       ├── ....ts (per age band)
    │       ├── sets/index.ts      ← QuestionSetDefinition (the right format)
    │       └── index.ts           ← SINGLE SOURCE OF TRUTH
    │
    ├── logic-detectives/
    │   └── data/                  ← CANONICAL ZONE (module-bible compliant)
    │       ├── puzzlesAge3to5.ts
    │       ├── sortingQuestions.ts
    │       ├── ... (per sub-skill + per age)
    │       ├── sets/index.ts
    │       └── index.ts
    │
    └── languagebee/
        └── data/                  ← CANONICAL ZONE
            ├── words/
            ├── sets/
            └── index.ts
```

### The Root Cause: Two Eras of Development

| Era | Location | Format | Status |
|-----|----------|--------|--------|
| **V1 (pre-Bible)** | `apps/web/src/data/` | `MultiLangQuestion { isCorrect: boolean }` | ❌ LEGACY — should not be used |
| **V2 (module-bible compliant)** | `<module>/data/` | `ConsequenceQuestion { qualityRank: 0\|1\|2\|3 }` | ✅ CANONICAL |

### Why V1 data still exists

It was never deleted. The original games were built directly against
`src/data/games/thinkFeelQuestions.ts`. When the Module Bible was written,
new canonical data was built inside each module's `data/` folder.
The old files were kept for backward compatibility — but they are now
**dead weight** with a different, non-compliant type shape.

### The Critical Problem in V1 data

```typescript
// ❌ src/data/games/thinkFeelQuestions.ts (V1 — BANNED)
options: [
  { isCorrect: true, text: { en: "Happy" } }   // isCorrect: boolean = BANNED by Module Bible
]

// ✅ think-feel/data/consequenceQuestionsAge3to5.ts (V2 — CORRECT)
choices: [
  { helpfulness: 5, action: { en: "...", hi: "...", es: "..." } }  // qualityRank pattern
]
```

The Module Bible says: **NEVER `isCorrect: boolean`** — use `qualityRank: 0|1|2|3`.
V1 data violates this. V2 module data is compliant.

### Decision: What to do

```
src/data/games/thinkFeelQuestions.ts   → DELETE (replaced by think-feel/data/)
src/data/games/logicQuestions.ts       → DELETE (replaced by logic-detectives/data/)
src/data/consequenceQuestions*.ts      → DELETE (duplicates of module data)
src/data/multiLangQuestions.ts         → ARCHIVE (only needed by deleted files)
```

The rule is already written in `think-feel/data/index.ts` line 8:
> "NEVER import think-feel data from `apps/web/src/data/`"

It just hasn't been enforced by deletion yet.

---

## PART 2: WHY EQ AND LOGIC DETECTIVES HAVE DIFFERENT FILE STRUCTURES

This is intentional — but the reasons need to be made explicit.

### EQ (Think-Feel) — Organized by AGE BAND

```
think-feel/data/
├── consequenceQuestionsAge3to5.ts    ← all skills, age 3-5
├── consequenceQuestionsAges3to7Easy.ts
├── consequenceQuestionsAge8to10.ts   ← all skills, age 8-10
├── consequenceQuestionsAge11to13.ts
├── consequenceQuestionsAge14to17.ts
└── eqDimensionedQuestions.ts         ← sub-skill tagged canonical data
```

**Reason:** EQ questions are scenarios. Every scenario has a *character* and
*emotional situation*. The emotional complexity of the situation changes MORE
by age than by sub-skill. A 5-year-old and a 13-year-old both practice
EQ_EMPATHY, but the *type* of scenario is so different it makes sense to
group by age first, sub-skill second.

### Logic Detectives — Organized by SUB-SKILL

```
logic-detectives/data/
├── sortingQuestions.ts          ← LOGIC_SORTING, all ages
├── sequencingQuestions.ts       ← LOGIC_SEQUENCING, all ages
├── conditionalQuestions.ts      ← LOGIC_CONDITIONAL, all ages
├── inductiveQuestions.ts        ← LOGIC_INDUCTIVE, all ages
├── hypothesisQuestions.ts       ← LOGIC_HYPOTHESIS, all ages
├── systemsThinkingQuestions.ts  ← LOGIC_SYSTEMS, all ages
├── puzzlesAge3to5.ts            ← young children: concrete puzzles
├── puzzlesAge5to7.ts            ← young children: pattern puzzles
├── scenariosAge8to10.ts         ← older: decision chains
```

**Reason:** Logic questions are SKILL-BASED. `LOGIC_SORTING` at age 5 is
"put these animals in size order." `LOGIC_SORTING` at age 12 is "sort these
arguments by logical strength." The *skill* is the organizing principle;
age determines the complexity within each skill file.

### The REAL Problem: Now Both Are Wrong

After the Mission Engine era, **neither structure is future-proof**.
Here's why:

| Problem | EQ | Logic |
|---------|-----|-------|
| Adding new sub-skill | Must edit multiple age files | Needs new file |
| Finding all questions for EQ_EMPATHY | Must grep 6 files | Easy (1 file) |
| Finding all questions for age 3-5 | Easy (1 file) | Must grep all skill files |
| AI generation target | "EQ_EMPATHY age 5-7" spans 2 files | "LOGIC_SORTING" is 1 file |
| Mission Engine query | Complex join | Simpler |

### The Target State (Post-Mission Engine)

Neither pure approach is right. The **canonical key** for a question is:

```
moduleId : subSkillId : ageBand : setIndex : questionIndex
```

So the ideal structure is:

```
think-feel/data/sets/
  EQ_EMPATHY/
    3-5/  set-0.ts  set-1.ts  set-2.ts  ...
    5-7/  set-0.ts  ...
    8-10/ set-0.ts  ...

logic-detectives/data/sets/
  LOGIC_SORTING/
    3-5/  set-0.ts  ...
  LOGIC_CONDITIONAL/
    8-10/ set-0.ts  ...
```

This is what `sets/index.ts` inside each module is trying to become.
The age-band files and skill files are **migration artifacts** — they
existed before the Set Architecture was defined.

---

## PART 3: MISSION ENGINE — HOW IT ENABLES AI GENERATION, UGC, AND INFINITE CONTENT

### First: Why Static Files Don't Scale

Right now, to add content for EQ_EMPATHY age 8-10:
1. Open `consequenceQuestionsAge8to10.ts`
2. Write a question by hand
3. Make sure it has the right subSkill, bloomLevel, qualityRank pattern
4. Verify the 5-question set composition rule
5. Run compliance tests
6. Commit

**This is a human bottleneck.** You can only ship what a developer writes.

### What the Mission Engine Changes

A **Mission** is a *specification*, not a question:

```
Mission for EQ_EMPATHY, age 5-7, Set 0:
  Story:       { theme: "playground", character: "Mia" }
  Constraints: { ageBand: "5-7", bloomLevels: ["REMEMBER","UNDERSTAND"],
                 maxChoices: 4 }
  SkillMapping: { subSkillIds: ["EQ_EMPATHY"], cognitiveObjective: "..." }
  Difficulty:   { level: "easy", progressionCurve: "ascending" }
  → OUTPUT:    QuestionSetDefinition (5 questions)
```

The Mission says **WHAT to teach**. The generator figures out **HOW to say it**.

### How It Enables AI Generation

```
Teacher Dashboard
    │
    ▼
MissionSpec (authored by teacher)
    │
    ▼ MissionValidator.validate()
    │  checks: age-eligible Bloom? WM load ok? sub-skills exist?
    │
    ▼ IContentGenerator.generateQuestions(mission, 5)
    │  sends spec to AI: "Generate 5 EQ_EMPATHY questions for age 5-7,
    │   theme 'playground', Bloom REMEMBER+UNDERSTAND,
    │   qualityRank 0=best, NEVER 'correct/wrong'"
    │
    ▼ MissionEngine.validateComposition()
    │  checks: ≥2 distinct Bloom levels? ≥2 competencies?
    │
    ▼ QuestionSetDefinition (valid, ready to use)
```

**Before Mission Engine:** AI-generated content has no guardrails.
You could get questions with `isCorrect: boolean`, wrong age-band Bloom,
too many choices for working memory.

**After Mission Engine:** AI cannot generate content that violates
pedagogy rules. The validator rejects before generation, the composition
check rejects after generation. Only compliant sets pass through.

### How It Enables UGC Scaling

```
Without Mission Engine:
  Teacher wants to add content → must submit to dev team
  Dev team writes TypeScript → PR review → deploy
  Time: days or weeks

With Mission Engine:
  Teacher opens dashboard
  Fills mission form: "Playground theme, EQ Empathy, age 5-7, easy"
  System validates constraints immediately (client-side)
  System generates 5 questions → teacher reviews → approves
  Content is live in sessions immediately
  Time: minutes
```

The teacher is authoring **Missions** (high-level), not questions (low-level).
They don't need to know about `bloomLevel`, `qualityRank`, or
`minDistinctCompetenciesPerSet`. Mission constraints enforce those automatically.

### How It Enables Infinite Content

Without Mission Engine: content is finite (what was written by hand).

With Mission Engine, content becomes the **cartesian product** of:

```
Missions = Themes × SubSkills × AgeBands × DifficultyLevels × Sources
         = ∞ (themes are unlimited) × 42 sub-skills × 5 age bands × 4 levels × 4 sources
```

The *same skill* (`EQ_EMPATHY`) can be practiced through:
- Jungle Adventure theme (system mission)
- Space Explorer theme (AI-generated)
- My Dad's Kitchen theme (parent-created UGC)
- Classroom Conflict theme (teacher-created UGC)

Each produces a structurally identical, pedagogically valid `QuestionSetDefinition`.
The child never sees the same theme twice. **The skill is constant; the story is infinite.**

---

## PART 4: MISSION ENGINE FOR EACH MODULE SPECIFICALLY

### EQ (Think-Feel) — The natural home

EQ is the most natural fit because:
- Scenarios have a **narrative** (character + situation) — that's the Mission Story
- The same skill (EQ_EMPATHY) works with literally any story theme
- Age-band constraints map perfectly to Mission Constraints (3-5 = 3 choices, REMEMBER only)
- Teachers know their students' interests — they can author "football match" or "birthday party" themes

```typescript
// Example EQ Mission authored by a teacher
const eqMission: MissionSpec = {
  story: { title: "The Football Tryouts", theme: "sports", characterName: "Aisha" },
  constraints: { ageBand: "8-10", requiredBloomLevels: ["UNDERSTAND", "APPLY"], maxChoices: 4 },
  skillMapping: { pillar: "EQ", subSkillIds: ["EQ_EMPATHY", "EQ_CONFLICT_RESOLUTION"] },
  difficulty: { level: "medium", progressionCurve: "ascending", isClimaxSet: false },
  source: "teacher",
  targetSetIndex: 2,
};
// → AI generates 5 questions about Aisha navigating emotions at football tryouts
// → Each question exercises EQ_EMPATHY at APPLY bloom level
// → 4 choices max (age 8-10 WM limit enforced)
```

**Impact for EQ:**
- Currently: ~120 manual questions across 5 age bands (limited)
- After Mission Engine: unlimited questions across any theme/culture/scenario
- A teacher in India can create "Diwali celebration" themes
- A teacher in Brazil can create "Carnival parade" themes
- All are pedagogically identical under the hood

### Logic Detectives — The scaling multiplier

Logic sub-skills are more abstract (sorting, sequencing, conditional logic).
They currently struggle with:
- Same few scenarios repeated with different numbers
- Limited cultural diversity in puzzles

With Mission Engine:
```typescript
// Example Logic Mission
const logicMission: MissionSpec = {
  story: { title: "The Spice Market Mystery", theme: "market-detective", characterName: "Raj" },
  constraints: { ageBand: "8-10", requiredBloomLevels: ["APPLY", "ANALYZE"], maxChoices: 5 },
  skillMapping: { pillar: "LOGIC", subSkillIds: ["LOGIC_SORTING", "LOGIC_CONDITIONAL"] },
  difficulty: { level: "medium", progressionCurve: "wave", isClimaxSet: false },
};
// → AI generates: "Raj finds 5 spices in disarray. Sort them by smell intensity..."
// → Same LOGIC_SORTING skill, completely different cultural context
// → Indian child sees Indian context; Brazilian child sees Brazilian context
```

**The key insight:** Logic skills are universal. A puzzle is a puzzle. But the
*story wrapper* can be localized, personalized, and infinitely varied. Mission Engine
separates the universal skill from the cultural story.

### LanguageBee — The biggest opportunity

LanguageBee is actually the **most powerful** use case because words themselves
are the content:

```typescript
// Example LanguageBee Mission
const languageBeeMission: MissionSpec = {
  story: { title: "Animal Kingdom", theme: "animals" },
  constraints: { ageBand: "5-7", requiredBloomLevels: ["REMEMBER", "UNDERSTAND"], maxChoices: 3 },
  skillMapping: {
    pillar: "LANGUAGE",
    subSkillIds: ["LANG_VOCABULARY", "LANG_WORD_MEANING"],
    cognitiveObjective: "Match 5 animal names to pictures",
  },
  difficulty: { level: "easy", progressionCurve: "flat" },
};
```

With Mission Engine + `words/` data pool:
- A parent creates "Kitchen" themed vocabulary mission
- System pulls: pan, spoon, bowl, stir, bake → 5 questions with illustrations
- A teacher creates "School Supplies" mission
- A child who loves dinosaurs gets a "Dinosaur" themed vocabulary set

**LanguageBee without Mission Engine:** pre-authored word sets.
**LanguageBee with Mission Engine:** any thematic word set on demand.

The `words/` folder already exists in `languagebee/data/words/`. Mission Engine
turns it from a static dictionary into a generative content system.

---

## PART 5: THE ACTUAL ARCHITECTURE (HOW IT PLUGS IN)

```
                    AUTHOR (Teacher / Parent / AI)
                              │
                              │ creates
                              ▼
                        MissionSpec
                              │
                    ┌─────────▼─────────┐
                    │  MissionValidator  │  ← enforces pedagogy rules
                    │  (age-Bloom gate,  │     before any content is touched
                    │   WM limits, etc.) │
                    └─────────┬─────────┘
                              │ valid ✓
               ┌──────────────┼──────────────┐
               │              │              │
               ▼              ▼              ▼
        FROM POOL          FROM AI       FROM TEMPLATE
   (existing questions)  (generate new)  (procedural)
               │              │              │
               └──────────────┼──────────────┘
                              │
                    ┌─────────▼─────────┐
                    │ Composition Check  │  ← enforces set quality rules
                    │ (≥2 Bloom, ≥2     │     after generation
                    │  competencies)    │
                    └─────────┬─────────┘
                              │ valid ✓
                              ▼
                   QuestionSetDefinition
                  (identical to hand-authored)
                              │
                              ▼
                    AdaptiveEngine picks it
                    exactly like static data
```

The whole point: **QuestionSetDefinition looks the same regardless of source**.
The session engine, adaptive engine, and compliance tests don't care whether
a set was written by hand or generated by a Mission. They all go through the same validation.

---

## SUMMARY: What to Do Now

### Immediate (clean up the mess)
1. **Delete** `src/data/games/thinkFeelQuestions.ts` (V1 EQ data, wrong format)
2. **Delete** `src/data/games/logicQuestions.ts` (V1 Logic data, wrong format)
3. **Delete** `src/data/consequenceQuestions*.ts` (duplicates)
4. **Grep for** any component still importing from `src/data/games/` and redirect them to `<module>/data/`

### Medium (consolidate structure)
5. **Migrate** EQ from age-band files → `data/sets/EQ_EMPATHY/` structure
6. **Ensure** Logic data is queryable by `(subSkillId, ageBand)` — the Mission Engine needs this interface
7. **Build** `IMissionContentPool` adapter for each module's data

### Long term (enable AI scaling)
8. **Build** `IContentGenerator` adapter that calls AI with MissionSpec
9. **Build** teacher dashboard Mission authoring UI
10. **Each Mission** = one new content set that costs the dev team zero effort

The Mission Engine is already built. The ports are defined. What's missing is the adapters
for each module's content pool and the dashboard UI for teachers to author missions.

