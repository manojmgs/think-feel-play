# 🕐 Hora Española — Clock Master: SDLC Phase Documents

**Product:** Hora Española — Clock Master  
**PRD Reference:** `doc/clock.md` (v4 Consolidated)  
**Audience:** Ages 8–15 (Kids Mode 8–11, Challenge Mode 12–15, Auto)  
**Languages:** UI coaching Hindi + English; Learning/Test Spanish + English  
**Platform Integration:** pequeMente monorepo (`apps/web/`)  
**Date:** April 8, 2026  
**Status:** Planning — Ready for Implementation

---

## 📋 TABLE OF CONTENTS

| Phase | Title | Scope |
|-------|-------|-------|
| **Phase 0** | Requirements Analysis & Gap Analysis | What exists vs what PRD needs |
| **Phase 1** | System Design & Architecture | Types, modules, data flow |
| **Phase 2** | Implementation MVP (Levels 1–3) | Analog clock, drag, basic phrasing, reflection |
| **Phase 3** | Implementation (Levels 4–6) | Any-minute, digital, Roman, test mode |
| **Phase 4** | Implementation (Levels 0, 7, 8) | Time concepts, seconds, mixed mastery, adaptive engine |
| **Phase 5** | Testing & QA | Unit, integration, edge cases, accessibility |
| **Phase 6** | Deployment & Release | Build, bundle, feature flag, docs |

---

# PHASE 0 — REQUIREMENTS ANALYSIS & GAP ANALYSIS

## 0.1 Objective

Map every PRD v4 requirement (FR-1 through FR-17, NFR-1 through NFR-6) against existing platform components. For each: decide **reuse**, **extend**, or **build new**.

## 0.2 Existing System Audit

### 0.2.1 Existing Clock Quest (`apps/web/src/components/game/clock-quest/`)

| Existing | PRD Requires | Gap | Decision |
|----------|-------------|-----|----------|
| `ClockQuestion` type with `options/answer/time:{hour,minute,second}` | `HoraQuestion` with `skillTag`, `errorSubType`, `interactionType`, `canonicalTime: TimeModel`, `toleranceRule`, `evaluationConfig`, `localizedPrompt` | Missing 8+ fields | **Build new** `HoraQuestion` type |
| `InteractiveClock.tsx` — SVG clock with drag, Roman mode, 24h toggle | Per-level snap granularity (hour-only/5-min/1-min), tolerance-aware evaluation, pointer-capture for touch, seconds drag handle | Missing snap/tolerance/pointer-capture | **Fork & extend** into `HoraAnalogClock` |
| `curriculum.ts` — tier-based (baby/little/clever/master), MCQ-only, English-only | Level-based (0–8), per-level generators, `questionFactory` normalization, Spanish phrasing, multiple interaction types | Completely different architecture | **Build new** level generators |
| `data.ts` — cities, badges, questions, seasonal challenges | Skill-tag mapped questions, error-subtype classification, adaptive scheduling | No skill tags, no error subtypes | **Build new** |
| `ClockQuestV2.tsx` — game shell | New game shell with reflection gate SM, mode switching, state machine | Lacks reflection gate, adaptive engine | **Build new** `HoraEspanola.tsx` |

**Coexistence Decision:** Keep existing `clock-quest/` as-is for ages 3–7 (baby/little tiers). Hora Española targets 8–15 with pedagogical rigor.

### 0.2.2 Reflection Gate Audit

| Existing ReflectionGate.tsx | PRD Requires | Gap | Decision |
|----------------------------|-------------|-----|----------|
| States: `notice → strategy → realworld → ready` | States: `idle → notice → explain → fix_attempt → transfer → complete` | Missing `explain`, `fix_attempt`, `transfer` states | **Build new** `HoraReflectionGateSM` |
| No retry counter | Max 3 retries → guided solution escape hatch | Missing retry limit logic | **Build new** in `engine/reflectionGate.ts` |
| Pillar-specific prompts (EQ, LOGIC, FIN, etc.) | Time-specific prompts: "Minutes right, fix the hour" | Different domain context | **Build new** time-domain prompts |
| TTS age-adaptive | TTS for Hindi/English coaching | Reusable | **Reuse** TTS infrastructure |

**Key Pedagogical Note (Primary Teacher + Child Psychologist):**
> The reflection gate in Hora Española is NOT a generic metacognitive pause. It is a **diagnostic remediation flow** specific to time-reading errors. When a child confuses the hour hand position (errorSubType: `hour_lagging`), the reflection gate must:
> 1. **Notice:** "Look at where the short hand is pointing 👀"
> 2. **Explain:** "When the long hand passes 6, the short hand moves past the number"
> 3. **Fix Attempt:** Same question with scaffold overlay showing hand positions
> 4. **Transfer:** New near-transfer question testing same concept
> This is fundamentally different from the platform's generic "What did you notice?" flow.

### 0.2.3 Skill Taxonomy Audit

| Aspect | Current State | Required | Decision |
|--------|--------------|----------|----------|
| `LIFE_TIME_MANAGEMENT` | Exists, minAge 7, LIFE pillar | Primary skill for time-telling | **Reuse** as primary |
| `LOGIC_PATTERNS` | Exists, LOGIC pillar | Counting by 5s, clock patterns | **Map** as secondary |
| `LOGIC_PROBLEM_SOLVING` | Exists, LOGIC pillar | Elapsed time problems | **Map** as secondary |
| Game in `GameSkillRegistry` | No `hora-espanola` entry | Must register | **Add** registration |
| Game in `GAME_DEFINITIONS` | No entry | Must register | **Add** entry |

### 0.2.4 Platform Integration Audit

| Service | Status | Action |
|---------|--------|--------|
| `UnifiedSessionService` | Existing, not used by clock-quest | **Wire** session saving |
| `GameSkillRegistry` | Existing, no hora entry | **Register** game |
| `PuzzleCompletionReflection` | Existing | **Reuse pattern** for skill awarding |
| `i18n` (`locales/en/`, `locales/es/`, `locales/hi/`) | Existing structure | **Add** hora-specific keys |
| `getAgeBandFromAge()` | Existing | **Reuse** for mode mapping |
| Rule Engine (`services/ruleEngine/`) | Existing | **Integrate** mastery/coverage |

### 0.2.5 i18n Gap Analysis

| Needed | Exists | Decision |
|--------|--------|----------|
| Spanish time phrase generator (both formats) | No | **Build new** `timePhrasing.es.ts` |
| Spanish time phrase parser/normalizer | No | **Build new** `timeParsing.es.ts` |
| English time phrase generator (past/to + numeric) | No | **Build new** `timePhrasing.en.ts` |
| Hindi coaching text (UI strings) | Locale structure exists | **Add** keys to `locales/hi/` |
| UI strings for game screens | No | **Add** to all locale files |

## 0.3 Deliverables

- [x] This gap analysis document (complete mapping of FR-1 through FR-17, NFR-1 through NFR-6)
- [ ] Decision log signed off by tech lead

## 0.4 Acceptance Criteria

- Every PRD FR has a concrete "reuse", "extend", or "build new" disposition
- Every PRD NFR has a validation plan
- No unresolved ambiguities remain

---

# PHASE 1 — SYSTEM DESIGN & ARCHITECTURE

## 1.1 Objective

Define all types, module boundaries, data flow, state management, and integration contracts before any implementation begins.

## 1.2 Core Types (`hora-espanola/types/core.ts`)

### 1.2.1 TimeModel — Single Source of Truth (FR-2)

```typescript
/**
 * CANONICAL TIME MODEL
 * All logic uses this. UI views (12h/24h), Spanish/English phrasing,
 * Roman face are DERIVED from TimeModel.
 * NEVER store or compare raw strings in engine logic.
 */
export type TimeModel = {
  hours: number;    // 0–23 (internal, always 24h)
  minutes: number;  // 0–59
  seconds: number;  // 0–59
};
```

### 1.2.2 Question Model (FR-3)

