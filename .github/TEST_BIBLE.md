# 🧪 TEST BIBLE
## Think-Feel-Play — Testing Standards & Thumb Rules

**Version:** 1.0  
**Created:** April 10, 2026  
**Status:** Active — Binding for ALL Modules (Existing + New)  
**Canonical Reference:** TIME QUEST test suite (566 tests, 6 files, all green)  
**Authority:** Read before writing ANY test. If you're not testing these things, you're not done.

---

> **Tests are the pedagogy enforcement layer.**  
> They don't just check code — they guard children from wrong content.

---

## 📋 TABLE OF CONTENTS

1. [Philosophy](#1-philosophy)
2. [The 5 Mandatory Test Files](#2-the-5-mandatory-test-files)
3. [Thumb Rules — Pattern Catalogue](#3-thumb-rules--pattern-catalogue)
4. [Banned Word Corpus](#4-banned-word-corpus)
5. [Age Band Test Matrix](#5-age-band-test-matrix)
6. [Module Test Template](#6-module-test-template)
7. [Compliance Test Template](#7-compliance-test-template)
8. [Reference Suite — TIME QUEST](#8-reference-suite--time-quest)
9. [Existing Module Compliance Gaps](#9-existing-module-compliance-gaps)
10. [CI/CD Integration](#10-cicd-integration)

---

# 1. PHILOSOPHY

Tests in this platform serve THREE purposes:

| Purpose | Description | Priority |
|---------|-------------|----------|
| **Pedagogy Guard** | Ensure no banned language reaches children | P0 — highest |
| **Age Safety Gate** | Ensure wrong cognitive content doesn't reach wrong age | P0 — highest |
| **Logic Correctness** | Ensure engine math/logic is correct | P1 |
| **Regression Prevention** | Ensure fixes don't break other things | P2 |

**P0 tests (compliance) must ALWAYS pass. They are non-negotiable.**  
A failing pedagogy test = wrong content may reach a child. Ship nothing until P0 is green.

---

# 2. THE 5 MANDATORY TEST FILES

Every module in `apps/web/src/components/game/<module>/` **MUST** have these 6 files:

```
<module>/__tests__/
├── 1. engine.test.ts                              ← Pure logic: evaluator, scheduler, cycles
├── 2. ageBand.test.ts                             ← Age gate boundaries (all 5 Piaget bands)
├── 3. stateTransitions.integration.test.ts        ← Full journey simulation per age band
├── 4. content.compliance.test.ts                  ← Banned words + localization + structure
├── 5. pedagogyRules.compliance.test.ts            ← 10 Commandments as executable assertions
└── 6. shellRender.integration.test.tsx            ← React render: no blank screen, AnimatePresence guard
```

**Acceptable if merged into fewer files for smaller modules, but all 6 CATEGORIES must be covered.**

> **Rule 9 (April 2026):** `shellRender.integration.test.tsx` was added after the Logic Detectives blank-screen
> incident. `AnimatePresence` without `initial={false}` causes content to start at `opacity:0` on first mount.
> If the background is near-white (e.g., `from-slate-50`), the screen appears blank. Pure logic tests don't
> catch this — only React render tests do.

---

# 3. THUMB RULES — PATTERN CATALOGUE

## Rule 1: Always Test EVERY Age Boundary

For every gate (`isLevelAllowed`, `isWorldAgeAppropriate`, `computeStatus`), test:
- `age = minAge - 1` → must be `false` / `'locked'`
- `age = minAge` → must be `true` / `'available'` (boundary — the most important case)
- `age = minAge + 1` → must be `true`

```typescript
// PATTERN — copy this for every age gate
describe('Age gate: Level X (minAge: N)', () => {
  it(`age ${N - 1} → locked (below minimum)`, () => {
    expect(isLevelAllowed(X, N - 1)).toBe(false);
  });
  it(`age ${N} → allowed (boundary — most critical)`, () => {
    expect(isLevelAllowed(X, N)).toBe(true);
  });
  it(`age ${N + 1} → allowed`, () => {
    expect(isLevelAllowed(X, N + 1)).toBe(true);
  });
});
```

**Why:** Off-by-one in age gates means a 4-year-old gets content designed for 5-year-olds. Always test the boundary.

---

## Rule 2: Always Simulate Full Journey Per Age Band

For every module, simulate complete journeys for one representative age in each band:

```typescript
const AGE_BAND_REPRESENTATIVES = [4, 6, 9, 12, 16]; // one per Piaget stage

AGE_BAND_REPRESENTATIVES.forEach(age => {
  describe(`Age ${age} full journey`, () => {
    it(`completes ${expectedWorldCount(age)} worlds/levels`, () => {
      const result = simulateJourney(age);
      expect(result.completed).toBe(expectedWorldCount(age));
    });
    it('all inaccessible content remains locked', () => {
      const result = simulateJourney(age);
      result.locked.forEach(item => {
        expect(isAccessible(item, age)).toBe(false);
      });
    });
  });
});
```

---

## Rule 3: Always Scan Banned Word Corpus

Every module's compliance test must scan ALL user-facing strings. Use this corpus:

```typescript
// File: <module>/__tests__/content.compliance.test.ts

// STRICT FEEDBACK BAN — applies to retry/success/feedback messages only
export const FEEDBACK_BANNED = [
  'wrong', 'incorrect', 'game over', 'failed', 'you lose',
];

// STRUCTURAL BAN — applies to ALL text in ALL languages
export const ALL_TEXT_BANNED = [
  // Shame
  'game over', 'you failed', 'you are wrong', 'your answer is wrong', 'you lose',
  // Combat
  'boss fight', 'defeat', 'enemy', 'health bar', 'lives left', 'beat the boss',
  // Extrinsic rewards
  'score:', ' xp', 'xp!', 'leaderboard', 'earned points', 'gained xp', 'rank #',
  // Fixed mindset
  "you're so smart", "you're so clever", "you're a genius",
  // Peer comparison
  'better than', 'rank #1', 'top of class', 'beat your friend',
];
```

Scan pattern:
```typescript
ALL_TEXT_BANNED.forEach(banned => {
  it(`No text contains "${banned}"`, () => {
    allModuleText.forEach(text => {
      expect(text.toLowerCase()).not.toContain(banned);
    });
  });
});
```

---

## Rule 4: Always Check qualityRank, Never isCorrect

```typescript
// In evaluator tests:
it('uses qualityRank (0-3), never isCorrect boolean', () => {
  const result = evaluateAnswer(question, answer);
  // qualityRank MUST exist and be 0|1|2|3
  expect([0, 1, 2, 3]).toContain(result.qualityRank);
  // isCorrect may exist as convenience but must not drive feedback
  // The TYPE must use qualityRank as primary discriminant
});

// In module type tests:
it('question type has no isCorrect field', () => {
  const q = createQuestion();
  expect((q as Record<string, unknown>).isCorrect).toBeUndefined();
});
```

---

## Rule 5: Always Check Retry Has Scaffolding

```typescript
it('retry message contains scaffolding, not just re-testing', () => {
  const SCAFFOLDING_SIGNALS = ["let's", 'together', 'check', 'step', 'think', 'help', 'look', 'try'];
  const retry = getRetryMessage(skill, errorSubType).en.toLowerCase();
  const hasScaffolding = SCAFFOLDING_SIGNALS.some(s => retry.includes(s));
  expect(hasScaffolding, `Retry for ${skill} lacks scaffolding`).toBe(true);
});
```

---

## Rule 6: Always Check Localization Completeness

```typescript
// For every text pack:
(['en', 'hi'] as const).forEach(lang => {  // en+hi = P0 minimum
  it(`${lang}: all required strings present`, () => {
    const t = TEXTS[lang];
    expect(t.title).toBeTruthy();
    expect(t.feedback).toBeTruthy();
    expect(t.retry).toBeTruthy();
  });
});
```

---

## Rule 7: Always Test State Is Serializable

```typescript
it('state survives JSON round-trip (for storage)', () => {
  const state = createInitialState();
  const restored = JSON.parse(JSON.stringify(state));
  expect(restored.version).toBeGreaterThanOrEqual(1);
  // Verify critical fields
  expect(restored.identityRank ?? restored.masteryLevel).toBeDefined();
});
```

---

## Rule 8: Always Test Identity Framing Is Intrinsic

```typescript
it('success message uses "You ARE" framing, not "You EARNED"', () => {
  const msg = getSuccessMessage(rank, age).en.toLowerCase();
  expect(msg).not.toContain('you earned');
  expect(msg).not.toContain('you won');
  expect(msg).not.toContain('you unlocked');  // narrative unlock OK, not reward
  // Must reference identity or ability
  const hasIdentity = ['you are', 'you can', 'you know', 'you think'].some(p => msg.includes(p));
  expect(hasIdentity).toBe(true);
});
```

---

# 4. BANNED WORD CORPUS

## 4.1 Complete Reference

Copy this into every `content.compliance.test.ts`:

```typescript
/**
 * BANNED WORD CORPUS — from MODULE_BIBLE §5.2 + PEDAGOGY_REFERENCE §16.2
 *
 * IMPORTANT DISTINCTION:
 * - FEEDBACK_BANNED: applies ONLY to child-directed feedback (retry/success/toast)
 * - ALL_TEXT_BANNED: applies to ALL user-facing text in ALL contexts
 *
 * The word "wrong" in "The clock is showing a confused time" (world narrative) = OK
 * The word "wrong" in "Your answer is wrong" (feedback) = BANNED
 */

/** Banned in child-directed feedback ONLY */
export const FEEDBACK_BANNED = [
  'wrong', 'incorrect', 'game over', 'failed', 'you lose',
];

/** Banned in ALL text, ALL languages */
export const ALL_TEXT_BANNED = [
  // Shame language
  'game over',
  'you failed',
  'you are wrong',
  'your answer is wrong',
  // Combat language (boss fight framing)
  'boss fight', 'defeat', 'enemy', 'health bar', 'lives left', 'beat the boss',
  // Extrinsic rewards (violates Commandment #3)
  'score:', ' xp', 'xp!', 'leaderboard', 'earned points', 'gained xp', 'rank #',
  // Fixed mindset praise (violates growth mindset, §1.3)
  "you're so smart", "you're so clever", "you're a genius",
  // Peer comparison (violates Commandment #6)
  'better than', 'rank #1', 'top of class', 'beat your friend',
];
```

## 4.2 Context Rules

| Context | Rule | Example OK | Example BANNED |
|---------|------|-----------|----------------|
| **World/crisis narrative** | Only ALL_TEXT_BANNED applies | "The clocks are showing a different time" | "You got it wrong" |
| **Retry message** | FEEDBACK_BANNED + ALL_TEXT_BANNED | "Let's look together — what do you think?" | "Incorrect! Try again." |
| **Success message** | FEEDBACK_BANNED + ALL_TEXT_BANNED | "You helped the town!" | "You scored 100 points!" |
| **FeedbackToast** | FEEDBACK_BANNED + ALL_TEXT_BANNED | "That really got me thinking!" | "Wrong! Try again." |
| **TTS auto-play text** | FEEDBACK_BANNED + ALL_TEXT_BANNED | "Interesting! What happens if...?" | "Incorrect!" |

---

# 5. AGE BAND TEST MATRIX

Every module test suite must cover **all 5 Piaget stages**:

| Age | Piaget Stage | Representative Age to Test | Key Things to Verify |
|-----|-------------|---------------------------|---------------------|
| **3-5** | Preoperational | **4** | Max 3 choices; no text input; TTS auto; physical/concrete |
| **5-7** | Pre→Concrete | **6** | Max 4 choices; no text input; TTS auto-delay; simple MC |
| **8-10** | Concrete Operational | **9** | Max 5-6 choices; short text OK; duration/multi-step |
| **11-13** | Concrete→Formal | **12** | Max 7 choices; text input OK; abstract concepts |
| **14-17** | Formal Operational | **16** | Max 10 choices; full text; systems thinking |

For EVERY test involving `playerAge`, test at least: **4, 6, 9, 12, 16**.

---

# 6. MODULE TEST TEMPLATE

Copy this for every new module. Fill in the module-specific parts.

```typescript
/**
 * <MODULE_NAME> — Engine Tests
 *
 * Tests: evaluation, age gating, learning cycle
 * Pattern: TIME QUEST reference suite (TEST_BIBLE §3)
 * Coverage: 100% engine/ layer
 */
import { describe, expect, it } from 'vitest';
import { isLevelAllowed, LEVEL_MIN_AGE } from '../engine/levelAgeGating';
import { deriveQualityRank, evaluateAnswer } from '../engine/evaluator';
import { createLearningCycleContext, reduceLearningCycle } from '../engine/learningCycle';
// ... other engine imports

// ─── AGE GATE TESTS (Rule 1 — ALWAYS) ────────────────────────────────────────

describe('Level Age Gates — Piaget boundaries', () => {
  Object.entries(LEVEL_MIN_AGE).forEach(([level, minAge]) => {
    describe(`Level ${level} (minAge: ${minAge})`, () => {
      it(`age ${minAge - 1} → locked`, () => {
        expect(isLevelAllowed(Number(level), minAge - 1)).toBe(false);
      });
      it(`age ${minAge} → allowed (boundary)`, () => {
        expect(isLevelAllowed(Number(level), minAge)).toBe(true);
      });
    });
  });
});

// ─── EVALUATOR TESTS — qualityRank paths ─────────────────────────────────────

describe('evaluateAnswer — qualityRank (0-3)', () => {
  it('optimal answer → qualityRank 0', () => { /* ... */ });
  it('good answer → qualityRank 1', () => { /* ... */ });
  it('partial answer → qualityRank 2', () => { /* ... */ });
  it('misconception → qualityRank 3', () => { /* ... */ });

  it('never uses isCorrect as primary discriminant', () => {
    const result = evaluateAnswer(question, answer);
    expect([0, 1, 2, 3]).toContain(result.qualityRank);
  });
});

// ─── LEARNING CYCLE ───────────────────────────────────────────────────────────
// (Use exact pattern from clock-master/__tests__/learningCycle.test.ts)

// ─── REFLECTION GATE ─────────────────────────────────────────────────────────
// (Use exact pattern from clock-master/__tests__/reflectionGate.test.ts)
```

---

# 7. COMPLIANCE TEST TEMPLATE

Copy this for every new module's compliance tests.

```typescript
/**
 * <MODULE_NAME> — Content & Pedagogy Compliance Tests
 *
 * P0: These tests MUST pass before anything ships.
 * They guard children from wrong content.
 *
 * Based on: TEST_BIBLE §3 (Thumb Rules) + MODULE_BIBLE §5 (Banned Language)
 */
import { describe, expect, it } from 'vitest';

// ─── BANNED WORD CORPUS ───────────────────────────────────────────────────────
const FEEDBACK_BANNED = ['wrong', 'incorrect', 'game over', 'failed', 'you lose'];
const ALL_TEXT_BANNED = [
  'game over', 'you failed', 'you are wrong',
  'boss fight', 'defeat', 'enemy', 'health bar', 'lives left',
  'score:', ' xp', 'xp!', 'leaderboard', 'earned points', 'rank #',
  "you're so smart", "you're so clever",
  'better than', 'rank #1', 'top of class',
];

// ─── COLLECT ALL TEXT ─────────────────────────────────────────────────────────
function collectAllText(): string[] {
  // Return ALL user-facing strings from this module in all languages
  // Include: prompts, feedback, hints, titles, descriptions
  return [];  // TODO: implement for module
}
function collectFeedbackText(): string[] {
  // Return ONLY child-directed feedback (retry, success, toast messages)
  return [];  // TODO: implement for module
}

// ─── COMMANDMENT #1: NO isCorrect BOOLEAN ────────────────────────────────────
describe('Commandment #1: qualityRank, never isCorrect', () => {
  it('question types use qualityRank not isCorrect', () => { /* ... */ });
});

// ─── COMMANDMENT #3: NO EXTRINSIC REWARDS ────────────────────────────────────
describe('Commandment #3: No points/XP/badges/leaderboards', () => {
  it('no extrinsic reward language in any text', () => {
    const allText = collectAllText();
    ALL_TEXT_BANNED.filter(w => ['score:', ' xp', 'leaderboard', 'earned points', 'rank #'].includes(w))
      .forEach(banned => {
        allText.forEach(text => expect(text.toLowerCase()).not.toContain(banned));
      });
  });
});

// ─── COMMANDMENT #4: ENABLE FAILURE — NO SHAME ───────────────────────────────
describe('Commandment #4: Scaffolding, not shame', () => {
  it('feedback text contains no banned shame language', () => {
    const feedbackText = collectFeedbackText();
    FEEDBACK_BANNED.forEach(banned => {
      feedbackText.forEach(text => {
        expect(text.toLowerCase(), `Found "${banned}"`).not.toContain(banned);
      });
    });
  });
  it('retry messages contain scaffolding', () => { /* Rule 5 */ });
});

// ─── COMMANDMENT #5: BUILD IDENTITY ──────────────────────────────────────────
describe('Commandment #5: Identity framing', () => {
  it('success messages use "You ARE" not "You EARNED"', () => { /* Rule 8 */ });
});

// ─── COMMANDMENT #6: NO PEER COMPARISON ───────────────────────────────────────
describe('Commandment #6: No peer comparison', () => {
  it('no peer comparison language', () => {
    const allText = collectAllText();
    ['better than', 'rank #1', 'top of class'].forEach(banned => {
      allText.forEach(text => expect(text.toLowerCase()).not.toContain(banned));
    });
  });
});

// ─── AGE BAND COGNITIVE LIMITS ────────────────────────────────────────────────
describe('MODULE_BIBLE §4: Age Band Limits', () => {
  it('Ages 3-5: max 3 choices enforced', () => { /* ... */ });
  it('Ages 5-7: max 4 choices enforced', () => { /* ... */ });
  it('Ages 3-7: no text input', () => { /* ... */ });
});

// ─── LOCALIZATION COMPLETENESS ────────────────────────────────────────────────
describe('MODULE_BIBLE §13: i18n completeness', () => {
  it('all strings have en + hi minimum', () => { /* Rule 6 */ });
});

// ─── FULL BANNED WORD SCAN ────────────────────────────────────────────────────
describe('Full banned word scan — ALL languages', () => {
  const allText = collectAllText();
  ALL_TEXT_BANNED.forEach(banned => {
    it(`No text contains "${banned}"`, () => {
      allText.forEach(text => {
        expect(text.toLowerCase()).not.toContain(banned);
      });
    });
  });
});
```

---

# 8. REFERENCE SUITE — TIME QUEST

The TIME QUEST test suite (April 10, 2026) is the **canonical reference** for all test patterns.

**566 tests, 6 files, all green ✅**

```
apps/web/src/components/game/time-quest/__tests__/
├── worldGating.test.ts                   56 tests   Age gates (Piaget boundaries)
├── identityEngine.test.ts                72 tests   Identity/rank (Erikson framing)
├── stateTransitions.test.ts              37 tests   Full journey per age band
├── worldDefinitions.compliance.test.ts  266 tests   Content compliance (world × lang × rule)
├── skillTaxonomy.test.ts                 68 tests   Skill taxonomy (new skills formally added)
└── pedagogyRules.compliance.test.ts      67 tests   10 Commandments as assertions
```

### What Each File Tests (Quick Reference)

| File | Key Patterns Used | Apply To |
|------|------------------|----------|
| `worldGating.test.ts` | Rule 1 (boundary), Rule 2 (journey) | All modules with age gates |
| `identityEngine.test.ts` | Rule 4 (identity), Rule 8 (intrinsic) | All modules with feedback/ranks |
| `stateTransitions.test.ts` | Rule 2 (journey), Rule 7 (serializable) | All modules with session state |
| `worldDefinitions.compliance.test.ts` | Rule 3 (banned), Rule 6 (i18n) | All modules with content data |
| `skillTaxonomy.test.ts` | Rule 1 (boundaries), Rule 4 (taxonomy) | All modules adding new skills |
| `pedagogyRules.compliance.test.ts` | Rules 3,4,5,6,8 (all compliance) | ALL modules — mandatory |

---

# 9. EXISTING MODULE COMPLIANCE GAPS

These gaps must be closed by the **next sprint**:

| Module | Missing Tests | Priority |
|--------|--------------|----------|
| `clock-master` | `content.compliance.test.ts` (banned word scan) | P0 |
| `clock-master` | `pedagogyRules.compliance.test.ts` (10 Commandments) | P0 |
| `clock-master` | Full journey simulation for ages 4, 6, 9, 12, 16 | P1 |
| `languagebee` | ALL 5 mandatory files | P0 |
| `think-feel` | `pedagogyRules.compliance.test.ts` | P0 |
| `santa-delivery` | ALL 5 mandatory files | P1 |
| `lego` | ALL 5 mandatory files | P1 |
| `tower-hanoi` | `content.compliance.test.ts` + `pedagogyRules` | P0 |
| `yoga` | ALL 5 mandatory files | P2 |

**P0 = blocks next release. P1 = must be in sprint backlog. P2 = tracked.**

---

# 10. CI/CD INTEGRATION

Tests run in this order on every PR:

```yaml
# .github/workflows/test.yml
jobs:
  p0-compliance:          # Runs first — blocks merge if fails
    run: npx vitest run --reporter=verbose src/components/game/**/__tests__/*.compliance.test.ts

  p0-age-safety:          # Runs second — blocks merge if fails
    run: npx vitest run src/components/game/**/__tests__/ageBand.test.ts

  p1-engine-logic:        # Runs third
    run: npx vitest run src/components/game/**/__tests__/engine.test.ts

  p2-integration:         # Runs last
    run: npx vitest run src/components/game/**/__tests__/stateTransitions*.test.ts
```

**Compliance tests must ALWAYS run before logic tests.**  
A module with passing engine tests but failing compliance tests does NOT ship.

---

## Rule 9: Always Test Shell React Render (no blank-screen regression)

Every module that has a `<ModuleShell>` component MUST have a `shellRender.integration.test.tsx` file.

**When to apply:** Any module with an `AnimatePresence`-wrapped screen FSM (game shell).

**Why:** Pure logic tests don't catch visual blank-screen bugs. A shell can have correct state but
render invisible content if `AnimatePresence` starts with `opacity:0` and the background is light.

```typescript
// File: <module>/__tests__/shellRender.integration.test.tsx
// @vitest-environment jsdom

// REQUIRED mocks: framer-motion (passthrough), LanguageContext, shadcn/ui, lucide-react

// MANDATORY assertions per age band representative (4, 6, 9, 12, 16):
it('HomeScreen renders game title immediately', () => { ... });
it('Start button is visible', () => { ... });
it('HomeScreen background is non-white (bg-gradient contains from-indigo-* or similar)', () => { ... });

// MANDATORY regression guards:
it('AnimatePresence initial={false} — content in DOM on first render', () => { ... });
it('age label uses tUI() NOT inline lang ternary', () => { ... });
it('<gamePhase>-playing IS in ACTIVE_PLAYING_PHASES', () => { ... });
```

**Root cause this rule guards against (Logic Detectives, April 2026):**
- `AnimatePresence` without `initial={false}` causes first child to start at `opacity:0`
- Background `from-slate-50 to-indigo-50` ≈ white → screen appears blank for 0.4s
- Fix: `<AnimatePresence mode="wait" initial={false}>` + richer background gradient

**3 things to check when a module shows blank screen with no console error:**
1. `AnimatePresence` missing `initial={false}` on the shell's screen router
2. Background color indistinguishable from page background
3. Module's playing phase missing from `ACTIVE_PLAYING_PHASES` in `thinkFeelConstants.ts`

---

## Quick Reference Card

```
┌──────────────────────────────────────────────────────────┐
│              TEST BIBLE QUICK REFERENCE                   │
├──────────────────────────────────────────────────────────┤
│ Rule 1: Always test age boundary (minAge-1 AND minAge)    │
│ Rule 2: Simulate full journey for ages 4,6,9,12,16        │
│ Rule 3: Scan banned word corpus (feedback + all text)     │
│ Rule 4: qualityRank, NEVER isCorrect                      │
│ Rule 5: Retry message has scaffolding keywords            │
│ Rule 6: en + hi present for ALL strings                   │
│ Rule 7: State survives JSON round-trip                    │
│ Rule 8: "You ARE", never "You EARNED"                     │
│ Rule 9: shellRender.integration.test.tsx for every shell  │
│         → AnimatePresence initial={false} guard           │
│         → non-white background guard                      │
│         → ACTIVE_PLAYING_PHASES guard                     │
│ Rule 10: Bloom coverage & age-gating (see §11)            │
│         → competencyId + bloomLevel on every question     │
│         → bloomLevel ∈ BLOOM_GATING_BY_AGE[ageBand]       │
│         → ≥2 questions per (comp × bloom × age) triple    │
├──────────────────────────────────────────────────────────┤
│ 6 mandatory files: engine / ageBand / state /             │
│   content.compliance / pedagogyRules / shellRender        │
├──────────────────────────────────────────────────────────┤
│ Reference: time-quest/__tests__/ (566 tests, all green)   │
│ Reference: logic-detectives/__tests__/ (277 tests)        │
└──────────────────────────────────────────────────────────┘
```

---

## Rule 10: Always Verify Bloom Layer Coverage and Gating

Every module's `content.compliance.test.ts` and `pedagogyRules.compliance.test.ts`
MUST include the following Bloom assertions. Full spec: **`doc/BLOOM_TAXONOMY_LAYER.md`**.

### In `content.compliance.test.ts`

```typescript
import {
  BLOOM_LEVELS,
  BLOOM_GATING_BY_AGE,
  isBloomAllowedForAge,
  type BloomLevel,
} from '@pequemente/shared/types/bloom';
import skillTaxonomy from '../../../../../doc/skill-taxonomy.master.json';

const allQuestions = collectAllQuestions(); // module-specific

describe('Bloom Layer — content compliance (Rule 10)', () => {
  it('every question declares competencyId', () => {
    allQuestions.forEach(q => expect(q.competencyId).toBeTruthy());
  });

  it('every question declares a valid bloomLevel', () => {
    allQuestions.forEach(q => expect(BLOOM_LEVELS).toContain(q.bloomLevel));
  });

  it('competencyId matches a competency declared on its sub-skill', () => {
    allQuestions.forEach(q => {
      const sub = (skillTaxonomy as any).subSkills[q.subSkill];
      const comp = sub?.competencies?.find((c: any) => c.id === q.competencyId);
      expect(comp, `Unknown competency ${q.competencyId}`).toBeTruthy();
    });
  });

  it('bloomLevel is within the competency\'s declared bloomLevels[]', () => {
    allQuestions.forEach(q => {
      const sub = (skillTaxonomy as any).subSkills[q.subSkill];
      const comp = sub.competencies.find((c: any) => c.id === q.competencyId);
      expect(comp.bloomLevels).toContain(q.bloomLevel);
    });
  });

  it('bloomLevel is permitted for ageBand', () => {
    allQuestions.forEach(q => {
      expect(isBloomAllowedForAge(q.bloomLevel, q.ageBand)).toBe(true);
    });
  });

  it('≥2 questions per (competency × bloom × age) triple', () => {
    const counts = new Map<string, number>();
    allQuestions.forEach(q => {
      const k = `${q.competencyId}|${q.bloomLevel}|${q.ageBand}`;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    });
    counts.forEach((n, k) => expect(n, `Triple "${k}" has only ${n}`).toBeGreaterThanOrEqual(2));
  });
});
```

### In `pedagogyRules.compliance.test.ts`

```typescript
describe('Bloom × Age — hard gates (Rule 10)', () => {
  const FORBIDDEN: Array<[BloomLevel, string[]]> = [
    ['CREATE',   ['3-5', '5-7', '8-10', '11-13']],
    ['EVALUATE', ['3-5', '5-7', '8-10']],
    ['ANALYZE',  ['3-5', '5-7']],
    ['APPLY',    ['3-5']],
  ];

  FORBIDDEN.forEach(([level, bands]) => {
    bands.forEach(band => {
      it(`No ${level} questions for age ${band}`, () => {
        const violators = allQuestions.filter(q => q.ageBand === band && q.bloomLevel === level);
        expect(violators, `Found ${violators.length} ${level}@${band}`).toHaveLength(0);
      });
    });
  });

  it('Bloom distribution is non-degenerate per age band', () => {
    const allowed = BLOOM_GATING_BY_AGE['11-13'];
    const usedAt1113 = new Set(allQuestions.filter(q => q.ageBand === '11-13').map(q => q.bloomLevel));
    // Expect at least 3 of the 5 allowed levels to appear
    expect(usedAt1113.size).toBeGreaterThanOrEqual(Math.min(3, allowed.length));
  });
});
```

**Why this rule guards children:** Without it, a 4-year-old can be served a
`CREATE`-level open-ended synthesis prompt — beyond their cognitive stage —
and the engine would never know it was over their head. Bloom gating is the
*depth* counterpart to age gating's *breadth*.

