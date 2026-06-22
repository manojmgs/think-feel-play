# 📖 MODULE DEVELOPMENT BIBLE
## Think-Feel-Play — The Thinking Operating System

**Version:** 1.1 — Updated April 10, 2026 (TIME QUEST test patterns established as thumb rules)  
**Created:** April 10, 2026  
**Status:** Active — Binding for ALL Modules (Existing + New)  
**Audience:** Every developer, AI agent, content creator, and designer  
**Authority:** This document MUST be read before writing any game module code.

---

> **If it violates this bible, it doesn't ship.**  
> **If an AI agent doesn't follow this bible, it's misconfigured.**

---

## 📋 TABLE OF CONTENTS

1. [Purpose & Scope](#1-purpose--scope)
2. [The 10 Commandments Checklist](#2-the-10-commandments-checklist)
3. [Module Structure Contract](#3-module-structure-contract)
4. [Age Band Rules — Hard Gates](#4-age-band-rules--hard-gates)
5. [Feedback & Language Rules](#5-feedback--language-rules)
6. [Reflection & Metacognition Rules](#6-reflection--metacognition-rules)
7. [Assessment & Quality Rank Rules](#7-assessment--quality-rank-rules)
8. [TTS Rules Per Age](#8-tts-rules-per-age)
9. [Session & Engine Integration](#9-session--engine-integration)
10. [Content Authoring Rules](#10-content-authoring-rules)
11. [UI/UX Constraints Per Age](#11-uiux-constraints-per-age)
12. [Engagement & Disengagement Protocol](#12-engagement--disengagement-protocol)
13. [i18n & Localization Rules](#13-i18n--localization-rules)
14. [Testing Contract](#14-testing-contract)
15. [Pre-Ship Checklist](#15-pre-ship-checklist)
16. [Anti-Patterns — NEVER Do This](#16-anti-patterns--never-do-this)
17. [Reference Module — Clock Master](#17-reference-module--clock-master)

---

# 1. PURPOSE & SCOPE

This bible defines the **non-negotiable rules** every module must follow. It synthesizes:

| Source | What It Defines |
|--------|----------------|
| `ARCHITECT.md v4.0` | HOW to build (code patterns, DI, packages) |
| `PEDAGOGY_REFERENCE.md v2.0` | WHY we build this way (developmental science) |
| `MASTER_DESIGN_FRAMEWORK.md` | WHAT to build (features, UX, dashboards) |
| `AGE_COGNITIVE_PROFILES.md` | WHO we build for (age-specific cognitive limits) |
| `SKILL_TAXONOMY` | WHAT skills exist (no inventing new ones) |

**Every module is a plug-in to the Thinking OS.** It must be:
- **Modular** — can be added/removed without breaking other modules
- **Age-gated** — respects cognitive development stages
- **Pedagogy-first** — consequence-based, not judgment-based
- **Engine-integrated** — uses SessionEngine + AdaptiveEngine, never builds its own
- **SaaS-ready** — tenant-aware, feature-flag controllable

---

# 2. THE 10 COMMANDMENTS CHECKLIST

**Before any module ships, verify ALL 10:**

| # | Commandment | ✅ How To Verify | ❌ Violation Example |
|---|-------------|------------------|---------------------|
| 1 | **No Multiple Choice (as evaluation)** | Choices have `qualityRank` (0-3), NOT `isCorrect` | `<RadioGroup>` with right/wrong |
| 2 | **Age-Appropriate Feedback** | Feedback text pack per age band | Same message for 5yr and 14yr |
| 3 | **No Extrinsic Rewards** | No points, stars, XP, badges for actions | `score += 100`, `<Badge />` |
| 4 | **Enable Failure** | Failure = data + scaffolding, never shame | "Wrong!", red X, "Incorrect" |
| 5 | **Build Identity** | Child has cognitive profile, personal history | Generic "User" with no mastery |
| 6 | **Compare to Past Self** | Growth charts only, no peer comparison | `<Leaderboard />` for ages < 11 |
| 7 | **Layer Complexity** | One variable at a time; master → advance | 3 new concepts on level 1 |
| 8 | **Make Thinking Visible** | Track planning time, strategy, reflection | No analytics on thinking |
| 9 | **Create Wow Moments** | Child, Parent, Teacher each get "wow" | Boring results screen |
| 10 | **Be Ethical** | COPPA/GDPR, no dark patterns | Collecting unnecessary data |

---

# 3. MODULE STRUCTURE CONTRACT

Every module MUST follow this directory structure:

```
apps/web/src/components/game/<module-name>/
├── data/                 # ← ALL module question/scenario data lives HERE (§3.2)
│   ├── index.ts          # Aggregator — exports all question arrays + helpers
│   ├── questionsAge3to5.ts
│   ├── questionsAge5to7.ts
│   └── ...               # One file per age band or content group
├── engine/               # Pure logic — NO React, NO DOM
│   ├── evaluator.ts      # Answer evaluation → EvaluationResult + qualityRank
│   ├── questionEngine.ts # Question selection & generation
│   ├── questionFactory.ts # Question template instantiation
│   ├── difficulty.ts     # Difficulty band logic
│   ├── levelAgeGating.ts # LEVEL_MIN_AGE map + isLevelAllowed()
│   ├── reflectionGate.ts # Reflection state machine (notice→explain→fix→transfer)
│   ├── learningCycle.ts  # Learning cycle FSM (concept→evaluate→reflect→reinforce→progress)
│   ├── scheduler.ts      # Spaced repetition / review scheduling
│   └── conceptIntro.ts   # Concept card definitions (discovery-based)
├── types/
│   └── core.ts           # All type definitions for this module
├── i18n/                 # Localization files
├── ui/
│   ├── screens/          # Full-screen views (HomeScreen, QuestionScreen, etc.)
│   └── components/       # Reusable UI atoms (FeedbackToast, ReflectionPanel, etc.)
├── state/                # State management (reducers, context)
├── __tests__/            # Unit + integration tests
├── index.ts              # Public API entry point
├── manifest.ts           # Module manifest (metadata for registry)
└── README.md             # Module-specific documentation
```

### 3.2 Data Co-location Rule — NON-NEGOTIABLE

> **All module-specific question, scenario, and content data MUST live inside**
> **`<module-name>/data/` — NEVER in `apps/web/src/data/`.**

This is law. `apps/web/src/data/` is a graveyard for pre-modular code. No new data goes there.

| ✅ Correct | ❌ Violation |
|-----------|-------------|
| `import { ... } from '@/components/game/think-feel/data'` | `import { ... } from '@/data/consequenceQuestions'` |
| `time-quest/worlds/worldDefinitions.ts` (self-contained) | Scattered `@/data/consequence*.ts` files |
| `think-feel/data/index.ts` + age-band files | `apps/web/src/data/consequenceQuestionsAge3to5.ts` |

**Enforcement:**
- `apps/web/src/data/consequence*.ts` files are **deprecated stubs** — they re-export from the module and will be deleted.
- Tests MUST import from `'../data'` (module-relative), NOT from `'@/data/'`.
- Any PR adding content to `apps/web/src/data/` for a game module is **auto-rejected**.

**Reference:** `time-quest/worlds/worldDefinitions.ts` is the canonical pattern. All worlds data is self-contained inside the module.

### Key Contracts:

| Folder | Rules |
|--------|-------|
| `data/` | **ALL module question/scenario content.** Imports ONLY from `@pequemente/shared/types`. Self-contained. |
| `engine/` | Pure functions. Zero React imports. Zero DOM access. Must be testable without browser. |
| `types/core.ts` | ALL module types in ONE file. Must include `qualityRank: QualityRank`, never `isCorrect: boolean`. |
| `ui/` | React components. Must receive `playerAge` and adapt behavior. Must use platform UI components. |
| `__tests__/` | 100% engine logic coverage. Use `Fake*` classes, no mocking libraries. Import data from `'../data'`. |
| `manifest.ts` | Module metadata for dynamic loading / feature flags. |

---

# 4. AGE BAND RULES — HARD GATES

### 4.1 Age Bands (from Piaget + PEDAGOGY_REFERENCE §2.1)

| Age Band | Piaget Stage | Working Memory | Max Choices | Session Limit | Qs Per Session |
|----------|-------------|----------------|-------------|---------------|----------------|
| **3-5** | Preoperational | 2-3 items | 3 | 15 min | 3-4 |
| **5-7** | Pre→Concrete | 3-4 items | 4 | 20 min | 4-5 |
| **8-10** | Concrete | 5 items | 5-6 | 25 min | 5-6 |
| **11-13** | Concrete→Formal | 5-7 items | 7 | 30 min | 6-7 |
| **14-17** | Formal | 7 items | 10 | 40 min | 7-8 |

### 4.2 Level-Age Gating Contract

Every module MUST export a `LEVEL_MIN_AGE` map and `isLevelAllowed(level, age)` function:

```typescript
// engine/levelAgeGating.ts — REQUIRED in every module
export const LEVEL_MIN_AGE: Record<ModuleLevel, number> = {
  0: 3,   // Concrete, visual
  1: 3,
  // ... higher levels = higher ages
};

export function isLevelAllowed(level: ModuleLevel, playerAge: number): boolean {
  return playerAge >= LEVEL_MIN_AGE[level];
}
```

### 4.3 Cognitive Hard Blocks

| Feature | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 |
|---------|-----|-----|------|-------|-------|
| Abstract hypotheticals | 🚫 | 🚫 | ⚠️ Concrete only | ✅ | ✅ |
| Open text input | 🚫 | 🚫 | ⚠️ Short | ✅ | ✅ |
| >3 choices | 🚫 | ⚠️ max 4 | ✅ max 6 | ✅ max 7 | ✅ max 10 |
| Formal logic (p→q) | 🚫 | 🚫 | 🚫 | ⚠️ | ✅ |
| Multi-variable (5+) | 🚫 | 🚫 | 🚫 | ✅ | ✅ |

---

# 5. FEEDBACK & LANGUAGE RULES

### 5.1 Feedback Style Per Age (PEDAGOGY_REFERENCE §12.3)

```
Ages 3-5:   🎉 Animation + Sound + TTS auto   →  "Yay! The pattern continues!"
Ages 5-7:   🎯 Specific + TTS auto-delay        →  "You saw the ABAB pattern!"
Ages 8-10:  🧩 Strategy-focused                  →  "You planned 3 steps ahead — strategic!"
Ages 11-13: 🤔 Challenge assumptions              →  "Is there another way to see this?"
Ages 14-17: 🔬 Peer-level metacognitive            →  "What assumptions are you making?"
```

### 5.2 BANNED Language (ALL ages, ALL modules)

| ❌ NEVER Say | ✅ Say Instead | Why |
|-------------|---------------|-----|
| "Wrong" / "Incorrect" | "Hmm, what happened? Let's see!" | Judgment → shame (§1.3) |
| "You're so smart!" | "You worked hard on that!" | Fixed mindset (Dweck §1.3) |
| "Try again" (alone) | "Let's look at one part together." | No scaffolding = frustration |
| "Correct!" (alone) | "Great effort! You found the pattern!" | Process praise > trait praise |
| "Game Over" | "Session complete! Look how far you came!" | Identity > failure |
| "Score: 85" | (Don't show scores) | No extrinsic rewards (Commandment #3) |
| "You beat Sarah!" | "You improved 15% since last week!" | Self-comparison only (#6) |

### 5.3 i18n Feedback Text Pack Contract

Every feedback-producing component MUST use a typed `TEXTS` record:

```typescript
// REQUIRED pattern for all UI components with text
const TEXTS: Record<string, {
  title: string;
  // ... all text fields
}> = {
  en: { /* ... */ },
  hi: { /* ... */ },
  es: { /* ... */ },
  // ar, de optional
};
```

---

# 6. REFLECTION & METACOGNITION RULES

### 6.1 Reflection Types by Age

| Age | Reflection Type | Prompt Style | PEDAGOGY_REFERENCE |
|-----|----------------|-------------|-------------------|
| **3-5** | Emotion face tap | "How did that feel?" 😊🤔😅 | §9.3 — cannot introspect |
| **5-7** | Micro-metacognition MC | "Did you know or guess?" | §9.1, §12.1 — seed awareness |
| **8-10** | Strategy MC (4 options) | "How did you figure that out?" | §9.2 — concrete operational |
| **11+** | Free-text reflection | "What was your strategy?" | §9.2 — formal operational |

### 6.2 Reflection Gate State Machine (REQUIRED)

Every module MUST implement the 5-state reflection gate:

```
idle → notice → explain → fix_attempt → transfer → complete
```

- **notice**: "Look closely at…" (draw attention to the error)
- **explain**: "The rule is…" (scaffolded explanation)
- **fix_attempt**: "Try again with this hint" (up to 3 retries)
- **transfer**: "Now try a similar one" (near-transfer question)
- **complete**: Return to main flow

### 6.3 Strategy Reflection (After CORRECT answers, ages 8+)

- Shown intermittently (not every question) — use `reflectionGate.ts`
- **NEVER judges** the child's strategy choice
- Celebrates the ACT of reflecting: "Knowing HOW you think makes your brain stronger!"

---

# 7. ASSESSMENT & QUALITY RANK RULES

### 7.1 qualityRank — THE Universal Assessment Unit

```typescript
// EVERY module MUST use this, NEVER isCorrect: boolean
type QualityRank = 0 | 1 | 2 | 3;

// 0 = Optimal — full understanding (all checks pass, first attempt)
// 1 = Good — partial understanding, minor gap
// 2 = Developing — significant gap but shows effort
// 3 = Needs scaffolding — reveals misconception or random guess
```

### 7.2 Mastery Definition (Universal)

| Level | Criteria | What It Means |
|-------|----------|---------------|
| **Mastered** | ≥80% responses at qualityRank 0-1 across 3+ sessions | Ready for next level |
| **Developing** | 60-79% at qualityRank 0-1 | Keep practicing |
| **Novice** | <60% at qualityRank 0-1 | Needs scaffolding |
| **Not Started** | No data | Show concept intro |

### 7.3 Evaluator Contract

Every module MUST export:

```typescript
// engine/evaluator.ts — REQUIRED
export function deriveQualityRank(...): QualityRank { /* ... */ }
export function evaluateAnswer(question: Q, answer: A): EvaluationResult { /* ... */ }

// EvaluationResult MUST include:
interface EvaluationResult {
  correct: boolean;           // convenience flag, but UI must NOT use this for feedback
  qualityRank: QualityRank;   // THIS is what drives feedback
  skillTag: string;
  errorSubType?: string;      // for targeted reflection prompts
  partialCorrect: boolean;
  supportMessage: LocalizedText;
}
```

---

# 8. TTS RULES PER AGE

| Age Band | TTS Mode | Delay | Auto-Play | Config |
|----------|----------|-------|-----------|--------|
| **3-5** | `auto` | 0ms | ALL text | `tts: { mode: 'auto', delay: 0 }` |
| **5-7** | `auto` | 3000ms | After 3s pause | `tts: { mode: 'auto', delay: 3000 }` |
| **8-10** | `on-demand` | — | Tap 💬 icon | `tts: { mode: 'on-demand' }` |
| **11-13** | `on-demand` | — | Optional | `tts: { mode: 'on-demand' }` |
| **14-17** | `off` | — | Available but hidden | `tts: { mode: 'off', available: true }` |

**TTS Speed by Age:**

| Age Group | Speed | Reason |
|-----------|-------|--------|
| 3-5 | 0.8x | Slow, clear pronunciation |
| 5-7 | 0.9x | Slightly faster |
| 8-10 | 1.0x | Normal speed |
| 11+ | 1.0x-1.1x | Adult speed |

---

# 9. SESSION & ENGINE INTEGRATION

### 9.1 MANDATORY: Use SessionEngine

Every module MUST integrate with the platform SessionEngine:

```
startSession → nextQuestion → submitAnswer → ... → endSession
```

**NEVER build game-specific session logic.** SessionEngine handles:
- Question sequencing
- Mastery tracking
- Event publishing
- Session time limits
- Engagement monitoring

### 9.2 MANDATORY: Use AdaptiveEngine

Question difficulty is determined by `AdaptiveEngine.decide()`:

```typescript
// The SINGLE entry point for "what to teach next"
const decision = AdaptiveEngine.decide({
  userState,      // current mastery map
  skillState,     // skill-level accuracy history
  history,        // recent session history
});
// Returns: { skill, difficulty, reason }
```

### 9.3 Event Publishing

SessionEngine auto-publishes events. If your module needs custom events:
- **Subscribe to existing events** — don't add new data flows
- **Use EventBus** from `@pequemente/shared`
- **Analytics package subscribes** — never push data directly

---

# 10. CONTENT AUTHORING RULES

### 10.1 Question Structure

Every question MUST include:

```typescript
{
  id: string;                    // Unique, stable ID
  level: number;                 // Maps to LEVEL_MIN_AGE for age gating
  difficultyBand: 'easy' | 'medium' | 'hard';
  skillTag: string;              // From SKILL_TAXONOMY — no inventing
  interactionType: string;       // MCQ | DRAG | MATCH | TIMELINE | INPUT | SLIDER
  localizedPrompt: LocalizedText; // en + hi minimum, es/ar/de optional
  evaluationConfig: { /* ... */ };
  support?: {
    hint: LocalizedText;         // Scaffolding hint
  };
}
```

### 10.2 Discovery-Based Concept Cards

Every concept MUST be taught through discovery, not instruction:

```
❌ "The rule for patterns is ABAB. Memorize it."
✅ "What comes next? [🔴🔵🔴🔵🔴 ?]" → child discovers the pattern
```

Concept cards MUST include:
- `title` + `summary` (what it is)
- `analogy` (memorable mental model — emoji + metaphor)
- `discoverPoints` (bullet "ah-ha!" moments)
- `demoHint` (interactive demonstration prompt)

### 10.3 Zod Validation

All content MUST pass Zod validation:

```typescript
import { validateQuestion } from '@pequemente/content';
const result = validateQuestion(question); // throws if invalid
```

---

# 11. UI/UX CONSTRAINTS PER AGE

### 11.1 Touch Target Sizes

| Age | Min Touch Target | Button Height | Font Size |
|-----|-----------------|---------------|-----------|
| 3-5 | 64px × 64px | `min-h-16` | `text-lg` to `text-xl` |
| 5-7 | 56px × 56px | `min-h-14` | `text-base` to `text-lg` |
| 8-10 | 48px × 48px | `min-h-12` | `text-sm` to `text-base` |
| 11+ | 44px × 44px | `min-h-11` | `text-sm` |

### 11.2 Animation Rules

- **3-5**: Immediate animation + sound (< 300ms delay). Celebration = big, joyful.
- **5-7**: Quick animation (< 500ms). Celebration = medium.
- **8-10**: Subtle animation. Strategy praise text.
- **11+**: Minimal animation. Metacognitive text feedback.
- **ALL ages**: `reducedMotion` preference MUST be respected.

### 11.3 Color & Contrast

- High contrast mode MUST be available (`settings.highContrast`)
- Color ALONE must never convey meaning (accessibility)
- Warm, inviting palettes for younger children
- Professional, clean palettes for older children

---

# 12. ENGAGEMENT & DISENGAGEMENT PROTOCOL

### 12.1 Detection Signals

| Signal | Threshold | Action |
|--------|-----------|--------|
| Response time spike | 3 consecutive > 2× average | Scaffold + encouragement |
| Accuracy cliff | Drops >30% from session avg | Decrease difficulty |
| Rage-tapping | < 800ms + qualityRank 3 × 3 | Micro-break (breathing) |
| Session fatigue | > 80% of age max session | Gentle wind-down |
| Repeated failure | Same skill, qualityRank 3 × 3 | Switch to stronger skill |

### 12.2 Micro-Break Types

| Age Band | Break Activity | Duration |
|----------|---------------|----------|
| 3-5 | Breathing buddy animation | 10s |
| 5-7 | "Shake your hands!" (physical) | 8s |
| 8-10 | Fun fact / curiosity hook | 12s |
| 11-13 | Progress visualization | 10s |
| 14-17 | Insight: "Your persistence score…" | 8s |

---

# 13. i18n & LOCALIZATION RULES

### 13.1 Minimum Language Support

| Priority | Languages | Status |
|----------|----------|--------|
| **P0** | English (en) | REQUIRED — all content |
| **P0** | Hindi (hi) | REQUIRED — all authored question/scenario data |
| **P0** | Spanish (es) | REQUIRED — all authored question/scenario data |
| **P2** | Arabic (ar), German (de) | Optional, planned |

> **BREAKING CHANGE (April 2026):** `hi` and `es` are now **REQUIRED** (not optional) for ALL
> user-facing text in question/scenario data files. Any data file missing `hi` or `es`
> is a **compliance failure** and CANNOT ship.

### 13.2 `LocalizedString` Contract — CANONICAL TYPE

```typescript
// ✅ IMPORT from packages/shared — DO NOT redefine locally
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

// The type:
type LocalizedString = {
  en: string;   // REQUIRED — always present
  hi: string;   // REQUIRED — ALL authored data
  es: string;   // REQUIRED — ALL authored data
  ar?: string;  // Optional extended locale
  de?: string;  // Optional extended locale
};
```

**Every user-facing field in question/scenario data MUST use `LocalizedString`:**

```typescript
// ❌ BEFORE (wrong — English-only)
scenario: {
  setup: "Max is playing with his toy.",
  character: "Max",
}

// ✅ AFTER (correct — LocalizedString for all user-facing text)
scenario: {
  setup: {
    en: "Max is playing with his toy.",
    hi: "मैक्स अपने खिलौने से खेल रहा है।",
    es: "Max está jugando con su juguete.",
  },
  character: "Max",  // proper noun — no translation needed
}
```

**Fields that MUST use `LocalizedString` in EVERY question type:**

| Field | Type | Applies To |
|-------|------|------------|
| `scenario.setup` / `scenario.text` | `LocalizedString` | All modules |
| `challenge` | `LocalizedString` | All modules |
| `choice.action` / `choice.text` | `LocalizedString` | All modules |
| `consequence.immediate` | `LocalizedString` | Think-Feel |
| `consequence.longTermHint` | `LocalizedString` | Think-Feel |
| `consequenceStep.text` (step1/2/3) | `LocalizedString` | Logic Detectives |
| `tryAgainPrompt` | `LocalizedString` | Scenario questions |
| `reflectionGate.questions[].text` | `LocalizedString` | All modules |
| `feedback.scaffoldHint` | `LocalizedString` | Puzzle modules |
| `reflection.prompt` / `reflection.insightToReveal` | `LocalizedString` | All modules |
| `postSolutionAnalysis.summary` | `LocalizedString` | Ages 14-17 |
| `postSolutionAnalysis.deepDive.*.explanation` | `LocalizedString` | Ages 14-17 |
| `supportMessage` (EvaluationResult) | `LocalizedString` | All engines |
| `hint` / `name` (level data) | `LocalizedString` | Santa Delivery, etc. |

**Fields that do NOT need translation:**
- `id`, `ageBand`, `difficulty`, `subSkill` — internal identifiers
- `character`, `otherCharacters` — proper names (may be culturally adapted)
- `visualAsset`, `background`, `sound`, `emoji` — asset keys
- `tags`, `thinkingPattern` — internal metadata

### 13.3 Rules

- **NEVER hardcode strings** — all user-facing text in `LocalizedString` records or `tUI()` maps
- **NEVER assume left-to-right** — Arabic is RTL
- **Cultural scenarios** must be regionally appropriate
- **`LocalizedString` is imported from `@pequemente/shared/types/localizedString`** — never redefine locally
- **All three required locales (`en`, `hi`, `es`) must be present** before a question is considered authored

### 13.4 Inline Language Ternary — BANNED ❌

This pattern is **forbidden** everywhere in the codebase:

```tsx
// ❌ NEVER — breaks es / ar / de users silently, untestable
{uiLanguage === 'hi' ? 'करके देखो' : 'Try it'}
lang === 'hi' ? field.hi : field.en
lang === 'en' ? field.en : field.hi
```

**The correct pattern for every module:**

```ts
// ✅ ALWAYS — static UI labels: module-level string map + tUI()
const UI_STRINGS: Record<SupportedLanguage, UiStrings> = {
  en: { tryIt: '🎮 Try it', ... },
  hi: { tryIt: '🎮 करके देखो', ... },
  es: { tryIt: '🎮 Inténtalo', ... },
  ar: { tryIt: '🎮 جرّبه', ... },
  de: { tryIt: '🎮 Probier es', ... },
};
export function tUI(key: keyof UiStrings, lang: SupportedLanguage): string {
  return UI_STRINGS[lang]?.[key] ?? UI_STRINGS.en[key];
}

// ✅ ALWAYS — dynamic content fields: tField() helper
import { tField } from '@pequemente/shared/types/localizedString';
// or from module i18n.ts

export function tField(field: LocalizedString, lang: string): string {
  return (field as Record<string, string>)[lang] ?? field.en;
}
```

**In JSX:**
```tsx
// ✅ static label
{tUI('tryIt', uiLanguage)}

// ✅ content field (LocalizedString)
{tField(question.scenario.text, uiLanguage)}
{tField(choice.action, uiLanguage)}
{tField(question.challenge, uiLanguage)}
```

**Reference implementation:** `logic-detectives/i18n/i18n.ts` + `packages/shared/src/types/localizedString.ts`
- **Number formatting** varies by locale

---

# 14. TESTING CONTRACT

> **The TIME QUEST test suite (566 tests) is the reference for ALL modules.**  
> These patterns are **thumb rules** — apply them to every existing and new module.  
> Full reference: `.github/TEST_BIBLE.md`

---

### 14.0 The Thumb Rule

**Every module ships with 5 mandatory test files:**

| File | Purpose | Naming |
|------|---------|--------|
| `engine.test.ts` | Pure engine logic (evaluator, gating, cycle, scheduler) | `*.test.ts` |
| `ageBand.test.ts` | Age gate boundaries for ALL 5 bands | `*.test.ts` |
| `stateTransitions.test.ts` | Full journey simulation per age band | `*.integration.test.ts` |
| `content.compliance.test.ts` | Banned words + localization completeness | `*.compliance.test.ts` |
| `pedagogyRules.test.ts` | 10 Commandments + MODULE_BIBLE rules as assertions | `*.compliance.test.ts` |

---

### 14.1 Required Coverage

| Layer | Coverage Target | Test Type |
|-------|----------------|-----------|
| `engine/` | 100% line coverage | Unit (`*.test.ts`) |
| `engine/evaluator.ts` | Every qualityRank path (0,1,2,3) | Unit |
| `engine/levelAgeGating.ts` | **Every age boundary** (minAge-1=locked, minAge=allowed) | Unit |
| `engine/reflectionGate.ts` | Every FSM state transition | Unit |
| `engine/learningCycle.ts` | Every phase transition | Unit |
| Banned word corpus | 100% — all languages (en + hi + es) | Compliance |
| Age journey simulation | All 5 age bands (4, 6, 9, 12, 16) | Integration |
| Identity/rank framing | No extrinsic reward language in ANY text | Compliance |
| Localization | en + hi for ALL user-facing strings | Compliance |

---

### 14.2 Test File Naming Convention

```
<module>/__tests__/
  ├── engine.test.ts                    — Pure logic (evaluator, scheduler, learningCycle)
  ├── ageBand.test.ts                   — Age gate: isLevelAllowed(level, age) boundaries
  ├── stateTransitions.integration.test.ts — Full journey simulation per age band
  ├── content.compliance.test.ts        — Banned words + localization + structure
  └── pedagogyRules.compliance.test.ts  — 10 Commandments as assertions
```

---

### 14.3 Mandatory Test Patterns (Thumb Rules)

#### Pattern 1 — Age Boundary Tests (ALWAYS)
Test EVERY age boundary for EVERY level/gate. Format:
```typescript
it('age ${minAge - 1} → locked', () => expect(isLevelAllowed(level, minAge - 1)).toBe(false));
it('age ${minAge} → allowed (boundary)', () => expect(isLevelAllowed(level, minAge)).toBe(true));
```
**Never skip boundary tests. Off-by-one errors cause wrong content to reach children.**

#### Pattern 2 — Full Journey Simulation (ALWAYS)
```typescript
function simulateFullJourney(playerAge: number) { /* complete all accessible levels */ }
// Must run for ages: 4, 6, 9, 12, 16 (one per Piaget stage)
describe('Age 4 — Tiny Explorers', () => { /* journey + locked worlds */ });
describe('Age 9 — Young Thinkers', () => { /* journey + locked worlds */ });
// ... all 5 age bands
```

#### Pattern 3 — Banned Word Corpus (ALWAYS)
Every module MUST scan ALL user-facing text for:
```typescript
// CHILD-DIRECTED FEEDBACK (retry/success messages) — strict banned list:
const FEEDBACK_BANNED = ['wrong', 'incorrect', 'game over', 'failed', 'you lose'];

// ALL TEXT (narratives, labels, descriptions) — structural banned list:
const SHAME_LANGUAGE = ['game over', 'you failed', 'you are wrong', 'your answer is wrong'];
const COMBAT_LANGUAGE = ['boss fight', 'defeat', 'enemy', 'health bar', 'lives left'];
const EXTRINSIC_REWARD = ['score:', ' xp', 'xp!', 'leaderboard', 'earned points', 'rank #'];
const FIXED_MINDSET = ["you're so smart", "you're so clever"];
const PEER_COMPARISON = ['better than', 'rank #1', 'top of class'];
```
**Run this against every localization (en, hi, es) for every feedback string.**

#### Pattern 4 — Identity Framing Check (ALWAYS)
```typescript
// Identity statements must say "You ARE", never "You EARNED"
it('identity statement uses "You ARE" framing', () => {
  const stmt = getIdentityStatement(rank, age).en.toLowerCase();
  expect(stmt).toContain('you are');
  expect(stmt).not.toContain('you earned');
  expect(stmt).not.toContain('you won');
});
```

#### Pattern 5 — Localization Completeness (ALWAYS)
```typescript
// Every user-facing string must have en + hi minimum
it('has English text', () => expect(texts.en).toBeTruthy());
it('has Hindi text (P0 localization)', () => expect(texts.hi).toBeTruthy());
```

#### Pattern 6 — No isCorrect Boolean (ALWAYS)
```typescript
it('module types do not use isCorrect boolean', () => {
  const question = createQuestion();
  expect((question as Record<string, unknown>).isCorrect).toBeUndefined();
  // evaluation result uses qualityRank, not isCorrect
  const result = evaluateAnswer(question, answer);
  expect(result.qualityRank).toBeTypeOf('number');
  expect([0, 1, 2, 3]).toContain(result.qualityRank);
});
```

#### Pattern 7 — State Persistence (ALWAYS)
```typescript
it('state is serializable and restorable', () => {
  const state = createInitialState();
  const json = JSON.stringify(state);
  const restored = JSON.parse(json);
  expect(restored.version).toBeGreaterThanOrEqual(1);
  // Critical state fields survive round-trip
});
```

#### Pattern 8 — Scaffolding in Retry (ALWAYS)
```typescript
it('retry message contains scaffolding, not just re-instruction', () => {
  const retry = getRetryMessage().en.toLowerCase();
  const hasScaffolding = ["let's", 'together', 'check', 'step', 'think', 'help'].some(s => retry.includes(s));
  expect(hasScaffolding).toBe(true);
});
```

---

### 14.4 Test Doubles

- Use `Fake*` classes (e.g., `FakeEventBus`, `FakeSink`) — no mocking libraries
- Inject via constructor or DI container's `register()` method
- All engine tests = pure logic, no I/O, no storage, no network
- Use `beforeEach` to reset state, never share mutable state between tests

---

### 14.5 Test Doubles for TIME Date Mocking

For tests involving timestamps/scheduling:
```typescript
const NOW = 1_700_000_000_000; // Fixed timestamp
beforeEach(() => { vi.setSystemTime(NOW); });
afterEach(() => { vi.useRealTimers(); });
```

---

### 14.6 Reference Test Suite

The TIME QUEST test suite is the canonical reference:
```
apps/web/src/components/game/time-quest/__tests__/
├── worldGating.test.ts              (56 tests)  — Age gates
├── identityEngine.test.ts           (72 tests)  — Identity/rank
├── stateTransitions.test.ts         (37 tests)  — Journey simulation
├── worldDefinitions.compliance.test.ts (266 tests) — Content compliance
├── skillTaxonomy.test.ts            (68 tests)  — Skill taxonomy
└── pedagogyRules.compliance.test.ts  (67 tests) — 10 Commandments
Total: 566 tests — ALL green ✅
```

When in doubt about test pattern, copy from TIME QUEST and adapt.

---

### 14.7 Running Tests

```bash
# Single module
cd apps/web && npx vitest run src/components/game/<module-name>/__tests__

# All game module tests
cd apps/web && npx vitest run src/components/game

# Packages only
npm run test:packages   # from root

# Watch mode during development
cd apps/web && npx vitest src/components/game/<module-name>
```

---

# 15. PRE-SHIP CHECKLIST

Before any module is merged, verify:

```
□ TESTING (MODULE_BIBLE §14 — ALL required before merge)
  □ engine.test.ts present and passing
  □ ageBand.test.ts — every age boundary tested (minAge-1 = locked, minAge = allowed)
  □ stateTransitions.integration.test.ts — full journey for ages 4, 6, 9, 12, 16
  □ content.compliance.test.ts — banned word corpus scanned (all languages)
  □ pedagogyRules.compliance.test.ts — 10 Commandments as assertions
  □ All tests GREEN — zero failures, zero skipped
  □ No isCorrect boolean in any test assertion (uses qualityRank)

□ COMMANDMENTS
  □ No isCorrect boolean in evaluation — uses qualityRank 0-3
  □ No "Wrong!" / "Incorrect" / "Game Over" in any text
  □ No points / scores / XP / badges / leaderboards
  □ No peer comparison
  □ Failure = scaffolding, not shame

□ BLOOM LAYER (doc/BLOOM_TAXONOMY_LAYER.md)
  □ Every question declares competencyId matching skill-taxonomy.master.json
  □ Every question declares bloomLevel ∈ BLOOM_LEVELS
  □ bloomLevel ∈ competency.bloomLevels[]
  □ bloomLevel ∈ BLOOM_GATING_BY_AGE[ageBand] (NEVER CREATE for <14, EVALUATE <11, ANALYZE <8, APPLY <5)
  □ ≥2 questions per (competency × bloomLevel × ageBand) triple
  □ Each set of 5 has ≥2 distinct competencies and (when eligible) ≥2 distinct Bloom levels
  □ Adaptive engine walks Bloom levels in order (lowest unmastered first)

□ AGE GATING
  □ LEVEL_MIN_AGE map exported and enforced
  □ isLevelAllowed() used before presenting content
  □ Working memory limits respected (max choices per age)
  □ Session time limits per age band

□ FEEDBACK
  □ Feedback text varies by age band
  □ Process praise, not trait praise
  □ Growth mindset language only
  □ All text localized (en + hi minimum)

□ REFLECTION
  □ Reflection gate state machine implemented
  □ Age-appropriate reflection type used
  □ Strategy reflection for ages 8+ (intermittent)
  □ Micro-metacognition for ages 5-7

□ TTS
  □ Auto-play for 3-7
  □ On-demand for 8+
  □ Speed adjusted per age
  □ Works with reducedMotion setting

□ ENGINE INTEGRATION
  □ Uses SessionEngine (not custom session logic)
  □ Uses AdaptiveEngine for difficulty decisions
  □ Events published via EventBus
  □ Content passes Zod validation

□ STRUCTURE
  □ engine/ folder has ZERO React imports
  □ types/core.ts defines all module types
  □ __tests__/ has 100% engine coverage
  □ manifest.ts exports module metadata
  □ data/ folder exists inside module with index.ts (NOT in apps/web/src/data/)

□ ACCESSIBILITY
  □ High contrast mode supported
  □ Keyboard navigation works
  □ Screen reader labels present
  □ Color alone never conveys meaning
  □ Touch targets meet age-band minimums

□ i18n
  □ All user-facing text in TEXTS records
  □ en + hi present for all strings
  □ No hardcoded strings in components
```

---

# 16. ANTI-PATTERNS — NEVER DO THIS

| ❌ Anti-Pattern | Why It's Wrong | ✅ Correct Pattern |
|----------------|---------------|-------------------|
| `isCorrect: true/false` | Binary judgment violates Commandment #1 | `qualityRank: 0 \| 1 \| 2 \| 3` |
| `score += 100` | Extrinsic reward violates #3 | Track mastery progression instead |
| `if (age === 5)` | Fragile, doesn't respect bands | `if (playerAge >= LEVEL_MIN_AGE[level])` |
| Import from `apps/` in `packages/` | Violates dependency direction | `packages/ → NOTHING external` |
| `localStorage.setItem(...)` | Bypasses IStoragePort | Use `IStoragePort` via DI |
| `lang === 'hi' ? '...' : '...'` | **Breaks es/ar/de silently, untestable** | **`tUI('key', lang)` — see §13.4** |
| Adaptive logic in React component | Business logic in UI layer | Call `AdaptiveEngine.decide()` via SessionEngine |
| **`import {...} from '@/data/consequence*'`** | **Data lives outside module (§3.2 violation)** | **`import {...} from '@/components/game/think-feel/data'`** |
| **New file in `apps/web/src/data/` for a module** | **Global graveyard — violates §3.2** | **Create `<module>/data/index.ts` inside the module** |
| **Tests importing from `@/data/`** | **Tests must use module-relative paths** | **`import {...} from '../data'` (module-relative)** |
| Same feedback for all ages | Violates age-appropriate feedback | Age-banded `TEXTS` records |
| `<Leaderboard />` for ages < 11 | Peer comparison violates #6 | Self-comparison growth charts only |
| Hardcoded skill strings | Not from SKILL_TAXONOMY | Import from `@pequemente/config` |
| Custom session loop | Bypasses SessionEngine | Use `startSession → nextQuestion → submitAnswer` |
| `"Wrong!"` in feedback text | Judgment language banned | `"Hmm, let's look at this together."` |
| Text input for ages < 8 | Beyond cognitive capacity | Emoji/MC choices only |

---

# 17. REFERENCE MODULE — CLOCK MASTER

The **Clock Master** module (`apps/web/src/components/game/clock-master/`) is the reference implementation. When in doubt, follow its patterns:

### What Clock Master Gets Right:

| Feature | Implementation |
|---------|---------------|
| **qualityRank** | `engine/evaluator.ts` — `deriveQualityRank()` with 4-level assessment |
| **Level-age gating** | `engine/levelAgeGating.ts` — `LEVEL_MIN_AGE`, `isLevelAllowed()`, `getAgeGroup()` |
| **Reflection gate** | `engine/reflectionGate.ts` — 5-state FSM with error-specific prompts |
| **Learning cycle** | `engine/learningCycle.ts` — concept→evaluate→reflect→reinforce→progress |
| **Concept cards** | `engine/conceptIntro.ts` — discovery-based with analogies, discoverPoints |
| **Strategy reflection** | `ui/components/StrategyReflection.tsx` — 4 age tiers (preop, early-concrete, concrete, formal) |
| **Confidence check** | `ui/components/ConfidenceCheck.tsx` — metacognitive pause before submit |
| **Fatigue break** | `ui/components/FatigueBreakPrompt.tsx` — session pacing |
| **i18n** | `i18n/` — localized text for en, hi, es |
| **Pure engine** | `engine/` — zero React imports, fully testable |
| **Types** | `types/core.ts` — all types in one file, `QualityRank` used throughout |

### Module Manifest Pattern:

```typescript
// manifest.ts
export const CLOCK_MASTER_MANIFEST = {
  id: 'clock-master',
  name: { en: 'Clock Master', hi: 'क्लॉक मास्टर' },
  pillar: 'LOGIC',
  minAge: 3,
  maxAge: 17,
  levels: 13,    // 0-12
  skills: ['analog-read', 'digital-read', 'roman-read', /* ... */],
  languages: ['en', 'hi', 'es'],
  version: '2.0.0',
};
```

---

# APPENDIX A: Quick Decision Trees

## A.1 "What reflection type should I use?"

```
Is child age < 5?
  → Emotion face tap (3 emoji choices, no text)
Is child age 5-7?
  → "Did you know or guess?" (4 simple MC)
Is child age 8-10?
  → "How did you figure that out?" (4 strategy MC)
Is child age 11+?
  → "What was your strategy?" (free text)
```

## A.2 "How many choices can I show?"

```
Age 3-5:  max 3
Age 5-7:  max 4
Age 8-10: max 5-6
Age 11-13: max 7
Age 14-17: max 10
```

## A.3 "Should TTS auto-play?"

```
Age 3-5:  YES, immediately (delay: 0)
Age 5-7:  YES, after 3 seconds (delay: 3000)
Age 8+:   NO, on-demand (tap icon)
```

## A.4 "Can I use text input?"

```
Age 3-7:  🚫 NO — use image/emoji choices only
Age 8-10: ⚠️ Short text only (max 50 chars)
Age 11+:  ✅ Yes — free text up to 200 chars
```

---

**END OF MODULE BIBLE v1.0**

> When in doubt, re-read the 10 Commandments.  
> When still in doubt, look at Clock Master.  
> When STILL in doubt, ask for the age band and skill mapping.

