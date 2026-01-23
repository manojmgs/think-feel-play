# Consequence Questions – Technical Guide

This doc describes every code/data file involved in **Consequence-Based Questions** (“Phase 3”) and the **exact places to change content**, timing, and localization.

---

## 1) Core data files (English source of truth)

### `src/data/consequenceQuestions.ts`
**What it is:** Main base pack (age 5–13 examples) + aggregator.

**Exports:**
- `consequenceQuestions: ConsequenceQuestion[]` (base pack)
- `getConsequenceQuestions(options?)` (filter + shuffle + optional `count`)
- `getConsequenceQuestionCount()`
- `getConsequenceQuestionCountByAgeGroup()`

**Important:** This file aggregates *all packs* via:
- `additionalConsequenceQuestions` from `src/data/consequenceQuestionsExtended.ts`
- `consequenceQuestionsAge3to5` from `src/data/consequenceQuestionsAge3to5.ts`
- `consequenceQuestionsAge14to17` from `src/data/consequenceQuestionsAge14to17.ts`

**Change here when:** adding/editing questions for ages **5–13** and/or modifying the filtering rules.

---

### `src/data/consequenceQuestionsExtended.ts`
**What it is:** Extra questions migrated/converted from MCQs (Phase 5).

**Exports:**
- `additionalConsequenceQuestions: ConsequenceQuestion[]`

**Change here when:** adding more converted pool questions.

---

### `src/data/consequenceQuestionsAge3to5.ts`
**What it is:** Ages 3–5 (“Tiny Explorers”) pack.

**Change here when:**
- editing **scenario/setup**, **challenge**, **choices**, or `optimalTimeSeconds` for ages 3–5.
- adjusting number of choices (framework suggests **2–3 choices** for 3–5).

---

### `src/data/consequenceQuestionsAge14to17.ts`
**What it is:** Teens (14–17) pack.

**Change here when:** adding/editing teen scenarios.

---

## 2) Data contract (types)

### `src/types/consequence.ts`
Defines:
- `ConsequenceQuestion`, `ConsequenceChoice`, `Scenario`, `ReflectionPrompt`
- `AgeGroup`, `Difficulty`, `SkillType`
- helpers: `isHelpfulChoice()`, `getHelpfulnessCategory()`, constants for emojis/labels.

**Change here when:** adding new fields to the schema (ex: new tags/metadata) or new helper logic.

---

## 3) Localization (multi-language)

### `src/services/LocalizedConsequenceService.ts`
**What it is:** Deep-merges translations into base English questions.

**Exports:**
- `getLocalizedConsequenceQuestions(language, options?)`
- `getLocalizedConsequenceQuestion(question, language)`
- `getTranslationCoverage()`
- `hasTranslation(questionId, language)`

**Translation data files:**
- `src/locales/es/consequenceQuestions.ts`
- `src/locales/ar/consequenceQuestions.ts`
- `src/locales/hi/consequenceQuestions.ts`

**How translations work (important for edits):**
- Translation maps are keyed by **question id**.
- Choices are merged by **index**, not by choice id.
  - So if you reorder `choices` in English, you must update the translation arrays to match.

**Change here when:**
- adding a new supported language,
- changing merge strategy,
- adding tooling around translation validation.

---

## 4) UI / gameplay wiring

### `src/components/game/ThinkFeelGame.tsx`
**What it is:** Main game flow that chooses between MCQ mode and `consequence-playing`.

**Where consequence questions are loaded:**
- Uses `getLocalizedConsequenceQuestions(language, { ageGroup, difficulty, count })`.
- Maps difficulty → ageGroup (not 1:1):
  - easy → 5-7 (also mixes in 3-5 if needed)
  - medium → 8-10
  - hard → 11-13
  - expert → 14-17

**Change here when:**
- you want to change question selection rules (age mixing, counts, mapping, etc.).

---

### `src/components/game/ConsequenceCard.tsx`
**What it is:** The animated card that shows:
`setup → challenge → choices → consequence → (optional) reflection`.

**THE place where “popup timing” is set:**
- `DEFAULT_TIMINGS` (milliseconds):
  - `setupToChallengeMs`
  - `challengeToChoicesMs`
  - `choiceToConsequenceMs`
  - `consequenceToReflectionMs`

**How to change timer behavior:**
- Global change: edit `DEFAULT_TIMINGS` in this file.
- Per-screen change: pass `timings` prop from the parent when rendering `<ConsequenceCard />`.

---

## 5) Single import point (recommended)

### `src/api/consequenceQuestions.ts`
This module was added to give you a single place to import from.

**Use it like:**
- `ConsequenceQuestionsAPI.list(...)`
- `ConsequenceQuestionsAPI.listLocalized(language, ...)`
- `ConsequenceQuestionsAPI.getById(id)`

This reduces direct imports from `src/data/*` and makes refactors easier.

---

## 6) “Show me the place to change only” (common edits)

### A) Increase the time of the consequence popup / phases
Change:
- `src/components/game/ConsequenceCard.tsx` → `DEFAULT_TIMINGS`

That’s the single place that controls the phase delays.

### B) Increase time per scenario
Per question metadata exists as:
- `optimalTimeSeconds` on `ConsequenceQuestion`

But **it is not currently used to drive the UI timers** (timers are set in `ConsequenceCard.tsx`).
If you want the UI to use `optimalTimeSeconds`, the correct place to implement that is:
- `ThinkFeelGame.tsx` (compute `timings` override based on the current question)
- pass `timings={...}` into `<ConsequenceCard />`

### C) Increase/add choices or rewrite challenge text
Change the relevant pack file:
- Ages 3–5: `src/data/consequenceQuestionsAge3to5.ts`
- Base pack: `src/data/consequenceQuestions.ts`
- Extended pool: `src/data/consequenceQuestionsExtended.ts`
- Teens: `src/data/consequenceQuestionsAge14to17.ts`

---

## 7) Testing / verification

### Quick dev check
- Run the app.
- Start a round in consequence mode.
- Verify phase delays match `DEFAULT_TIMINGS`.
- Switch language and verify translated strings merge correctly.

### Automated checks
- Add a small unit test to ensure `ConsequenceQuestionsAPI.list()` returns a stable schema and `listLocalized()` doesn’t throw for supported languages.

---

## 8) Related docs

- `docs/PHASE_3_CONSEQUENCE_QUESTIONS.md` – original Phase 3–7 implementation write-up.