```typescript
export type InteractionType = 'MCQ' | 'DRAG_CLOCK' | 'MATCH' | 'TIMELINE' | 'INPUT';
export type DifficultyBand = 'easy' | 'medium' | 'hard';
export type Lang = 'es' | 'en' | 'hi';

export type SkillTag =
  | 'analog-read'
  | 'digital-read'
  | 'roman-read'
  | 'analog-digital-convert'
  | 'spanish-phrase-produce'
  | 'spanish-phrase-understand'
  | 'english-phrase'
  | 'elapsed-time'
  | 'time-concept'
  | 'seconds-read';

export type ErrorSubType =
  | 'minute_off_by_5'
  | 'minute_off_by_1'
  | 'hour_lagging'
  | 'hour_ahead'
  | 'roman_swap'        // IV↔VI or IX↔XI
  | 'direction_confusion' // "menos" misread
  | 'between_numbers_misread'
  | 'format_confusion'   // 12h vs 24h
  | 'leading_zero_omit'
  | 'am_pm_swap';

export interface HoraQuestion {
  id: string;
  level: number;                        // 0–8
  difficultyBand: DifficultyBand;
  skillTag: SkillTag;
  errorSubType?: ErrorSubType;          // filled on attempts, not on question
  interactionType: InteractionType;
  localizedPrompt: Partial<Record<Lang, string>>;
  canonicalTime?: TimeModel;            // when applicable
  options?: Array<{
    id: string;
    label: Partial<Record<Lang, string>>;
    isCorrect: boolean;
  }>;
  toleranceRule?: {
    minuteTolerance: number;            // ±N minutes accepted
    hourTolerance: number;
    mode: 'kids' | 'challenge' | 'always';
  };
  evaluationConfig: {
    checkHour: boolean;
    checkMinute: boolean;
    checkSecond: boolean;
    checkFormat: boolean;               // for phrase production
    acceptBothSpanishFormats: boolean;
  };
}
```

### 1.2.3 Attempt Model (FR-11)

```typescript
export interface Attempt {
  id: string;
  questionId: string;
  timestamp: number;
  promptShown: string;
  expectedAnswer: string;
  childAnswer: string;
  
  // Component correctness (FR-9)
  hourCorrect: boolean;
  minuteCorrect: boolean;
  secondCorrect: boolean;
  formatCorrect: boolean;
  
  // Mistake memory (FR-11)
  skillTag: SkillTag;
  errorSubType?: ErrorSubType;
  
  // Metrics
  responseTimeMs: number;
  confidenceFlag?: 'confident' | 'unsure' | 'skipped';
  reflectionTriggered: boolean;
  
  // Context
  level: number;
  mode: 'learn' | 'practice' | 'test';
  difficultyBand: DifficultyBand;
}
```

### 1.2.4 Reflection Gate State Machine (FR-12)

```typescript
export type ReflectionState =
  | 'idle'
  | 'notice'
  | 'explain'
  | 'fix_attempt'
  | 'transfer'
  | 'complete';

export interface ReflectionGateContext {
  state: ReflectionState;
  retryCount: number;          // max 3
  currentErrorSubType?: ErrorSubType;
  currentSkillTag?: SkillTag;
  guidedSolutionShown: boolean;
  transferQuestionId?: string;
}

// State transitions (deterministic)
// idle → notice      (on incorrect answer in learn/practice)
// notice → explain   (after child selects observation)
// explain → fix_attempt (after explanation shown)
// fix_attempt → transfer (if retry correct) OR fix_attempt → fix_attempt (retry wrong, count < 3)
// fix_attempt → complete (retry count >= 3 → guided solution → simplified transfer)
// transfer → complete (always)
```

### 1.2.5 Storage Schema (FR-16)

```typescript
export interface HoraStorageSchema {
  version: 2;
  profile: {
    nickname?: string;
    mode: 'kids' | 'challenge' | 'auto';
    uiLang: 'hi' | 'en';
    currentLevel: number;
  };
  mastery: Record<SkillTag, {
    accuracy: number;            // 0–1
    lastNAttempts: boolean[];    // last 10
    consecutiveCorrect: number;
    lastPracticed: number;       // timestamp
    mastered: boolean;           // ≥85% over 10 OR 4-in-a-row
  }>;
  attempts: Attempt[];
  settings: {
    highContrast: boolean;
    reducedMotion: boolean;
    audioEnabled: boolean;
  };
}
```

## 1.3 Module Boundary Diagram

```
hora-espanola/
│
├── types/
│   └── core.ts              ← All type definitions
│
├── engine/                   ← Pure logic, ZERO React imports
│   ├── questionFactory.ts    ← Validates shape, adds defaults/IDs
│   ├── questionEngine.ts     ← Orchestrates question flow
│   ├── evaluator.ts          ← Correctness + partial + subtype classification
│   ├── scheduler.ts          ← Adaptive priority scoring + spaced repetition
│   ├── reflectionGate.ts     ← State machine logic (pure function)
│   ├── difficulty.ts         ← Kids/Challenge/Auto rules
│   ├── taxonomy.ts           ← Skill tag definitions + level→skill mapping
│   └── generators/
│       ├── level0.ts         ← Time concepts
│       ├── level1.ts         ← Analog parts, hands
│       ├── level2.ts         ← O'clock/half/quarter + intro phrasing
│       ├── level3.ts         ← Five-minute mapping
│       ├── level4.ts         ← Any minute
│       ├── level5.ts         ← Digital time + conversions
│       ├── level6.ts         ← Roman numerals
│       ├── level7.ts         ← Seconds + elapsed time
│       └── level8.ts         ← Mixed mastery + Spanish word problems
│
├── clock/                    ← SVG rendering + drag interaction
│   ├── HoraAnalogClock.tsx   ← Main clock component (forked from InteractiveClock)
│   ├── timeMath.ts           ← Angle↔TimeModel conversions, rounding, snap
│   ├── roman.ts              ← Roman numeral face mapping + puzzle
│   └── overlays.ts           ← Scaffolding visuals (hand highlight, minute ring)
│
├── state/                    ← State management
│   ├── store.ts              ← Single source of truth (React context or Zustand)
│   ├── storage.ts            ← localStorage persistence with versioned schema
│   ├── mastery.ts            ← Mastery calculation (≥85% over 10 OR 4-in-a-row)
│   ├── selectors.ts          ← Derived queries (weak skills, recent mistakes)
│   └── migration.ts          ← Schema v1→v2 migration handler
│
├── i18n/                     ← Language & time phrasing
│   ├── timePhrasing.es.ts    ← Spanish phrase generator (both formats)
│   ├── timePhrasing.en.ts    ← English phrase generator (past/to + numeric)
│   ├── timeParsing.es.ts     ← Spanish parser/normalizer
│   └── uiStrings.ts          ← Keys for locale integration
│
└── ui/                       ← React components (screens + widgets)
    ├── HoraEspanola.tsx      ← Main game shell
    ├── screens/
    │   ├── HomeScreen.tsx     ← Kids/Challenge navigation
    │   ├── LearnScreen.tsx    ← Guided learning
    │   ├── PracticeScreen.tsx ← Practice with reflection gate
    │   ├── TestScreen.tsx     ← Spanish exam mode
    │   ├── ProgressScreen.tsx ← "My Stars" (kids) / Analytics (adult)
    │   └── SettingsScreen.tsx ← Language, difficulty, contrast, audio
    ├── components/
    │   ├── ClockCard.tsx      ← Clock + prompt + answer zone
    │   ├── FeedbackToast.tsx  ← Partial success messages
    │   ├── HelpPopover.tsx    ← Hindi/English coaching (disabled in test)
    │   ├── HoraReflectionPanel.tsx ← State machine UI
    │   ├── ConfidenceCheck.tsx     ← "Want to check once more?"
    │   └── AdultLockOverlay.tsx    ← Multi-step gesture lock
    └── shared/
        ├── PrimaryButton.tsx
        ├── Card.tsx
        ├── BadgeShelf.tsx
        └── ProgressBar.tsx
```

