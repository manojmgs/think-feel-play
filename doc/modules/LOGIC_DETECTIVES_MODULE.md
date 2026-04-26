# Logic Detectives Module — Pedagogical & Technical Guide

> **Module:** Logic Detectives | **Pillar:** LOGIC (Logical Reasoning) | **Status:** ✅ Active
> **Path:** `apps/web/src/components/game/logic-detectives/`

---

## 1. Purpose & Pillar Mapping

Logic Detectives teaches **structured thinking** — from sorting toys by colour (age 3) to evaluating competing philosophical arguments (age 17). It builds the cognitive scaffolding that makes all academic learning possible.

**Pillar:** LOGIC — Logical Reasoning
**Game Mode:** Logic Detectives
**Icon:** 🧩 | **Color:** `#3B82F6`

**Why it matters:**
- Logical reasoning is the single strongest predictor of academic achievement across all subjects
- Children who can sequence, compare, and reason causally learn to read, write, and do maths faster
- Critical thinking (the apex skill) is the cognitive defence against misinformation, manipulation, and poor decisions
- Logical reasoning scaffolds ALL OTHER pillars — EQ regulation, creative iteration, and executive planning all require logic

---

## 2. Sub-Skills (18 LOGIC Sub-Skills)

| Sub-Skill | ID | Min Age | Dev Tier | Cognitive Stage | WM Load |
|-----------|----|---------|----------|-----------------|---------|
| Sorting | LOGIC_SORTING | 3 | 1 | concrete | 2 |
| Patterns | LOGIC_PATTERNS | 3 | 1 | concrete | 2 |
| Comparing | LOGIC_COMPARING | 3 | 1 | concrete | 2 |
| Sequencing | LOGIC_SEQUENCING | 4 | 1 | concrete | 3 |
| Cause & Effect | LOGIC_CAUSE_EFFECT | 5 | 1 | concrete | 2 |
| Classification | LOGIC_CLASSIFICATION | 7 | 2 | relational | 3 |
| Conditional | LOGIC_CONDITIONAL | 7 | 2 | relational | 3 |
| Problem Solving | LOGIC_PROBLEM_SOLVING | 7 | 2 | relational | 4 |
| Perspective Shift | LOGIC_PERSPECTIVE_SHIFT | 8 | 2 | relational | 4 |
| Hypothesis | LOGIC_HYPOTHESIS | 8 | 2 | relational | 3 |
| Systems Thinking | LOGIC_SYSTEMS | 8 | 2 | relational | 4 |
| Argumentation | LOGIC_ARGUMENTATION | 9 | 2 | relational | 4 |
| Deductive | LOGIC_DEDUCTIVE | 11 | 3 | abstract | 4 |
| Inductive | LOGIC_INDUCTIVE | 11 | 3 | abstract | 4 |
| Critical Thinking | LOGIC_CRITICAL | 11 | 3 | abstract | 5 |
| Strategic | LOGIC_STRATEGIC | 11 | 3 | abstract | 5 |
| Metacognition | LOGIC_METACOGNITION | 12 | 3 | abstract | 5 |
| Formal Logic | LOGIC_FORMAL | 13 | 3 | abstract | 6 |

---

## 3. How Logic Detectives Helps a Child

### Ages 3-5: Making the World Organised
- **Skills:** Sorting, Patterns, Comparing
- **What happens:** Child sorts objects by one rule, spots AB patterns, compares two things
- **Brain impact:** Builds the foundation for ALL higher reasoning — if the world can be organised, it can be understood
- **Parent benefit:** Child stops random guessing, starts looking for rules

### Ages 5-7: Connecting Events
- **Skills:** Sequencing, Cause & Effect
- **What happens:** Orders daily routines, predicts simple outcomes ("ice cream in sun → melts")
- **Brain impact:** Temporal reasoning + causal reasoning = foundation for reading comprehension
- **Parent benefit:** Child can follow multi-step instructions and explain why things happen

### Ages 8-10: Seeing Multiple Sides
- **Skills:** Classification, Conditional, Problem Solving, Perspective Shift, Hypothesis, Systems, Argumentation
- **What happens:** Multi-rule classification, if-then reasoning, structured problem solving, seeing others' viewpoints
- **Brain impact:** Massive cognitive leap — the child can now hold multiple variables and reason relationally
- **Parent benefit:** Child can plan, argue logically, and understand that others think differently

### Ages 11-13: Abstract Reasoning
- **Skills:** Deductive, Inductive, Critical, Strategic, Metacognition
- **What happens:** Syllogisms, evidence evaluation, fallacy detection, strategic planning, thinking about thinking
- **Brain impact:** Formal operations emerge — the child reasons about hypothetical, not just actual
- **Parent benefit:** Child can evaluate news, advertisements, social pressure with genuine critical analysis

### Ages 14-17: Expert Logic
- **Skills:** Formal Logic, Advanced Critical & Strategic, Metacognition
- **What happens:** Abstract variables, proof by contradiction, game theory, reasoning audits
- **Brain impact:** The apex of logical development — the teenager becomes a self-correcting reasoner
- **Parent benefit:** Ready for university-level intellectual challenge

---

## 4. Question Schema

```typescript
// Same ScenarioQuestion type as Think-Feel but with logic-specific pedagogyTags
// See UNIVERSAL_QUESTION_SET_STRUCTURE.md §4.1
```

---

## 5. Content Coverage

| Target | Current | Gap |
|--------|---------|-----|
| 252 sets (18 skills × varying bands × 6 sets) | ~12 sets | ~240 sets |
| 1,260 questions | ~38 questions | ~1,222 questions |

**Priority:** LOGIC_SORTING, LOGIC_PATTERNS (Tier 1) → LOGIC_CAUSE_EFFECT, LOGIC_SEQUENCING → Tier 2 → Tier 3

---

## 6. Data Architecture

```
logic-detectives/data/
├── sets/
│   └── index.ts                    → QUESTION_SET_DEFINITIONS
├── sortingQuestions.ts
├── puzzlesAge3to5.ts / puzzlesAge5to7.ts
├── sequencingQuestions.ts
├── conditionalQuestions.ts
├── hypothesisQuestions.ts
├── metacognitionQuestions.ts
├── perspectiveShiftQuestions.ts
├── scenariosAge8to10.ts / scenariosAge11to13.ts / scenariosAge14to17.ts
├── advancedReasoningQuestions.ts
├── argumentationQuestions.ts
├── formalLogicQuestions.ts
├── inductiveQuestions.ts
├── systemsThinkingQuestions.ts
└── index.ts
```

---

## 7. Key Pedagogy Rules

1. **Concrete before abstract:** Never present a formal logic question to a child whose sorting/patterns aren't mastered
2. **One variable at a time:** Ages 3-5 single-variable only (one sorting rule, one pattern type)
3. **Sequencing before cause-effect:** A child who can't order events will reverse cause and effect
4. **Working memory ceiling:** Respect WM-load numbers from taxonomy — NEVER exceed them
5. **Logic, not authority:** Consequence text explains WHY via reasoning, not "because the teacher says so"
6. **Perspective shift before debate:** Only introduce argumentation after perspective-shift is solid (age 9+)

---

## 8. Pre-Ship Checklist

- [ ] 6+ complete sets per sub-skill per eligible age band
- [ ] All 6 test files pass
- [ ] No question tests a different sub-skill than claimed
- [ ] Working memory load respected in question design
- [ ] Age-band gating verified (no 3-year-old gets LOGIC_DEDUCTIVE)
- [ ] Module doc matches implementation
