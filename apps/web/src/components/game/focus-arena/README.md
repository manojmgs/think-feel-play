# 🎯 Focus Arena — Module README

**Pillar:** EXEC (Executive Function) | **Status:** 🆕 Scaffold (content authoring in progress)  
**Icon:** 🎯 | **Color:** `#10B981` (emerald-400 → teal-700)  
**Route:** `/focus-arena`

> Trains the "finishing brain" — Start. Focus. Finish. Executive function is a muscle, not a trait.

---

## Architecture Principles (MODULE_BIBLE §3 Compliance)

| Principle | Implementation |
|-----------|----------------|
| Smallest first action | Initiation tasks use 1-step starts — "open the book", not "do your homework" |
| Attention span matching | `timeBoxMs` must match age: 5yr=5min, 10yr=15min, 15yr=25min — NEVER exceed |
| Pair inhibition + substitution | "Don't‥" must be followed by "DO‥" — never naked prohibition |
| Celebrate finishing not perfection | qualityRank 0 doesn't require perfect — it requires completion |
| Time estimate accuracy (8+) | `estimatedMs` vs `actualMs` logged for parent dashboard |
| Engine is pure | `engine/` has ZERO React imports — fully testable without browser |

---

## Folder Layout

```
focus-arena/
├── data/                       ALL content lives HERE (MODULE_BIBLE §3.2)
│   ├── sets/
│   │   └── index.ts            QUESTION_SET_DEFINITIONS (8 sub-skills × bands × 6 sets target)
│   ├── initiationChallenges.ts     EXEC_INITIATION (ages 4-17)
│   ├── planningChallenges.ts       EXEC_PLANNING (ages 6-17)
│   ├── focusChallenges.ts          EXEC_FOCUS (ages 5-17)
│   ├── inhibitionChallenges.ts     EXEC_INHIBITION (ages 4-17)
│   ├── flexibilityChallenges.ts    EXEC_FLEXIBILITY (ages 6-17)
│   ├── completionChallenges.ts     EXEC_COMPLETION (ages 5-17)
│   ├── timeMgmtChallenges.ts       EXEC_TIME_MGMT (ages 8-17)
│   ├── presentationChallenges.ts   EXEC_PRESENTATION (ages 8-17)
│   └── index.ts                Aggregator
│
├── engine/                     Pure logic — NO React
│   ├── evaluator.ts            completionRate + timeboxAdherence → qualityRank (0-3)
│   ├── levelAgeGating.ts       LEVEL_MIN_AGE + isLevelAllowed()
│   ├── reflectionGate.ts       Post-challenge reflection FSM
│   └── index.ts
│
├── i18n/
│   └── index.ts                tUI() + tField() for module UI strings
│
├── types/
│   └── core.ts                 ExecChallenge, ChallengeResponse, EvaluationResult
│
├── ui/
│   ├── screens/                FocusSessionScreen, StepScreen, ResultScreen
│   └── components/             TimeBox, StepList, DistractorWarning, FocusBuddy
│
├── __tests__/                  6 mandatory test files (MODULE_BIBLE §14)
│   ├── engine.test.ts
│   ├── ageBand.test.ts
│   ├── stateTransitions.integration.test.ts
│   ├── content.compliance.test.ts
│   └── pedagogyRules.compliance.test.ts
│
├── manifest.ts                 Module metadata → ModuleRegistry
├── index.ts                    Public API
└── README.md                   This file
```

---

## Sub-Skill Summary

| Sub-Skill | ID | Min Age | Core Action |
|-----------|-----|---------|-------------|
| Task Initiation | `EXEC_INITIATION` | 4 | Start within the timebox — no procrastination |
| Impulse Inhibition | `EXEC_INHIBITION` | 4 | Override the automatic response |
| Sustained Attention | `EXEC_FOCUS` | 5 | Stay on task, ignore distractors |
| Follow-Through | `EXEC_COMPLETION` | 5 | Finish the boring 80% |
| Planning | `EXEC_PLANNING` | 6 | Break the goal into ordered steps |
| Cognitive Flexibility | `EXEC_FLEXIBILITY` | 6 | Switch strategy mid-task |
| Time Management | `EXEC_TIME_MGMT` | 8 | Allocate, pace, estimate accurately |
| Presentation | `EXEC_PRESENTATION` | 8 | Ship and show your work |

---

## Content Coverage

| Metric | Target | Current | Gap |
|--------|--------|---------|-----|
| Sets | ~192 (8 skills × bands × 6 sets) | 8 (Set 1, one per sub-skill) | ~184 |
| Challenges | ~960 | 40 | ~920 |
| Languages | en + hi + es (P0) | ✅ | — |
| Test files | 6 mandatory | ✅ 5 present | 1 gap (questionSetContinuity) |

**Priority for content authoring:**
1. `EXEC_INITIATION` × `3-5` — Sets 1-5 (most under-trained, highest impact)
2. `EXEC_INHIBITION` × `3-5` — Sets 1-5 (strongest life-outcome predictor)
3. All sub-skills × lowest eligible band to Sets 1-5
4. Fill upward

---

## Band Progression Signal

```
completionRate = stepsCompleted / requiredSteps
timeboxAdherence = finishedMs <= timeBoxMs × 1.2
→ rank 0: completionRate ≥ 1.0 AND timeboxAdherence
→ rank 1: completionRate ≥ 0.8 OR timeboxAdherence
→ rank 2: completionRate 0.6–0.79
→ rank 3: completionRate < 0.6  ("failed" for demotion calc)
```
Band promotion/demotion handled by `useBandProgression` + `BandPromotionStrategy`.  
See `doc/modules/FOCUS_ARENA_MODULE.md §9` for design details.

---

## Quick Validation

```bash
# Type check
pnpm exec tsc -b --pretty false

# Module tests
cd apps/web && pnpm exec vitest run src/components/game/focus-arena/__tests__

# Content compliance only
cd apps/web && pnpm exec vitest run src/components/game/focus-arena/__tests__/content.compliance
```

---

*Full spec: `doc/modules/FOCUS_ARENA_MODULE.md`*  
*Reference module: `apps/web/src/components/game/clock-master/` (MODULE_BIBLE §17)*