## 1.4 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        QUESTION FLOW                                 │
│                                                                      │
│  scheduler.ts ──→ questionEngine.ts ──→ level{N}.ts ──→             │
│                                           questionFactory.ts         │
│                                                ↓                     │
│                                          HoraQuestion                │
│                                                ↓                     │
│                          ┌─────────────────────┼─────────────┐       │
│                          │         UI LAYER     │             │       │
│                          │  ClockCard + HoraAnalogClock       │       │
│                          │  + FeedbackToast + HelpPopover     │       │
│                          └─────────────────────┼─────────────┘       │
│                                                ↓                     │
│                                        Child Answer                  │
│                                                ↓                     │
│                                         evaluator.ts                 │
│                                    (partial success + subtype)       │
│                                                ↓                     │
│                                ┌───────────────┼───────────────┐     │
│                                │               │               │     │
│                           CORRECT          PARTIAL         WRONG     │
│                                │               │               │     │
│                                ↓               ↓               ↓     │
│                         FeedbackToast   FeedbackToast    Reflection  │
│                        "Great! ✅"     "Minutes right,    Gate SM    │
│                                         fix the hour"   (if learn/  │
│                                                          practice)   │
│                                                               │     │
│                         ┌─────────────────────────────────────┘     │
│                         ↓                                            │
│                    reflectionGate.ts                                  │
│                 idle → notice → explain →                            │
│                 fix_attempt → transfer → complete                    │
│                 (retry max 3 → guided solution)                     │
│                                                                      │
│                         All paths ↓                                  │
│                                                                      │
│                    Attempt logged to store.ts                        │
│                    (skillTag + errorSubType + partial flags)         │
│                                ↓                                     │
│                         mastery.ts updates                           │
│                                ↓                                     │
│                    scheduler.ts computes next priority               │
│                                ↓                                     │
│                         NEXT QUESTION (loop)                         │
│                                                                      │
│  On session end: UnifiedSessionService.saveSession()                │
└─────────────────────────────────────────────────────────────────────┘
```

## 1.5 Integration Contracts

### 1.5.1 GameSkillRegistry Registration

```typescript
// In apps/web/src/services/skills/GameSkillRegistry.ts
GameSkillRegistry.register({
  gameId: 'hora-espanola',
  gameName: 'Hora Española — Clock Master',
  gameCategory: 'logic',  // maps to platform category
  primarySkills: ['LIFE_TIME_MANAGEMENT'],
  secondarySkills: ['LOGIC_PROBLEM_SOLVING', 'LOGIC_PATTERNS'],
  minAge: 8,
  maxAge: 15,
});
```

### 1.5.2 UnifiedSessionService Contract

```typescript
// On session complete
UnifiedSessionService.saveSession({
  profileId: getCurrentProfileId(),
  gameId: 'hora-espanola',
  gameName: 'Clock Master',
  gameCategory: 'logic',
  score: computeSessionScore(),
  duration: sessionDurationMs,
  questionsAnswered: totalQuestions,
  questionsCorrect: correctCount,
  subSkillIdsPracticed: ['LIFE_TIME_MANAGEMENT'],
  metadata: {
    level: currentLevel,
    mode: currentMode,
    weakestSkillTag: selectors.getWeakestSkillTag(),
    mostFrequentError: selectors.getMostFrequentErrorSubType(),
  },
});
```

### 1.5.3 Age Band Mapping

```typescript
// Kids Mode → Ages 8–11 → AGE_COGNITIVE_PROFILES band "8-10" / "11-13"
// Challenge Mode → Ages 12–15 → AGE_COGNITIVE_PROFILES band "11-13" / "14-17"
// Auto → System detects from profile age

function getHoraMode(age: number): 'kids' | 'challenge' {
  return age <= 11 ? 'kids' : 'challenge';
}
```

## 1.6 Deliverables

- [ ] `hora-espanola/types/core.ts` — all type definitions
- [ ] Architecture diagram (module boundaries)
- [ ] Data flow diagram
- [ ] Integration contracts document
- [ ] Storage schema v1 definition
- [ ] Reviewed by tech lead + pedagogical advisor

## 1.7 Acceptance Criteria

- All PRD FR/NFR covered by architecture
- No circular dependencies between modules
- `engine/` has **zero** React imports (framework-agnostic)
- Types compile with `strict: true` TypeScript
- Storage schema is versioned and migration-ready

---

# PHASE 2 — IMPLEMENTATION MVP (Levels 1–3)

## 2.1 Objective

Deliver a playable MVP: analog clock with drag, o'clock/half/quarter/five-minute mapping, basic Spanish + English phrasing, reflection gate state machine, and localStorage persistence.

## 2.2 Scope

| PRD Level | Content | Interaction Types |
|-----------|---------|-------------------|
| **Level 1** | Analog parts — what each hand means | DRAG_CLOCK (hour only), MCQ |
| **Level 2** | O'clock, half, quarter + intro Spanish/English phrasing | DRAG_CLOCK, MCQ, MATCH |
| **Level 3** | Five-minute mapping, counting by 5 | DRAG_CLOCK (5-min snap), MCQ |

## 2.3 Tasks

### T2.1 — Scaffold folder structure
Create `apps/web/src/components/game/hora-espanola/` with all subfolders per Phase 1 architecture.

### T2.2 — Implement `types/core.ts`
All types from Phase 1 §1.2.

### T2.3 — Implement `clock/timeMath.ts`
- `angleToTime(angle: number, snapMinutes: number): TimeModel`
- `timeToAngle(time: TimeModel, hand: 'hour'|'minute'|'second'): number`
- `roundToSnap(minutes: number, snap: number): number`
- `isWithinTolerance(expected: TimeModel, actual: TimeModel, toleranceMinutes: number): boolean`
- Handle edge cases: 12:00 vs 0:00, 11:59→12:00 boundary

### T2.4 — Implement `clock/HoraAnalogClock.tsx`
Fork from `InteractiveClock.tsx`, add:
- **Props:** `snapMinutes: 60|5|1`, `showHourHand`, `showMinuteHand`, `showSecondHand`, `showMinuteRing`, `tolerance`, `mode: 'display'|'drag'|'readonly'`
- **Pointer capture:** `elem.setPointerCapture(e.pointerId)` to prevent scroll/zoom
- **Clamp on exit:** If pointer leaves clock bounds, clamp to nearest valid position
- **Touch targets:** Drag handles ≥ 44px

### T2.5 — Implement `engine/questionFactory.ts`
- Validate question shape against `HoraQuestion` interface
- Add auto-generated IDs (prefix `hora-L{level}-{uuid}`)
- Attach derived display fields (formatted time strings)
- Reject malformed questions with clear error

### T2.6 — Implement `engine/generators/level1.ts`
**Learning Goals:** Identify hour hand, read hour position
**Questions:**
- "Which hand is the hour hand?" (MCQ)
- "Drag the hour hand to 3 o'clock" (DRAG_CLOCK, hour-only)
- "The short hand points to 8. What time is it?" (MCQ)

**Pedagogical Note (Primary Teacher):**
> Level 1 is for Ages 8+ who may have gaps in analog clock basics.
> Use concrete language: "The SHORT, thick hand is the hour boss."
> Never assume prior knowledge. Some 8-year-olds have only used digital clocks.

### T2.7 — Implement `engine/generators/level2.ts`
**Learning Goals:** O'clock, half past, quarter past/to; intro Spanish + English phrasing
**Questions:**
- "Set the clock to half past 3" (DRAG_CLOCK)
- "Match: 3:15 → ?" Options: ["Son las tres y cuarto", "Son las tres y media", "Son las cuatro menos cuarto"] (MATCH)
- Dual display in practice: `3:15 → Son las tres y cuarto / Las tres y quince`

**Pedagogical Note (Child Psychologist):**
> Introducing Spanish alongside visual clock creates a multi-modal learning experience.
> The child connects visual position → numeric value → language phrase simultaneously.
> This leverages "elaborative encoding" (Craik & Lockhart) for deeper retention.

### T2.8 — Implement `engine/generators/level3.ts`
**Learning Goals:** Five-minute intervals, counting by 5 around clock
**Questions:**
- "The minute hand is on 4. How many minutes?" (MCQ)
- "Set the clock to 7:35" (DRAG_CLOCK, 5-min snap)
- "Count by 5s: What comes after 25?" (MCQ — reinforces pattern)

**Tolerance Rule:**
```typescript
// Level 3, Kids/Auto mode: ±2 minutes tolerance
// Level 3, Challenge mode: exact
toleranceRule: {
  minuteTolerance: mode === 'challenge' ? 0 : 2,
  hourTolerance: 0,
  mode: currentMode,
}
```

### T2.9 — Implement `engine/evaluator.ts` (MVP)
```typescript
interface EvaluationResult {
  correct: boolean;
  hourCorrect: boolean;
  minuteCorrect: boolean;
  secondCorrect: boolean;  // always true if not checked
  formatCorrect: boolean;   // always true if not checked
  errorSubType?: ErrorSubType;
  partialSuccessMessage?: string;  // "Minutes right, fix the hour"
}
```

**Error Subtype Classification Logic:**
```
IF hourCorrect AND NOT minuteCorrect:
  IF |expectedMin - actualMin| is multiple of 5 → 'minute_off_by_5'
  ELSE → 'minute_off_by_1'

