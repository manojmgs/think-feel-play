# 🧠 Kid Thinking OS — Age Band System Audit

**Date:** 2026-04-14  
**Author:** System Architect (automated audit)  
**Version:** 1.0  
**Scope:** All modules except Lego — promotion, demotion, reflection, SR, session logic

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Validation — Findings](#2-system-validation)
3. [Module-by-Module Functional Specifications](#3-functional-specs)
4. [Module-by-Module Technical Specifications](#4-technical-specs)
5. [Test Audit & Gap Analysis](#5-test-audit)
6. [Proposed Test Suite](#6-proposed-tests)
7. [Remediation Matrix](#7-remediation-matrix)

---

## 1. Executive Summary

### System Architecture Overview

The Kid Thinking OS uses a **3-layer adaptive system** to manage child progression:

```
┌─────────────────────────────────────────────────────┐
│  Layer 1: AGE BAND ADVISOR (cross-band decisions)    │
│  packages/pedagogy/src/strategies/AgeBandAdvisor.ts  │
│  ─ Maps age → band (3-5, 5-7, 8-10, 11-13, 14-17) │
│  ─ Recommends: continue / level-up / change-band /  │
│    add-scaffolding                                    │
├─────────────────────────────────────────────────────┤
│  Layer 2: ADAPTIVE DIFFICULTY (within-band decisions)│
│  packages/pedagogy/src/strategies/Adaptive...ts      │
│  ─ Detects mastery vs. struggling                    │
│  ─ Adjusts: easy / medium / hard / expert            │
├─────────────────────────────────────────────────────┤
│  Layer 3: MODULE ENGINES (per-module logic)           │
│  ─ SREngine (LanguageBee spaced repetition)          │
│  ─ SessionEngine (central orchestrator)              │
│  ─ ModuleProgressionEngine (stage unlocking)         │
│  ─ useAgeBandTracker (React runtime hook)            │
└─────────────────────────────────────────────────────┘
```

### Verdict: 3 CRITICAL bugs, 4 DESIGN gaps, 2 COMPLIANCE violations

| # | Severity | Issue | Location |
|---|----------|-------|----------|
| B1 | 🔴 CRITICAL | Age-5 boundary inconsistency — 3 different functions disagree | AgeBandAdvisor, resolveAgeGroup, getAgeBandFromAge |
| B2 | 🔴 CRITICAL | No upward age-band promotion path — demoted children are stuck | AgeBandAdvisor.recommend() |
| B3 | 🔴 CRITICAL | Stale closure in useAgeBandTracker.recordAnswer | useAgeBandTracker.ts:135 |
| D1 | 🟡 DESIGN GAP | No gaming/exploitation guards (speed, sub-skill diversity) | AgeBandAdvisor, useAgeBandTracker |
| D2 | 🟡 DESIGN GAP | No cooldown between age-band transitions | useAgeBandTracker |
| D3 | 🟡 DESIGN GAP | Dead-zone threshold at `easy` difficulty + mid-efficiency | AgeBandAdvisor.recommendForStruggling |
| D4 | 🟡 DESIGN GAP | No per-module age-band tracking (shared state across modules) | useAgeBandTracker |
| C1 | 🟠 COMPLIANCE | `correct: boolean` used in pedagogy package types | PerformanceData, AnswerRecord, HistoryEntry |
| C2 | 🟠 COMPLIANCE | SessionEngine.evaluateCorrectness uses boolean, not qualityRank | SessionEngine.ts:366 |

---

## 2. System Validation

### 2.1 Bug B1: Age Boundary Triple Inconsistency

**Three independent implementations of `age → band` disagree on boundary ages:**

| Function | Location | age=5 result | age=7 | age=10 | age=13 |
|----------|----------|-------------|-------|--------|--------|
| `AgeBandAdvisor.ageBandForAge` | pedagogy pkg | **3-5** (`<=5`) | 5-7 | 8-10 | 11-13 |
| `resolveAgeGroup` | _platform/types | **5-7** (`<5` → else) | 5-7 | 8-10 | 11-13 |
| `getAgeBandFromAge` | config pkg | **3-5** (first match wins) | **both** 5-7 and 3-5 match | 8-10 | 11-13 |

**Impact:** A 5-year-old gets different content depending on which code path is used. `resolveAgeGroup` places them in 5-7, while `AgeBandAdvisor` places them in 3-5.

**Root cause:** The age bands have intentional overlap at boundaries (5 is in both 3-5 and 5-7) but no canonical tiebreaker rule exists.

**Fix:** Create a SINGLE canonical function in `@pequemente/config` with explicit boundary behavior documented. Recommended: **age 5 → 5-7** (upward bias — growth mindset). Delete duplicates.

### 2.2 Bug B2: No Upward Age-Band Promotion

**Current flow:**
```
Child age 9 → starts at 8-10
                ↓ (struggles)
             DEMOTES to 5-7
                ↓ (improves)
             STAYS at 5-7 forever ← BUG: no re-promotion path
```

The `AgeBandAdvisor.recommend()` method only handles:
- `level-up` → increases difficulty WITHIN same band
- `change-age-band` → moves to YOUNGER band only
- `add-scaffolding` → adds support at same band

When a demoted child starts excelling at 5-7/expert, the advisor says "continue" because `diffRec.recommendation === 'level-up'` just hits the ceiling. There is NO `promote-age-band` action that returns them to their natural band.

**Impact:** Permanent demotion. A single bad streak could permanently disadvantage a child.

**Fix:** Add upward promotion logic: when a child is below their natural band AND mastering the highest difficulty for 2+ evaluation windows, recommend `promote-age-band` back toward their natural band.

### 2.3 Bug B3: Stale Closure in useAgeBandTracker

```typescript
const recordAnswer = useCallback((answer) => {
  // reads state.currentDifficulty, state.childAge, state.performanceHistory...
  const newEntry = buildPerformanceData(answer, state.currentDifficulty, state.childAge);
  const newHistory = [...state.performanceHistory, newEntry].slice(-MAX_HISTORY);
  // ...
}, [state, advisor]);  // ← recreates on EVERY state change
```

**Problems:**
1. `useCallback` with `[state]` dep recreates on every render — no memoization benefit
2. Rapid answer submissions could read stale `state` if React batches updates
3. The functional `setState(prev => ...)` form should be used to avoid stale reads

### 2.4 Design Gap D1: No Gaming Guards

A child could:
- Click answers in < 0.5 seconds (impossible to read/think)
- Repeatedly answer easy questions in one sub-skill to farm high efficiency
- Trigger rapid promotions without genuine learning

Currently no minimum response time, no sub-skill diversity requirement, no spam detection.

### 2.5 Design Gap D2: No Cooldown Between Transitions

Age-band and difficulty changes can oscillate freely. A child near thresholds could ping-pong:
```
8-10/hard → (bad streak) → 5-7/hard → (good streak) → 8-10 (if B2 fixed) → (bad streak) → 5-7...
```

No `lastTransitionTimestamp` or minimum-questions-between-transitions guard exists.

### 2.6 Design Gap D3: Dead Zone Threshold

In `AgeBandAdvisor.recommendForStruggling()`:
- If `efficiency >= 0.4 && efficiency < 0.7` AND `currentDifficulty === 'easy'` → the "mild struggling" branch is SKIPPED (checks `!== 'easy'`)
- The "severe struggling" branch requires `efficiency < 0.4`
- **Result:** A child at easy/0.5 efficiency falls through ALL branches to `continueRec`

This child is struggling (50% efficiency at easy) but gets NO intervention — not scaffolding, not demotion, nothing.

### 2.7 Design Gap D4: Shared State Across Modules

`useAgeBandTracker` maintains ONE band/difficulty state. If a child plays Logic Detectives (at 8-10) then switches to LanguageBee (where they're weaker), the LanguageBee session inherits the Logic Detectives band. Each module should have independent tracking.

### 2.8 Compliance Violation C1/C2: `correct: boolean`

MODULE_BIBLE §7 mandates `qualityRank: 0|1|2|3`, never `isCorrect: boolean`. The pedagogy package uses `correct: boolean` in 8+ locations. The `useAgeBandTracker` correctly uses qualityRank, but the bridge (`qualityRankToCorrect`) converts it back to boolean for the pedagogy types — losing granularity.

---

## 3. Functional Specifications

### 3.1 AgeBandAdvisor

| Field | Detail |
|-------|--------|
| **Purpose** | Recommend cross-age-band adjustments based on performance history |
| **Inputs** | `childAge: number`, `performanceHistory: PerformanceData[]` |
| **Outputs** | `AdaptiveRecommendation` with action, targetAgeBand, targetDifficulty, reason, message |
| **Rules** | • `MIN_DATA_POINTS = 5` before any evaluation<br>• Efficiency ≥ 0.7 + attempts ≤ 2 → continue (performing well)<br>• Efficiency 0.4–0.7 + difficulty ≠ easy → easier same band<br>• Efficiency < 0.4 OR failureRate ≥ 0.6 OR attempts > 4 → younger band<br>• At youngest band + severe struggling → add scaffolding |
| **User Flow** | 1. Child starts session → `getStartingDifficulty(age)` assigns initial band/difficulty<br>2. Every 5 answers → `recommend()` evaluates last 5 data points<br>3. Recommendation applied by `useAgeBandTracker` |
| **Edge Cases** | • New user (0 history) → continue at starting level<br>• 1–4 answers → "not enough data" (grace period)<br>• Already at youngest band (3-5) → scaffolding, not demotion<br>• **MISSING:** Already at oldest band (14-17) → no explicit ceiling behavior<br>• **MISSING:** Below natural band → no re-promotion |
| **Dependencies** | `AdaptiveDifficultyStrategy` (composed, Strategy pattern) |

### 3.2 AdaptiveDifficultyStrategy

| Field | Detail |
|-------|--------|
| **Purpose** | Determine next difficulty level within an age band |
| **Inputs** | `currentDifficulty`, `performanceHistory`, `age` |
| **Outputs** | `DifficultyRecommendation` with recommendation, targetDifficulty, reason, confidence |
| **Rules** | • `MIN_DATA_POINTS = 3` before evaluation<br>• Mastery: avgAttempts < 1.5 AND efficiency > 0.9 → level-up<br>• Struggling: avgAttempts > 4 AND efficiency < 0.5 → level-down<br>• Neither → "in optimal learning zone"<br>• Teens (14+) can skip 2 difficulty levels on mastery<br>• At `easy` + struggling → add-scaffolding (cannot go lower) |
| **Available Difficulties** | • Young (≤7): start [easy], unlock medium after 5+ questions at >85%<br>• Middle (≤10): [easy, medium], unlock hard after >80% at medium<br>• Preteen (≤13): [medium, hard] unless 3+ recent failures → include easy<br>• Teen: [hard, expert] unless 3+ recent failures → include easy+medium |
| **Edge Cases** | • Already at expert + mastering → "maintaining excellence"<br>• Empty history → "not enough data"<br>• Gap between mastery and struggling thresholds → continues in "learning zone" |

### 3.3 SREngine (LanguageBee Spaced Repetition)

| Field | Detail |
|-------|--------|
| **Purpose** | Manage concept-level learning progression through 5-stage spaced repetition |
| **Inputs** | `ConceptSRState` + answer quality (qualityRank 0-3) |
| **Outputs** | Updated `ConceptSRState` with new stage, review date, streak |
| **Rules** | **Promotion (qualityRank 0-1):**<br>• new → learning (1 correct)<br>• learning → practising (1 correct)<br>• practising → remembering (2 consecutive)<br>• remembering → mastered (3 consecutive)<br>• mastered → mastered (stays, streak for analytics)<br><br>**Demotion (qualityRank 2-3):**<br>• new → new (floor)<br>• learning → learning (floor)<br>• practising → learning<br>• remembering → practising<br>• mastered → remembering<br><br>**Intervals:** new=0d, learning=1d, practising=3d, remembering=7d, mastered=30d |
| **User Flow** | 1. `buildSessionQueue()` collects due reviews + new concepts<br>2. Priority: overdue → new introductions (ratio-gated) → re-shows<br>3. Session ends → `applySessionResults()` updates all states<br>4. Set mastery checked → unlock next set if 100% mastered |
| **Edge Cases** | • No due concepts + no new concepts → empty queue (end session)<br>• Multiple results for same concept → processed in order<br>• Play tab results NEVER affect SR state (Decision D3)<br>• Concept re-shows use different formats (format rotation) |
| **Dependencies** | `SR_STAGE_TRANSITION_RULES`, `SR_SESSION_CONFIG_BY_AGE_BAND`, `SR_QUALITY_VERDICT` |

### 3.4 SessionEngine

| Field | Detail |
|-------|--------|
| **Purpose** | Orchestrate the full learning session lifecycle |
| **Inputs** | `SessionConfig` (moduleId, profileId, age, ageGroup, language) |
| **Outputs** | `SessionSummary` with performance, skills, patterns, duration |
| **Rules** | • Max questions per session (configurable, default 10)<br>• AdaptiveEngine decides next sub-skill + difficulty + question type<br>• Mastery levels: novice → learning → proficient → mastered<br>• Mastery computation: accuracy ≥ 0.9 + consecutive ≥ 5 → mastered, accuracy ≥ 0.7 + consecutive ≥ 3 → proficient<br>• Events published for analytics pipeline |
| **User Flow** | `startSession → nextQuestion → submitAnswer → ... → endSession` |
| **Edge Cases** | • Content exhausted → returns null (session ends early)<br>• No active question → submitAnswer throws<br>• Pause/resume lifecycle supported<br>• Session can be re-entered after pause |
| **Dependencies** | `AdaptiveEngine`, `IContentProvider`, `IMasteryStore`, `IEventSink` |

### 3.5 ModuleProgressionEngine

| Field | Detail |
|-------|--------|
| **Purpose** | Manage stage-based unlocking for any module |
| **Inputs** | `ModuleProgressionConfig` (stages, requirements, thresholds), activity results |
| **Outputs** | Updated `ModuleProgressionState` with unlocked stages |
| **Rules** | • Default stages unlocked on first load<br>• Unlock next stage when all/any (policy) required activities at current stage reach threshold (80%)<br>• Best score tracked per stage × activity<br>• State persisted via `KeyValueStoragePort` |
| **User Flow** | 1. Load state from storage (or create default)<br>2. Record activity result → compare against threshold<br>3. If requirements met → unlock next stage<br>4. Persist updated state |
| **Edge Cases** | • Corrupted JSON in storage → reset to defaults<br>• Version mismatch → reset to defaults<br>• No requirements for a stage → never unlocks (design intentional?)<br>• Already at last stage → no-op |

### 3.6 useAgeBandTracker (React Hook)

| Field | Detail |
|-------|--------|
| **Purpose** | Real-time age-band tracking during gameplay |
| **Inputs** | `initialAge`, answer submissions (qualityRank, responseTimeMs, attempts) |
| **Outputs** | Current band, difficulty, reflection triggers, recommendation |
| **Rules** | • EVALUATION_WINDOW = 5 (evaluate every 5 answers)<br>• MAX_HISTORY = 30 (sliding window)<br>• Reflection gate: 3 consecutive qualityRank ≥ 2 → trigger reflection<br>• qualityRank 0-1 → correct, 2-3 → struggling<br>• Efficiency = 70% rank-based + 30% time-based |
| **User Flow** | 1. Hook initializes with child age<br>2. Each answer → `recordAnswer()` → updates state<br>3. Every 5th answer → evaluates recommendation<br>4. If 3 consecutive struggles → `shouldShowReflection = true` |
| **Edge Cases** | • Very fast answers (< 1s) → high time score, inflated efficiency<br>• Session reset → clears all history<br>• Module switch → does NOT reset (shared state across modules) |

---

## 4. Technical Specifications

### 4.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    REACT COMPONENTS                      │
│  ThinkFeelGame │ LogicDetectives │ LanguageBee │ etc.   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │  useAgeBandTracker (Hook)                         │   │
│  │  ┌────────────────┐  ┌────────────────────────┐  │   │
│  │  │ AgeBandAdvisor  │→│ AdaptiveDifficulty     │  │   │
│  │  │ (pedagogy pkg)  │  │ Strategy (pedagogy pkg)│  │   │
│  │  └────────────────┘  └────────────────────────┘  │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌────────────────────┐  ┌──────────────────────────┐   │
│  │  useSessionEngine   │→│ SessionEngine             │   │
│  │  (Hook)             │  │  ├─ AdaptiveEngine        │   │
│  │                     │  │  ├─ IContentProvider      │   │
│  │                     │  │  ├─ IMasteryStore         │   │
│  │                     │  │  └─ IEventSink            │   │
│  └────────────────────┘  └──────────────────────────┘   │
│                                                          │
│  ┌──────────────────────────────────┐                   │
│  │  ModuleProgressionEngine         │                   │
│  │  (local-first stage unlocking)   │                   │
│  └──────────────────────────────────┘                   │
│                                                          │
│  ┌──────────────────────────────────┐                   │
│  │  SREngine (LanguageBee only)     │                   │
│  │  5-stage spaced repetition       │                   │
│  └──────────────────────────────────┘                   │
└─────────────────────────────────────────────────────────┘
```

### 4.2 Data Models

**PerformanceData** (pedagogy types):
```typescript
{
  userId, sessionId, gameMode, difficulty,
  questionId, attempts, timeToComplete, efficiency (0-1),
  planningTime, hintsUsed, optionsExamined, totalOptions,
  correct: boolean,  // ← COMPLIANCE VIOLATION: should be qualityRank
  timestamp, ageAtPlay
}
```

**AdaptiveRecommendation**:
```typescript
{
  action: 'continue' | 'level-up' | 'level-down' | 'change-age-band' | 'add-scaffolding',
  targetAgeBand: string,
  targetDifficulty: DifficultyLevel,
  reason: string,
  message: string
}
```

**ConceptSRState** (LanguageBee):
```typescript
{
  profileId, conceptId, targetLanguage,
  stage: SRStage,           // 5-stage model
  nextReviewDate: string | null,
  correctStreak: number,
  totalExposures, totalCorrect,
  introducedAt, lastSeenAt, lastCorrectAt,
  seenInFormats: SRGameFormat[],
  _syncStatus: 'synced' | 'pending' | 'conflict'
}
```

### 4.3 Key Algorithms

**Efficiency Calculation** (useAgeBandTracker):
```
efficiency = (rankScore × 0.7) + (timeScore × 0.3)
  where rankScore = (3 - qualityRank) / 3       // 1.0 for rank 0, 0.0 for rank 3
  where timeScore = max(0, min(1, 1 - responseTimeMs / 60000))  // degrades over 60s
```

**Mastery Computation** (SessionEngine):
```
if totalAttempts < 3         → 'novice'
if accuracy ≥ 0.9 AND consecutive ≥ 5 → 'mastered'
if accuracy ≥ 0.7 AND consecutive ≥ 3 → 'proficient'
if accuracy ≥ 0.4            → 'learning'
else                          → 'novice'
```

**SR Promotion/Demotion** (SREngine):
```
qualityRank 0-1 → promote (look up SR_STAGE_TRANSITION_RULES)
qualityRank 2-3 → demote  (look up SR_STAGE_TRANSITION_RULES)
Review interval = SR_STAGE_INTERVALS_DAYS[landingStage]
```

### 4.4 Events & Triggers

| Event | Producer | Consumers |
|-------|----------|-----------|
| `session:started` | SessionEngine | Analytics |
| `session:question-served` | SessionEngine | Analytics |
| `session:answer-submitted` | SessionEngine | Analytics, useAgeBandTracker |
| `session:mastery-updated` | SessionEngine | Analytics, Parent Dashboard |
| `session:completed` | SessionEngine | Analytics, Module Progression |

### 4.5 Error Handling

| Scenario | Behavior |
|----------|----------|
| Empty performance history | Grace period — continue at starting level |
| Content provider returns null | Session ends early (graceful) |
| submitAnswer with no active question | Throws Error |
| Corrupted storage JSON | Reset to defaults |
| Offline | SRSyncQueuePort enqueues mutations for retry |

### 4.6 Performance Considerations

- `MAX_HISTORY = 30` sliding window prevents unbounded growth
- `EVALUATION_WINDOW = 5` limits computation frequency
- `SR_SESSION_CONFIG_BY_AGE_BAND` caps session length per band (4-12 items)
- Format rotation uses last-2 exclusion — O(n) where n = 4 formats

---

## 5. Test Audit & Gap Analysis

### 5.1 Current Test Coverage by Module

| Module | engine | ageBand | stateTransitions | content.compliance | pedagogyRules.compliance | Other | Total Files |
|--------|--------|---------|------------------|--------------------|--------------------------|-------|-------------|
| **Clock Master** ✅ | ✅ evaluator, generators, scheduler, questionEngine | ✅ | - | ✅ | ✅ | clockAngles, clockRender, edgeCases, learningCycle, level9, level10-12, reflectionGate, timeMath, timeParsing | 17 |
| **Hora Española** ⚠️ | ✅ evaluator, generators, scheduler, questionEngine | ❌ MISSING | - | ❌ MISSING | ❌ MISSING | clockAngles, clockRender, edgeCases, learningCycle, level9, reflectionGate, timeMath, timeParsing | 13 |
| **Think-Feel** ✅ | ✅ thinkFeelEngine | ✅ | ✅ | ✅ | ✅ | — | 5 |
| **Logic Detectives** ✅ | ✅ engine | ✅ | ✅ | ✅ | ✅ | routing.integration | 6 |
| **LanguageBee** ✅ | ✅ SREngine, languageBeeEngine | ✅ | ✅ | ✅ | ✅ | languageMode | 7 |
| **Time Quest** ✅ | ✅ identityEngine | - | ✅ | ✅ worldDefinitions | ✅ pedagogyRules | skillTaxonomy, worldGating | 6 |
| **Tower of Hanoi** ⚠️ | ✅ hanoiEngine | ❌ MISSING | ❌ MISSING | ❌ MISSING | ❌ MISSING | hintGate, personalBestTracker | 3 |
| **Santa Delivery** ⚠️ | ✅ santaEngine | ❌ MISSING | ❌ MISSING | ❌ MISSING | ❌ MISSING | — | 1 |
| **Sudoku** 🔴 | ❌ MISSING | ❌ MISSING | ❌ MISSING | ❌ MISSING | ❌ MISSING | — | 0 |
| **Yoga** 🔴 | ❌ MISSING | ❌ MISSING | ❌ MISSING | ❌ MISSING | ❌ MISSING | — | 0 |

### 5.2 Pedagogy Package Test Coverage

| File | Tests Exist | Coverage |
|------|------------|----------|
| AgeBandAdvisor.ts | ❌ NO (only tested via hook test) | MISSING standalone tests |
| AdaptiveDifficultyStrategy.ts | ❌ NO | MISSING standalone tests |
| SessionEngine.ts | ✅ integration test | Partial — missing edge cases |
| AdaptiveEngine.ts | ✅ | Good |
| ZPDStrategy.ts | ✅ | Good |
| SpacedRepetitionStrategy.ts | ✅ | Good |

### 5.3 Critical Missing Tests

1. **AgeBandAdvisor boundary tests** — age 5, 7, 10, 13 mapping
2. **AgeBandAdvisor dead-zone test** — easy/0.5 efficiency falls through
3. **AgeBandAdvisor re-promotion test** — (once B2 is fixed)
4. **AdaptiveDifficultyStrategy teen skip-ahead** — age 14 skips 2 levels
5. **useAgeBandTracker concurrent answers** — stale closure race condition
6. **Module-specific ageBand tests** — Hora Española, Tower of Hanoi, Santa Delivery
7. **Gaming scenario tests** — rapid answers, single-skill farming
8. **Sudoku/Yoga** — zero tests exist
9. **Cross-module state isolation** — switching modules mid-session

---

## 6. Proposed Test Suite

### 6.1 Package-Level: AgeBandAdvisor Tests

**File:** `packages/pedagogy/src/strategies/__tests__/AgeBandAdvisor.test.ts`

```
describe('AgeBandAdvisor')
  describe('ageBandForAge — boundary mapping')
    ✓ age 2 → 3-5 (below minimum)
    ✓ age 3 → 3-5 (boundary)
    ✓ age 5 → EXPECTED (boundary — MUST match canonical)
    ✓ age 6 → 5-7
    ✓ age 7 → 5-7 (boundary)
    ✓ age 8 → 8-10
    ✓ age 10 → 8-10 (boundary)
    ✓ age 11 → 11-13
    ✓ age 13 → 11-13 (boundary)
    ✓ age 14 → 14-17
    ✓ age 17 → 14-17 (boundary)
    ✓ age 20 → 14-17 (above maximum)

  describe('getStartingDifficulty')
    ✓ ages 3-10 → easy
    ✓ ages 11-17 → medium
    ✓ fallback for unknown band

  describe('recommend — new user')
    ✓ empty history → continue at starting level
    ✓ 1–4 data points → not enough data

  describe('recommend — mastery detection')
    ✓ high efficiency + low attempts → level-up
    ✓ sustained mastery at expert → maintains excellence

  describe('recommend — struggling detection')
    ✓ low efficiency → younger age band
    ✓ high failure rate → younger age band
    ✓ high attempts → younger age band
    ✓ mild struggling (0.4-0.7) at medium → easier same band
    ✓ mild struggling at easy → [BUG D3] should scaffold/continue
    ✓ youngest band + severe → add-scaffolding

  describe('recommend — re-promotion (B2 fix)')
    ✓ demoted child + sustained mastery → promote back
    ✓ promote only to natural band (not beyond)

  describe('gaming guards (D1 fix)')
    ✓ < 500ms answers ignored
    ✓ single sub-skill farming doesn't trigger promotion
```

### 6.2 Package-Level: AdaptiveDifficultyStrategy Tests

**File:** `packages/pedagogy/src/strategies/__tests__/AdaptiveDifficultyStrategy.test.ts`

```
describe('AdaptiveDifficultyStrategy')
  describe('determine — mastery')
    ✓ avgAttempts < 1.5 AND efficiency > 0.9 → level-up
    ✓ teen skip-ahead (age 14+): skip 2 levels
    ✓ already at expert → maintain excellence

  describe('determine — struggling')
    ✓ avgAttempts > 4 AND efficiency < 0.5 → level-down
    ✓ at easy + struggling → add-scaffolding with specific supports

  describe('determine — learning zone')
    ✓ moderate performance → continue

  describe('getAvailable')
    ✓ young (≤7): only easy, unlock medium after mastery
    ✓ middle (≤10): easy+medium, unlock hard
    ✓ preteen (≤13): medium+hard, easy added after failures
    ✓ teen: hard+expert, lower added after failures
```

### 6.3 Missing Module Tests (per TEST_BIBLE)

**For each of: Hora Española, Tower of Hanoi, Santa Delivery, Sudoku, Yoga:**

```
<module>/__tests__/
├── engine.test.ts                         ← Pure logic
├── ageBand.test.ts                        ← Age gate boundaries
├── stateTransitions.integration.test.ts   ← Full journey per band
├── content.compliance.test.ts             ← Banned words + i18n
└── pedagogyRules.compliance.test.ts       ← 10 Commandments
```

---

## 7. Remediation Matrix

| # | Issue | Priority | Effort | Fix Description |
|---|-------|----------|--------|-----------------|
| B1 | Age boundary inconsistency | P0 | 2h | Create canonical `resolveAgeBand()` in `@pequemente/config`, delete 2 duplicates, add boundary tests |
| B2 | No upward age-band promotion | P0 | 4h | Add `promote-age-band` action to AgeBandAdvisor when child is below natural band + mastering highest difficulty |
| B3 | Stale closure in hook | P1 | 1h | Refactor `recordAnswer` to use `setState(prev => ...)` functional form |
| D1 | No gaming guards | P1 | 3h | Add min response time (500ms), sub-skill diversity requirement, anti-farming window |
| D2 | No transition cooldown | P1 | 2h | Add `lastTransitionAt` + minimum 10-question gap between band changes |
| D3 | Dead-zone threshold | P2 | 1h | Handle easy/mid-efficiency case explicitly (add scaffolding or recommend reflection) |
| D4 | Shared state across modules | P2 | 3h | Make `useAgeBandTracker` accept moduleId and track per-module state |
| C1 | `correct: boolean` in types | P2 | 4h | Replace with `qualityRank` in PerformanceData, AnswerRecord, HistoryEntry |
| C2 | SessionEngine evaluateCorrectness | P2 | 2h | Use qualityRank-based evaluation instead of boolean |
| T1 | Missing AgeBandAdvisor tests | P0 | 3h | Create standalone test file in pedagogy package |
| T2 | Missing module tests (5 modules) | P1 | 8h | Create 5 mandatory test files per module |

**Total estimated remediation: ~33 hours**

---

*Document generated 2026-04-14. Review annually or when adaptive logic changes.*

