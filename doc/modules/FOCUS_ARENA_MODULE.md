# Focus Arena Module — Pedagogical & Technical Guide

> **Module:** Focus Arena | **Pillar:** EXEC (Executive Function) | **Status:** 🆕 Scaffold
> **Path:** `apps/web/src/components/game/focus-arena/`

---

## 1. Purpose & Pillar Mapping

Focus Arena trains the **"finishes things" brain** — task initiation, planning, sustained attention, impulse inhibition, cognitive flexibility, follow-through, time management, and presentation. These are the executive functions that turn knowledge into action.

**Pillar:** EXEC — Executive Function
**Game Mode:** Focus Arena
**Icon:** 🎯 | **Color:** `#10B981`

**Why it matters:**
- Executive function deficits are the #1 predictor of school failure — more than IQ or knowledge
- Task initiation is the most under-trained skill in modern education
- Impulse inhibition (the "marshmallow test" skill) predicts long-term life outcomes across health, wealth, and relationships
- These skills are trainable through daily practice — they are muscles, not traits

---

## 2. Sub-Skills (8 EXEC Sub-Skills)

| Sub-Skill | ID | Min Age | Dev Tier | WM Load | Core Action |
|-----------|----|---------|----------|---------|-------------|
| Task Initiation | EXEC_INITIATION | 4 | 1 | 1 | Start within 60 seconds |
| Planning | EXEC_PLANNING | 6 | 2 | 3 | Break goal into ordered steps |
| Sustained Attention | EXEC_FOCUS | 5 | 1 | 2 | Stay on task, ignore distractors |
| Impulse Inhibition | EXEC_INHIBITION | 4 | 1 | 2 | Override automatic response |
| Cognitive Flexibility | EXEC_FLEXIBILITY | 6 | 2 | 3 | Switch strategies mid-task |
| Follow-Through | EXEC_COMPLETION | 5 | 2 | 3 | Finish the boring 80% |
| Time Management | EXEC_TIME_MGMT | 8 | 3 | 4 | Allocate and pace time |
| Presentation | EXEC_PRESENTATION | 8 | 3 | 4 | Ship and show your work |

---

## 3. How Focus Arena Helps a Child

### Ages 4-5: Just Begin
- **Skills:** Initiation, Inhibition
- **What happens:** "Bear must pack his bag. What's the FIRST thing?" — child practises starting
- **Brain impact:** Builds the neural "launch sequence" that overcomes blank-page paralysis
- **Parent benefit:** Child starts homework/chores without 20 minutes of negotiation

### Ages 5-7: Stay and Finish
- **Skills:** Focus, Completion, early Planning
- **What happens:** 3-minute focus blocks with distractor resistance, finishing simple tasks
- **Brain impact:** Attention span training — the muscle that makes learning possible
- **Parent benefit:** Child finishes colouring pages, follows 3-step instructions to completion

### Ages 8-10: Plan and Adapt
- **Skills:** Planning, Flexibility, Time Management, Presentation
- **What happens:** Multi-step planning, switching strategies when Plan A fails, time allocation
- **Brain impact:** Prefrontal cortex training at its peak developmental window
- **Parent benefit:** Child plans school projects, manages homework time, presents work

### Ages 11-17: The Self-Managing Learner
- **Skills:** All 8, with emphasis on Time Management and Presentation
- **What happens:** Backward planning from deadlines, Pomodoro technique, shipping "good enough"
- **Brain impact:** Self-regulation becomes automatic — the teenager manages their own learning
- **Parent benefit:** Independent study habits, exam preparation, project completion

---

## 4. Question Schema

```typescript
interface ExecChallenge {
  id: string;                  // 'fa-init-35-s1-q1'
  subSkill: string;            // 'EXEC_INITIATION'
  ageBand: AgeBand;
  setId: string;
  setIndex: number;
  prompt: LocalizedString;
  timeBoxMs: number;           // 30000-120000
  requiredSteps: number;       // 1 for 3-5, 2-3 for 5-7, 3-5 for 8+
}
```

---

## 5. Content Coverage

| Metric | Target | Current | Gap |
|--------|--------|---------|-----|
| Sets | 192 (8 skills × varying bands × 6 sets) | 8 complete sets (1 per sub-skill, Set 1 only) | ~184 sets |
| Questions | 960 | 40 (5 per sub-skill, lowest eligible band) | ~920 questions |
| Test files | 6 mandatory | ✅ 6 present, 205+ tests passing | 0 gap |
| `data/sets/index.ts` | Required | ✅ Created, all 8 sets registered | — |

**Current authored content:**
- `EXEC_INITIATION` × `3-5` — Set 1 ✅ (5 challenges)
- `EXEC_INHIBITION` × `3-5` — Set 1 ✅ (5 challenges)
- `EXEC_FOCUS` × `5-7` — Set 1 ✅ (5 challenges)
- `EXEC_COMPLETION` × `5-7` — Set 1 ✅ (5 challenges)
- `EXEC_PLANNING` × `5-7` — Set 1 ✅ (5 challenges)
- `EXEC_FLEXIBILITY` × `5-7` — Set 1 ✅ (5 challenges)
- `EXEC_TIME_MGMT` × `8-10` — Set 1 ✅ (5 challenges)
- `EXEC_PRESENTATION` × `8-10` — Set 1 ✅ (5 challenges)

**Priority for content generation:**
1. EXEC_INITIATION 3-5 sets 1-5 (most under-trained skill)
2. EXEC_INHIBITION 3-5 sets 1-5 (strongest life outcome predictor)
3. All sub-skills × lowest eligible band sets 1-5
4. Fill upward bands

---

## 6. Key Pedagogy Rules

1. **Reward starting, not finishing** (for Initiation work)
2. **Smallest possible first action:** "Open the book" beats "Do your homework"
3. **Focus sessions match attention span:** 5yr=5min, 10yr=15min, 15yr=25min — NEVER push past
4. **Pair inhibition with substitution:** "Don't tap red" must include "DO tap green instead"
5. **Celebrate finishing, not perfection:** "Done is better than perfect"
6. **Time estimates are always wrong** — and that's the learning. Always compare estimate vs. actual.
7. **Naming distractors strengthens resistance:** End focus sessions with "What pulled you away?"

---

## 7. Data Architecture

```
focus-arena/data/
├── sets/
│   └── index.ts                    → QUESTION_SET_DEFINITIONS
├── initiationChallenges.ts
├── planningChallenges.ts
├── focusChallenges.ts
├── inhibitionChallenges.ts
├── flexibilityChallenges.ts
├── completionChallenges.ts
├── timeMgmtChallenges.ts
├── presentationChallenges.ts
└── index.ts
```

---

## 8. Pre-Ship Checklist

- [ ] 6+ complete sets per sub-skill per eligible age band
- [ ] timeBoxMs values match age-appropriate attention spans
- [ ] requiredSteps match age band capacity
- [ ] No "game over" or "you failed" language in any prompt
- [ ] All 6 test files pass
- [ ] Module doc matches implementation