IF minuteCorrect AND NOT hourCorrect:
  IF actual hour = expected hour - 1 → 'hour_lagging'
  IF actual hour = expected hour + 1 → 'hour_ahead'
  IF near :45-:59 and hour off by 1 → 'between_numbers_misread'
```

### T2.10 — Implement `engine/reflectionGate.ts` (State Machine)

```typescript
function transition(
  ctx: ReflectionGateContext,
  event: ReflectionEvent
): ReflectionGateContext {
  switch (ctx.state) {
    case 'idle':
      if (event.type === 'INCORRECT_ANSWER') {
        return { ...ctx, state: 'notice', currentErrorSubType: event.errorSubType };
      }
      return ctx;
    
    case 'notice':
      if (event.type === 'OBSERVATION_SELECTED') {
        return { ...ctx, state: 'explain' };
      }
      return ctx;
    
    case 'explain':
      if (event.type === 'EXPLANATION_ACKNOWLEDGED') {
        return { ...ctx, state: 'fix_attempt' };
      }
      return ctx;
    
    case 'fix_attempt':
      if (event.type === 'RETRY_CORRECT') {
        return { ...ctx, state: 'transfer' };
      }
      if (event.type === 'RETRY_INCORRECT') {
        const newRetry = ctx.retryCount + 1;
        if (newRetry >= 3) {
          // Guided solution escape hatch
          return { ...ctx, state: 'transfer', retryCount: newRetry, guidedSolutionShown: true };
        }
        return { ...ctx, retryCount: newRetry }; // stay in fix_attempt
      }
      return ctx;
    
    case 'transfer':
      if (event.type === 'TRANSFER_COMPLETE') {
        return { ...ctx, state: 'complete' };
      }
      return ctx;
    
    case 'complete':
      return { ...ctx, state: 'idle', retryCount: 0, guidedSolutionShown: false };
    
    default:
      return ctx;
  }
}
```

**Reflection Prompts by Error SubType (Primary Teacher Voice):**

| ErrorSubType | Notice Prompt | Explain Prompt |
|-------------|---------------|----------------|
| `hour_lagging` | "👀 Look closely at the short hand. Is it past the number or before it?" | "When minutes pass 30, the hour hand moves past the number halfway" |
| `hour_ahead` | "👀 The short hand is between two numbers. Which is it closer to?" | "The hour hand hasn't reached the next number yet — it's still on the way!" |
| `minute_off_by_5` | "🔢 Let's count the minutes together. Each number = 5 minutes!" | "Count: 5, 10, 15, 20, 25, 30... Each mark is 5 minutes apart" |
| `between_numbers_misread` | "🤔 The short hand is between two numbers. Which time just passed?" | "When the hour hand is between 2 and 3, it's still 2-something, not 3!" |
| `direction_confusion` | "⏰ 'Menos' means 'minus' — we count backwards from the next hour" | "'Las cuatro menos diez' = 10 minutes BEFORE 4 = 3:50" |

**Pedagogical Note (Child Psychologist):**
> The notice stage must NEVER say "you got it wrong." Use:
> - "Let's look more closely" (curiosity, not correction)
> - "I see something interesting" (discovery framing)
> - "Your answer was close! Let's check one part" (partial success first)
> This aligns with Growth Mindset (Dweck) and Emotionally Safe Feedback (PRD §3.2).

### T2.11 — Implement `i18n/timePhrasing.es.ts`
```typescript
/**
 * Generate Spanish time phrases (BOTH formats must be produced)
 * Format A (Conversational): "Son las tres y cuarto"
 * Format B (Numeric): "Las tres y quince"
 * 
 * Special cases:
 * - 1:00 → "Es la una" (singular)
 * - 12:00 → "Son las doce" (no "y" part)
 * - :30 → "y media" (conversational) / "y treinta" (numeric)
 * - :15 → "y cuarto" / "y quince"
 * - :45 → "menos cuarto" (conversational) / "y cuarenta y cinco" (numeric)
 * - :40-:59 → "menos {60-min}" (conversational) / "y {min}" (numeric)
 */
export function generateSpanishPhrases(time: TimeModel): {
  conversational: string;
  numeric: string;
} { ... }
```

### T2.12 — Implement `i18n/timeParsing.es.ts`
```typescript
/**
 * Normalize any accepted Spanish time phrase → TimeModel
 * Must accept BOTH conversational and numeric formats
 * 
 * "Son las tres y cuarto" → { hours: 3, minutes: 15, seconds: 0 }
 * "Las tres y quince"     → { hours: 3, minutes: 15, seconds: 0 }
 * Both are CORRECT for the same time.
 */
export function parseSpanishTimePhrase(phrase: string): TimeModel | null { ... }
```

### T2.13 — Implement `state/store.ts` + `storage.ts`
- LocalStorage key: `hora_espanola_v1`
- Schema version: 1
- Debounced writes (NFR-1: throttled storage writes)
- Corruption handling: detect invalid JSON → reset with friendly notice

### T2.14 — Implement UI screens (MVP)
- `HomeScreen.tsx` — Kids: "Start Learning" / "Practice" / "My Stars"; Challenge: full nav
- `LearnScreen.tsx` — Guided step-by-step with `HoraReflectionPanel`
- `PracticeScreen.tsx` — Free practice with reflection gate SM
- Test mode: **stub** (disabled button, "Coming in update!")

### T2.15 — Platform integration
- Register in `GameSkillRegistry`
- Add route in `MiniGameRoutes.tsx`
- Wire `UnifiedSessionService.saveSession()` on session end
- Add i18n keys to `locales/en/game.ts`, `locales/es/game.ts`, `locales/hi/game.ts`

## 2.4 Deliverables

| # | Deliverable | Owner |
|---|-------------|-------|
| 1 | `types/core.ts` | Backend/Types |
| 2 | `clock/timeMath.ts` + unit tests | Engine |
| 3 | `clock/HoraAnalogClock.tsx` | Frontend |
| 4 | `engine/questionFactory.ts` | Engine |
| 5 | `engine/generators/level1-3.ts` | Content + Engine |
| 6 | `engine/evaluator.ts` (MVP) | Engine |
| 7 | `engine/reflectionGate.ts` | Engine |
| 8 | `i18n/timePhrasing.es.ts` + `timeParsing.es.ts` | i18n |
| 9 | `state/store.ts` + `storage.ts` | State |
| 10 | UI screens (Home, Learn, Practice) | Frontend |
| 11 | Platform integration (registry, route, session) | Integration |

## 2.5 Dependencies

- Phase 1 architecture approved
- Existing `InteractiveClock.tsx` available as fork source
- i18n locale structure ready

## 2.6 Acceptance Criteria

| # | Criterion | How to Verify |
|---|-----------|---------------|
| AC-1 | Canonical `TimeModel` is sole source of truth | Code review: no raw string times in engine/ |
| AC-2 | Drag snaps to correct granularity per level | Manual test: L1=hour-only, L2=hour+minute, L3=5-min |
| AC-3 | Level 3 tolerance ±2 min accepted in Kids mode | Unit test: 3:13 accepted for expected 3:15 in kids |
| AC-4 | Level 3 tolerance exact in Challenge mode | Unit test: 3:13 rejected for expected 3:15 in challenge |
| AC-5 | Reflection gate fires on incorrect in Learn/Practice | Manual test: wrong answer → notice stage appears |
| AC-6 | Reflection gate does NOT fire in Test mode | Manual test: wrong in test → no reflection interruption |
| AC-7 | Retry limit 3 → guided solution shown | Manual test: fail fix_attempt 3 times → solution |
| AC-8 | Spanish evaluator accepts both formats | Unit test: "Son las tres y cuarto" AND "Las tres y quince" both correct for 3:15 |
| AC-9 | Partial success: "Minutes right, fix the hour" | Unit test: correct min, wrong hour → partial message |
| AC-10 | All attempts logged with skillTag + errorSubType | Integration test: check stored attempts |
| AC-11 | Session saved to UnifiedSessionService | Integration test: session appears in parent dashboard |
| AC-12 | 12:00 vs 0:00 handled correctly internally | Unit test: `{ hours: 0, minutes: 0 }` ≠ `{ hours: 12, minutes: 0 }` |
| AC-13 | Touch targets ≥ 44px | Accessibility audit |
| AC-14 | Offline-capable (no network calls) | Manual test: disable network, app functions |

---

# PHASE 3 — IMPLEMENTATION (Levels 4–6)

## 3.1 Objective

Deliver any-minute precision, digital time with 12h/24h, Roman numeral clocks, full test mode, confidence check, and selectors layer.

## 3.2 Scope

| PRD Level | Content | New Interaction Types |
|-----------|---------|----------------------|
| **Level 4** | Any minute; hour hand between numbers | DRAG_CLOCK (1-min snap), INPUT |
| **Level 5** | Digital time; analog↔digital; 24h optional | MATCH, INPUT |
| **Level 6** | Roman numerals I–XII; IV/VI, IX/XI drills | MCQ, DRAG_CLOCK (roman face), puzzle |

## 3.3 Tasks

### T3.1 — Implement `engine/generators/level4.ts`
- Any-minute questions (e.g., "Set the clock to 2:47")
- Hour-hand-between-numbers concept questions
- **Tolerance:** Exact for all modes
- **Key error subtype focus:** `between_numbers_misread`, `minute_off_by_1`

### T3.2 — Implement `engine/generators/level5.ts`
- Digital time reading: "What time does this show?" with HH:MM display
- Leading zeros emphasis: 09:05 not 9:5
- Analog↔digital conversion: "Match this analog clock to its digital time"
- 24h support for Challenge mode: "14:30 is what in 12h?"
- **Key error subtype focus:** `format_confusion`, `am_pm_swap`, `leading_zero_omit`

### T3.3 — Implement `engine/generators/level6.ts`
- Roman numeral identification: "What does IX mean?"
- Read time from Roman clock face
- Place-numerals puzzle: drag I–XII to correct positions
- **Special drills:** IV↔VI confusion, IX↔XI confusion
- **Key error subtype focus:** `roman_swap`

### T3.4 — Implement `clock/roman.ts`
- Roman face overlay for `HoraAnalogClock`
- Numeral placement puzzle interaction mode
- Visual distinction for commonly confused pairs (subtle color hint in learn mode)

### T3.5 — Implement Test Mode (FR-8, full)
- Spanish-only prompts (no English shown)
- No hint popovers, no reflection gate interruption
- Store full diagnostics (every attempt with subtype)
- Show diagnosis summary screen after test:
  - Strengths: "You're great at reading quarter times! ✅"
  - Areas to work on: "Hour hand between numbers needs practice"
  - Specific error patterns: "You confused IX and XI twice"

### T3.6 — Implement `state/selectors.ts`
```typescript
// Derived queries (pure functions over store state)
export const selectors = {
  getWeakestSkillTags: (state, topN: number) => SkillTag[],
  getMostFrequentErrorSubTypes: (state, topN: number) => ErrorSubType[],
  getMasteryByLevel: (state) => Record<number, number>,
  getAccuracyTrend: (state, windowSize: number) => number[],
  getResponseTimeTrend: (state, windowSize: number) => number[],
  isSkillMastered: (state, skillTag: SkillTag) => boolean,
  getRecentMistakesBySubType: (state, subType: ErrorSubType) => Attempt[],
  shouldUnlockNextLevel: (state, currentLevel: number) => boolean,
};
```

### T3.7 — Implement `engine/questionEngine.ts`
- Orchestrates question flow across levels
- Uses selectors for targeted question selection
- Ensures question variety (don't repeat same question back-to-back)
- Applies difficulty modifiers per mode

### T3.8 — Implement Confidence Check (FR-10)
```typescript
// Trigger conditions (Practice mode ONLY):
// 1. Response time < 2 seconds (very fast = likely guessing)
// 2. Last 3 accuracy < 50%
// 3. Answer variance high (switching between extremes)

function shouldShowConfidenceCheck(recentAttempts: Attempt[]): boolean {
  const last3 = recentAttempts.slice(-3);
  const fastResponse = last3.some(a => a.responseTimeMs < 2000);
  const lowAccuracy = last3.filter(a => a.hourCorrect && a.minuteCorrect).length < 2;
  return fastResponse && lowAccuracy;
}
```

UI: "🤔 Want to check once more before confirming?" → Yes/No

### T3.9 — Implement storage migration v1→v2
```typescript
function migrateStorage(data: unknown): HoraStorageSchema {
  if (!data || typeof data !== 'object') {
    return createFreshSchema();  // corruption → reset
  }
  const version = (data as any).version ?? 1;
  if (version === 1) {
    return migrateV1ToV2(data);  // add new fields with defaults
  }
  if (version === 2) {
    return data as HoraStorageSchema;
  }
  return createFreshSchema();  // unknown version → reset with notice
}
```

## 3.4 Deliverables

| # | Deliverable |
|---|-------------|
| 1 | `engine/generators/level4-6.ts` |
| 2 | `clock/roman.ts` + Roman face in HoraAnalogClock |
| 3 | Test mode UI + diagnostics summary |
| 4 | `state/selectors.ts` |
| 5 | `engine/questionEngine.ts` |
| 6 | Confidence Check component |
| 7 | Storage migration handler |

## 3.5 Acceptance Criteria

| # | Criterion |
|---|-----------|
| AC-1 | Level 4+ minute snap = 1-minute; tolerance = exact |
| AC-2 | Digital time displays leading zeros (09:05 not 9:5) |
| AC-3 | Roman numeral exercises detect and tag IX↔XI, IV↔VI swaps as `roman_swap` |
| AC-4 | Test mode: no reflection gate, Spanish-only, diagnostics stored |
| AC-5 | Test mode: diagnosis summary shows strengths + weaknesses + error patterns |
| AC-6 | Selectors correctly identify top-3 weakest skill tags |
| AC-7 | Selectors correctly identify most frequent error subtypes |
| AC-8 | Confidence check only triggers in Practice mode |
| AC-9 | Storage migration v1→v2 preserves existing attempts and mastery |
| AC-10 | Storage corruption → graceful reset with friendly message |

---

# PHASE 4 — IMPLEMENTATION (Levels 0, 7, 8 + Adaptive Engine)

## 4.1 Objective

Complete the full 0–8 curriculum, implement adaptive priority scheduling, fatigue detection, and adult analytics view.

## 4.2 Scope

| PRD Level | Content | Notes |
|-----------|---------|-------|
| **Level 0** | Time concepts (before/after, day parts, duration, estimation) | Foundational, uses TIMELINE interaction |
| **Level 7** | Seconds + stopwatch; basic elapsed time | Adds second hand + drag |
| **Level 8** | Mixed mastery; exam-style Spanish word problems | Cross-level, adaptive selection |

## 4.3 Tasks

### T4.1 — Implement `engine/generators/level0.ts`
- Before/after sequences: "Which comes first: lunch or dinner?" (TIMELINE)
- Day parts: "Is 3 PM morning, afternoon, or evening?" (MCQ)
- Duration estimation: "Does brushing teeth take 2 minutes or 2 hours?" (MCQ)
- Sequence ordering: "Put these activities in order" (TIMELINE drag)

**Pedagogical Note (Primary Teacher):**
> Level 0 is NOT for remediation — it builds TIME SENSE.
> Many children who can read a clock cannot estimate duration.
> "How long is 5 minutes?" → Use real references: "About as long as brushing your teeth"
> Per AGE_COGNITIVE_PROFILES: Ages 8-10 can handle TIMELINE with 5-7 steps max.

### T4.2 — Implement `engine/generators/level7.ts`
- Second hand identification and reading
- Stopwatch exercises: "How many seconds from start to stop?"
- Elapsed time: "From 2:15 to 4:45, how long?" (INPUT)
- Enable `showSecondHand: true` and seconds drag in `HoraAnalogClock`

### T4.3 — Implement `engine/generators/level8.ts`
- Mixed mastery review across all levels
- Exam-style Spanish word problems:
  - "A las tres y cuarto, María sale de casa. Llega al colegio a las cuatro menos diez. ¿Cuánto tiempo tarda?" (INPUT)
- Cross-level questions selected by adaptive scheduler

### T4.4 — Implement `engine/scheduler.ts` (Adaptive Priority Scoring)

```typescript
/**
 * ADAPTIVE PRIORITY SCORING (FR-13)
 * 
 * priority = (1 - accuracy) * A
 *          + recencyMistakes * B
 *          + timeDecay * C
 *          + subtypeWeight * D
 *          + fatigueAdjust
 *
 * A = 0.35 (accuracy weight — lower accuracy = higher priority)
 * B = 0.25 (recent mistakes weight — more recent = higher priority)
 * C = 0.15 (time decay — longer since practice = higher priority)
 * D = 0.15 (subtype weight — persistent subtypes get priority)
 * fatigueAdjust = -0.10 when fatigue detected (reduce difficulty)
 */

interface PriorityScore {
  skillTag: SkillTag;
  score: number;        // 0–1, higher = more urgent
  reason: string;       // "Low accuracy (45%)" or "Persistent error: hour_lagging"
}

function computePriority(
  skillTag: SkillTag,
  mastery: MasteryData,
  recentAttempts: Attempt[],
  fatigueDetected: boolean
): PriorityScore { ... }

// Spaced repetition for mastered skills:
// If mastered && daysSinceLastPractice > spacingInterval → add to review queue
// Spacing intervals: 1d, 3d, 7d, 14d, 30d
```

### T4.5 — Implement Fatigue Detection (FR-14)

```typescript
/**
 * FATIGUE DETECTION (Child Psychologist-Designed)
 * 
 * Detect when child is getting tired or frustrated.
 * NEVER punish. ALWAYS respond with care.
 * 
 * Signals:
 * 1. Response time increasing over last 5 items (>20% slower)
 * 2. Accuracy dropping over last 5 items (<50%)
 * 3. Same error subtype repeated 3+ times consecutively
 * 4. Very fast random-looking answers (< 1.5s, inconsistent)
 * 
 * Responses (in order of escalation):
 * 1. Switch to easier interaction type (DRAG → MCQ)
 * 2. Provide quick-win item (guaranteed success question)
 * 3. Temporarily lower difficulty band
 * 4. Suggest break: "You've been working hard! 🌟 
 *    Want to take a 2-minute break? Your brain loves rest!"
 */

interface FatigueAssessment {
  detected: boolean;
  level: 'mild' | 'moderate' | 'high';
  signals: string[];
  recommendedAction: FatigueAction;
}

type FatigueAction =
  | { type: 'SWITCH_INTERACTION'; to: InteractionType }
  | { type: 'QUICK_WIN' }
  | { type: 'LOWER_DIFFICULTY' }
  | { type: 'SUGGEST_BREAK'; message: string };
```

**Pedagogical Note (Child Psychologist):**
> Fatigue detection must be INVISIBLE to the child. They should never feel monitored.
> The break suggestion must be framed as a POSITIVE thing:
> ❌ "You seem tired. Take a break." (implies weakness)
> ✅ "You've been working so hard! Your brain is like a muscle — it gets stronger with rest! 🧠💪 Want a 2-minute brain break?"
> Per AGE_COGNITIVE_PROFILES:
> - Ages 8-10: 15-25 min attention span → suggest break at ~20 min
> - Ages 11-13: 20-30 min → suggest at ~25 min
> - Ages 14-17: 30-45 min → suggest at ~35 min

### T4.6 — Implement Adult View (FR-15)

**Progress Screen — Child View ("My Stars"):**
- Stars per level (bronze/silver/gold/perfect)
- Current level badge
- Streak counter
- Growth-mindset message: "You've improved 15% this week! 🌱"

**Progress Screen — Adult View (Analytics):**
- **Adult lock:** Hold bottom-right corner 2s + tap pattern
- **Weak skills:** Top 3 skill tags with lowest mastery
- **Frequent errors:** Top 3 error subtypes with examples
- **Recommendations:** "Practice Level 3 five-minute reading" / "Focus on hour-hand-between-numbers"
- **Session history:** Last 10 sessions with score, duration, mode
- **Mastery chart:** Skill tag mastery radar chart

### T4.7 — Expand language framework
- Add `Lang` type extensibility
- Ensure adding French (future) requires only:
  - `timePhrasing.fr.ts`
  - `timeParsing.fr.ts`
  - UI keys in `locales/fr/`
  - No engine changes needed

## 4.4 Deliverables

| # | Deliverable |
|---|-------------|
| 1 | `engine/generators/level0.ts`, `level7.ts`, `level8.ts` |
| 2 | `engine/scheduler.ts` — adaptive priority + spaced repetition |
| 3 | Fatigue detection module |
| 4 | Adult view with analytics + lock gesture |
| 5 | Progress screen (child + adult views) |
| 6 | Seconds hand + drag in HoraAnalogClock |

## 4.5 Acceptance Criteria

| # | Criterion |
|---|-----------|
| AC-1 | Level 0 uses TIMELINE + MCQ interactions only (per age-appropriate design) |
| AC-2 | Level 7 seconds drag works with smooth interaction |
| AC-3 | Level 8 mixed mastery selects questions adaptively based on weak areas |
| AC-4 | Scheduler prioritizes weak skill-tags with recent mistakes over mastered ones |
| AC-5 | Fatigue detected after 3+ consecutive declining-accuracy items |
| AC-6 | Break suggestion uses positive, growth-mindset language |
| AC-7 | Adult view locked behind multi-step gesture (2s hold + tap) |
| AC-8 | Adult view shows top weaknesses, subtype frequencies, recommendations |
| AC-9 | Spaced repetition: mastered skills reviewed at 1d/3d/7d/14d/30d intervals |
| AC-10 | Adding a new language requires zero engine/ changes |

---

# PHASE 5 — TESTING & QA

## 5.1 Objective

Validate all PRD requirements, edge cases, accessibility, performance, and cross-platform behavior.

## 5.2 Unit Test Coverage

### 5.2.1 Engine Tests (Target: ≥90% coverage)

| Module | Test Cases |
|--------|------------|
| `evaluator.ts` | All error subtypes classified correctly; partial success combinations; Spanish equivalence acceptance; edge cases (12:00, 0:00, 11:59→12:00) |
| `reflectionGate.ts` | All state transitions; retry limit at 3; guided solution escape; no trigger in test mode; reset after complete |
| `scheduler.ts` | Priority scoring math; spaced repetition intervals; fatigue adjustment; edge: all skills mastered |
| `questionFactory.ts` | Validation rejects malformed questions; auto-IDs generated; derived fields attached |
| `timeMath.ts` | Angle↔time conversions; snap functions; tolerance checks; 12:00 vs 0:00; negative angles |
| `timePhrasing.es.ts` | Both formats for all 12 hours × key minutes (00, 15, 30, 45, plus arbitrary); singular "Es la una" |
| `timeParsing.es.ts` | Accepts both formats; rejects garbage; handles capitalization; accent variations |
| `timePhrasing.en.ts` | Past/to format; numeric format; edge: 12:00, 12:30 |
| `mastery.ts` | ≥85% over 10 triggers mastery; 4-in-a-row triggers mastery; losing streak resets |
| `selectors.ts` | Weakest skills calculation; most frequent subtypes; accuracy trend |

### 5.2.2 Clock Tests

| Module | Test Cases |
|--------|------------|
| `HoraAnalogClock` | Snap granularity per level; pointer capture activation; clamp on exit; touch target sizes |
| `roman.ts` | All numerals I–XII rendered; IV/VI distinction; IX/XI distinction |

## 5.3 Edge Case Tests (PRD §12.1 — Mandatory)

| # | Edge Case | Expected Behavior | Test Type |
|---|-----------|-------------------|-----------|
| EC-1 | 12:00 vs 0:00 | Internal: `{hours:0}` ≠ `{hours:12}`. Display: both show 12 on analog face | Unit |
| EC-2 | 11:59 → 12:00 transition | Hour hand smoothly crosses 12; no display glitch | Unit + Visual |
| EC-3 | Roman IX vs XI | Distinct evaluation; `roman_swap` subtype if confused | Unit |
| EC-4 | Roman IV vs VI | Distinct evaluation; `roman_swap` subtype if confused | Unit |
| EC-5 | Drag outside clock bounds | Pointer clamped to nearest valid position; no crash | Manual |
| EC-6 | Level 3 tolerance ±2 min | 3:13 accepted for 3:15 in kids; rejected in challenge | Unit |
| EC-7 | Spanish equivalence | "Son las tres y cuarto" == "Las tres y quince" for 3:15 | Unit |
| EC-8 | Leading zeros | 09:05 displayed, not 9:5 | Unit |
| EC-9 | Corrupt localStorage | Graceful reset; friendly notice; no crash | Unit |
| EC-10 | Very fast answers (< 500ms) | Confidence check triggers (if in practice mode) | Unit |

## 5.4 Manual Acceptance Tests (PRD §12.2 — Mandatory)

| # | Scenario | Steps | Expected |
|---|----------|-------|----------|
| MA-1 | Reflection gate triggers after repeated subtype | 1. Enter Practice. 2. Answer incorrectly with same subtype 2-3 times. | Reflection gate appears with notice stage. |
| MA-2 | Retry limit activates guided solution | 1. Trigger reflection gate. 2. Fail fix_attempt 3 times. | Guided solution shown; simplified transfer question follows. |
| MA-3 | Adult lock prevents accidental entry | 1. Tap progress screen. 2. Try tapping adult section without gesture. | Adult view not accessible. |
| MA-4 | Adult lock works with correct gesture | 1. Hold bottom-right 2s. 2. Complete tap pattern. | Adult analytics view opens. |
| MA-5 | Switch UI language updates all labels | 1. Go to Settings. 2. Switch Hindi → English. | All labels change. Time phrasing language unchanged (still Spanish for learning). |
| MA-6 | Test mode: no hints, Spanish-only | 1. Enter Test mode. 2. Complete 5 questions. | No hint popovers. All prompts in Spanish. No reflection gate interruption. Diagnosis summary shown after. |
| MA-7 | Fatigue break suggestion | 1. Play for 20+ minutes. 2. Let accuracy decline. | Gentle break suggestion with growth-mindset language. |
| MA-8 | Offline capability | 1. Load app. 2. Disable network. 3. Play full session. | All features work. No errors. |

## 5.5 Accessibility Audit

| Criterion | Standard | Verification |
|-----------|----------|-------------|
| High contrast mode | WCAG 2.1 AA | Toggle in settings; verify contrast ratios |
| `prefers-reduced-motion` | WCAG 2.1 AA | OS setting disables animations |
| No color-only encoding | WCAG 2.1 AA | Use shapes/outlines/icons alongside color |
| Touch targets | ≥ 44px (≥ 48px for ages 5-7) | Measure all interactive elements |
| Keyboard navigation | Arrow keys for time adjustment | Test without mouse |
| Screen reader | All times announced | VoiceOver/TalkBack test |

## 5.6 Performance Testing

| Metric | Target | Measurement |
|--------|--------|-------------|
| Drag interaction FPS | ≥ 50fps on mid-range mobile | Chrome DevTools Performance panel |
| Initial load | < 3s on 3G connection | Lighthouse |
| Storage writes | Debounced, max 1 write per 2 seconds | Code review + profiling |
| Bundle size increase | < 150KB gzipped for Hora Española module | Build analysis |

## 5.7 Deliverables

- [ ] Unit test suite (≥90% engine/ coverage)
- [ ] Edge case test results (all 10 passing)
- [ ] Manual acceptance test checklist (all 8 passing)
- [ ] Accessibility audit report (WCAG 2.1 AA compliant)
- [ ] Performance profile report
- [ ] Bug list with severity (Critical/High/Medium/Low)

---

# PHASE 6 — DEPLOYMENT & RELEASE

## 6.1 Objective

Ship to production via Netlify with zero regressions on existing games.

## 6.2 Tasks

### T6.1 — Build Verification
- `npm run build` produces valid `dist/` with Vite base `./`
- No TypeScript errors with `strict: true`
- No lint warnings in new modules

### T6.2 — Bundle Size Audit
- Measure total bundle increase
- Ensure Hora Española adds < 150KB gzipped
- Tree-shaking verification: unused generators not in bundle

### T6.3 — Feature Flag (Gradual Rollout)
```typescript
// In apps/web/src/config/appConfig.ts
export const FEATURE_FLAGS = {
  // ...existing flags...
  HORA_ESPANOLA_ENABLED: true,  // Set false for staged rollout
};
```

### T6.4 — Regression Testing
- All existing games (ThinkFeel, Hanoi, LanguageBee, Sudoku, Santa, Yoga) unaffected
- Parent dashboard shows Hora sessions correctly
- Existing clock-quest (ages 3-7) still works

### T6.5 — Documentation Updates
- Update `DOCUMENTATION_INDEX.md`
- Create `HORA_ESPANOLA_ARCHITECTURE.md` (from Phase 1 design)
- Update `README.md` game list
- Update `QUESTION_BANK_GUIDE.md` with Hora question format

### T6.6 — Game Library Entry
- Add Hora Española card to game selection UI
- Age-gate: only visible for profiles age 8+
- Proper thumbnail, description, skill tags

### T6.7 — Deploy
- Netlify deploy preview → smoke test
- Production deploy
- Post-deploy verification: load app, play through Level 1, verify session saving

## 6.3 Deliverables

- [ ] Successful production build
- [ ] Bundle size report (< 150KB increase)
- [ ] Feature flag configured
- [ ] Regression test pass
- [ ] Documentation updated
- [ ] Game library entry added
- [ ] Production deployed and verified

## 6.4 Acceptance Criteria

| # | Criterion |
|---|-----------|
| AC-1 | Build succeeds with zero errors |
| AC-2 | Netlify deploy preview passes smoke test |
| AC-3 | Game accessible from game library for age 8+ profiles |
| AC-4 | Game NOT visible for age < 8 profiles |
| AC-5 | Existing games unaffected (regression-free) |
| AC-6 | All PRD Appendix B locked decisions verified in production |
| AC-7 | Parent dashboard shows Hora sessions |

---

# APPENDIX A — PEDAGOGY COMPLIANCE CHECKLIST

This checklist ensures every implementation decision aligns with `PEDAGOGY_REFERENCE.md`, `AGE_COGNITIVE_PROFILES.md`, and the PRD's pedagogical design.

## Constructivism (Piaget, Bruner)

| Requirement | Implementation |
|-------------|---------------|
| Child discovers through action | DRAG_CLOCK interaction — child moves hands to learn |
| Not passive reception | No "watch this video" — always interactive |
| Trial, feedback, reflection cycle | Question → Evaluate → Feedback → Reflection Gate |

## Socio-Cultural (Vygotsky)

| Requirement | Implementation |
|-------------|---------------|
| Questions in ZPD | Adaptive scheduler keeps accuracy 60-80% |
| Scaffolding | Reflection gate provides scaffolded retry |
| Cultural tools | Spanish + English + Hindi — culturally relevant |

## Growth Mindset (Dweck)

| Requirement | Implementation |
|-------------|---------------|
| Praise effort, not trait | "Great effort!" not "You're smart!" |
| Self-comparison only | Progress vs own past, no leaderboards |
| Mistakes are learning | "Every mistake teaches your brain something new" |

## Age-Specific Compliance (Ages 8-15)

| Age Band | Working Memory | Session Length | Max Choices | Interaction Types |
|----------|---------------|---------------|-------------|-------------------|
| **8-10** | 5 items | 20-25 min max | 5-6 options | MCQ, DRAG_CLOCK, MATCH, TIMELINE |
| **11-13** | 5-7 items | 25-30 min max | 6-7 options | + INPUT, complex MATCH |
| **14-17** | 7 items | 30-40 min max | 8-10 options | All types, exam-style |

## Feedback Rules (Hattie & Timperley)

| Principle | Implementation |
|-----------|---------------|
| Immediate | Feedback within 0.5s of answer |
| Specific | "Minutes correct, hour hand needs adjustment" (not "Wrong") |
| Process-focused | "You counted by 5s carefully!" (not "You're smart") |
| Actionable | "Try looking at where the short hand is between the numbers" |

## Reflection Gate Compliance

| PRD Rule | Implementation |
|----------|---------------|
| Non-judgmental | "Let's look more closely" (never "you got it wrong") |
| Forward-looking | "What could we try?" (not "what went wrong?") |
| Retry limit 3 | State machine enforces; then guided solution |
| Test mode exempt | No reflection interruption in test mode |
| Age-appropriate | Ages 8-10: emoji + short text; Ages 11+: text + reasoning |

---

# APPENDIX B — SKILL TAG & ERROR SUBTYPE REFERENCE

## Complete Skill Tag Map

| Skill Tag | Levels | Description | Platform Mapping |
|-----------|--------|-------------|-----------------|
| `analog-read` | 1-4 | Read time from analog clock face | LIFE_TIME_MANAGEMENT |
| `digital-read` | 5 | Read time from digital display | LIFE_TIME_MANAGEMENT |
| `roman-read` | 6 | Read time from Roman numeral clock | LIFE_TIME_MANAGEMENT |
| `analog-digital-convert` | 5 | Convert between analog and digital | LOGIC_PROBLEM_SOLVING |
| `spanish-phrase-produce` | 2-8 | Produce Spanish time expression | LIFE_TIME_MANAGEMENT |
| `spanish-phrase-understand` | 2-8 | Understand Spanish time expression | LIFE_TIME_MANAGEMENT |
| `english-phrase` | 2-8 | Understand/produce English time expression | LIFE_TIME_MANAGEMENT |
| `elapsed-time` | 7-8 | Calculate time duration | LOGIC_PROBLEM_SOLVING |
| `time-concept` | 0 | Before/after, day parts, estimation | LIFE_TIME_MANAGEMENT |
| `seconds-read` | 7 | Read and use seconds | LIFE_TIME_MANAGEMENT |

## Complete Error Subtype Classification

| Error SubType | Description | Typical Cause | Reflection Focus |
|--------------|-------------|---------------|-----------------|
| `minute_off_by_5` | Minute off by exactly 5 | Miscounted 5-min mark | Counting by 5s |
| `minute_off_by_1` | Minute off by 1-4 | Fine-grained misread | Individual minute marks |
| `hour_lagging` | Hour behind by 1 | Didn't advance past number | Hour hand between numbers |
| `hour_ahead` | Hour ahead by 1 | Advanced too far | Hour hand hasn't reached next |
| `roman_swap` | IV↔VI or IX↔XI | Subtractive notation confusion | Roman numeral rules |
| `direction_confusion` | "Menos" misinterpreted | Spanish "to" vs "past" | Spanish time direction |
| `between_numbers_misread` | Hour hand between numbers misidentified | Position interpretation | Hour hand position |
| `format_confusion` | 12h↔24h mix-up | AM/PM or 24h conversion | 12h vs 24h rules |
| `leading_zero_omit` | 9:05 written as 9:5 | Missing leading zero | Digital formatting |
| `am_pm_swap` | AM/PM reversed | Day period confusion | AM/PM concept |

---

# APPENDIX C — SPANISH TIME PHRASING REFERENCE

## Accepted Formats (Both Must Be Correct)

| Time | Conversational | Numeric |
|------|---------------|---------|
| 1:00 | Es la una | La una |
| 2:00 | Son las dos | Las dos |
| 3:15 | Son las tres y cuarto | Las tres y quince |
| 3:30 | Son las tres y media | Las tres y treinta |
| 3:45 | Son las cuatro menos cuarto | Las tres y cuarenta y cinco |
| 3:50 | Son las cuatro menos diez | Las tres y cincuenta |
| 12:00 | Son las doce | Las doce |
| 12:15 | Son las doce y cuarto | Las doce y quince |
| 12:30 | Son las doce y media | Las doce y treinta |

**Evaluator Rule:** When `evaluationConfig.acceptBothSpanishFormats === true`, BOTH formats are accepted as correct answers. The parser normalizes to `TimeModel` and compares.

---

# APPENDIX D — EXISTING PLATFORM INTEGRATION POINTS

| Integration Point | File | Action |
|------------------|------|--------|
| Game Registry | `apps/web/src/services/skills/GameSkillRegistry.ts` | Register `hora-espanola` |
| Game Definitions | `apps/web/src/config/skillsConfig.ts` | Add GAME_DEFINITIONS entry |
| Session Service | `apps/web/src/services/game/UnifiedSessionService.ts` | Wire `saveSession()` |
| Routes | `apps/web/src/components/game/routes/MiniGameRoutes.tsx` | Add route |
| i18n EN | `apps/web/src/locales/en/game.ts` | Add hora strings |
| i18n ES | `apps/web/src/locales/es/game.ts` | Add hora strings |
| i18n HI | `apps/web/src/locales/hi/game.ts` | Add hora strings |
| Age Bands | `apps/web/src/config/ageBands.ts` | Reuse `getAgeBandFromAge()` |
| Skill Taxonomy | `doc/skill-taxonomy.master.json` | Verify LIFE_TIME_MANAGEMENT minAge |

---

**Document Created:** April 8, 2026  
**PRD Version:** v4 Consolidated  
**Pedagogy Compliance:** PEDAGOGY_REFERENCE.md, AGE_COGNITIVE_PROFILES.md, REFLECTION_GATE_SPECIFICATION_V1.1.md  
**Author Role:** Acting as Primary Teacher + Child Psychologist per PRD §3

**🕐 "Time is the one thing every child will use every day of their life. Let's teach it with care, precision, and joy." 🇪🇸**

