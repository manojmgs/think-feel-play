# Logic Detectives — Skills & Sub-Skills Data Map

> **Purpose:** Complete mapping of LOGIC sub-skills → min ages → eligible bands → data coverage audit.
> Source of truth: `engine/levelAgeGating.ts` — `SUBSKILL_MIN_AGE`, `SUBSKILL_COVERAGE_REQUIREMENT`

---

## 1. Sub-Skill Registry (18 sub-skills)

| Sub-Skill ID | Description | Min Age | Eligible Age Bands |
|---|---|---|---|
| `LOGIC_SORTING` | Grouping objects by shared property | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `LOGIC_PATTERNS` | Recognising and continuing repeating sequences | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `LOGIC_COMPARING` | Identifying similarities, differences, more/less | 3 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `LOGIC_SEQUENCING` | Ordering events/steps correctly | 4 | 3-5 · 5-7 · 8-10 · 11-13 · 14-17 |
| `LOGIC_CAUSE_EFFECT` | Linking actions to consequences | 5 | 5-7 · 8-10 · 11-13 · 14-17 |
| `LOGIC_CLASSIFICATION` | Multi-rule categorisation with exceptions | 7 | 5-7 · 8-10 · 11-13 · 14-17 |
| `LOGIC_CONDITIONAL` | If-then reasoning, rule application | 7 | 5-7 · 8-10 · 11-13 · 14-17 |
| `LOGIC_PROBLEM_SOLVING` | Generating and evaluating multiple solutions | 7 | 5-7 · 8-10 · 11-13 · 14-17 |
| `LOGIC_PERSPECTIVE_SHIFT` | Reasoning from another person's information state | 8 | 8-10 · 11-13 · 14-17 |
| `LOGIC_HYPOTHESIS` | Forming and testing predictions with evidence | 8 | 8-10 · 11-13 · 14-17 |
| `LOGIC_SYSTEMS` | Understanding interdependent components and feedback loops | 8 | 8-10 · 11-13 · 14-17 |
| `LOGIC_ARGUMENTATION` | Constructing and evaluating arguments | 9 | 8-10 · 11-13 · 14-17 |
| `LOGIC_DEDUCTIVE` | Deriving conclusions necessarily from premises | 11 | 11-13 · 14-17 |
| `LOGIC_INDUCTIVE` | Generalising rules from specific examples | 11 | 11-13 · 14-17 |
| `LOGIC_CRITICAL` | Evaluating claims, sources, and reasoning quality | 11 | 11-13 · 14-17 |
| `LOGIC_STRATEGIC` | Multi-step planning accounting for others' responses | 11 | 11-13 · 14-17 |
| `LOGIC_METACOGNITION` | Monitoring own thinking accuracy and confidence | 12 | 11-13 · 14-17 |
| `LOGIC_FORMAL` | Formal logical structures (syllogisms, validity) | 13 | 11-13 · 14-17 |

---

## 2. Level → Band Mapping

```
Level 0 (min age 3)  → band '3-5'   — sub-skills: SORTING, PATTERNS, COMPARING
Level 1 (min age 5)  → band '5-7'   — + SEQUENCING
Level 2 (min age 8)  → band '8-10'  — + CLASSIFICATION, CONDITIONAL, PROBLEM_SOLVING, PERSPECTIVE_SHIFT, HYPOTHESIS, SYSTEMS, ARGUMENTATION
Level 3 (min age 11) → band '11-13' — + DEDUCTIVE, INDUCTIVE, CRITICAL, STRATEGIC
Level 4 (min age 14) → band '14-17' — + METACOGNITION (12+), FORMAL (13+)
```

---

## 3. Bloom Taxonomy Gates per Band

| Band | Allowed Bloom Levels | Typical cognitive operation |
|------|---------------------|---------------------------|
| 3-5 | REMEMBER, UNDERSTAND | Name, sort, describe what is different |
| 5-7 | + APPLY | Apply a rule to a new example; predict what comes next |
| 8-10 | + ANALYZE | Break apart a problem; trace cause chains |
| 11-13 | + EVALUATE | Judge the quality of reasoning; find counterexamples |
| 14-17 | + CREATE | Build proofs; design novel arguments; construct formal logic |

---

## 4. Competency Breakdown per Sub-Skill

### `LOGIC_SORTING` (ages 3+)
- Sort by one attribute (color, shape, size)
- Sort by two attributes simultaneously
- Identify the odd-one-out
- Describe the sorting rule

### `LOGIC_PATTERNS` (ages 3+)
- Complete an AB/ABC repeating pattern
- Identify the pattern rule
- Predict the next element beyond the visible sequence
- Find when a rule breaks down (edge case)

### `LOGIC_COMPARING` (ages 3+)
- More/less/equal across quantities
- Same/different across attributes
- Multi-dimensional comparison (bigger AND heavier)
- Irrelevance: identify attributes that don't matter for the comparison

### `LOGIC_SEQUENCING` (ages 4+)
- Temporal order (first, then, last)
- Dependency order (step B requires step A first)
- Recipe/procedure sequencing
- Detect a broken precondition

### `LOGIC_CAUSE_EFFECT` (ages 5+)
- Identify what caused an event
- Predict what will happen if X occurs
- Trace a multi-step causal chain
- Distinguish correlation from causation (older bands)

### `LOGIC_CLASSIFICATION` (ages 7+)
- Apply multi-rule classification
- Handle exceptions to a rule
- Identify overlapping categories
- Mutually exclusive vs inclusive criteria

### `LOGIC_CONDITIONAL` (ages 7+)
- Apply "if P then Q" to decide on Q given P
- Identify when a condition is not met
- Distinguish P→Q from Q→P (converse fallacy) — ages 11+
- Nested conditions (if A and B then C)

### `LOGIC_PROBLEM_SOLVING` (ages 7+)
- Name the problem clearly before acting
- Generate multiple possible solutions
- Evaluate solutions against constraints
- Optimise for the right objective

### `LOGIC_PERSPECTIVE_SHIFT` (ages 8+)
- Reason about what another person knows
- Distinguish between own and another's information state
- Explain differing conclusions from different information
- Bridge the information gap explicitly

### `LOGIC_HYPOTHESIS` (ages 8+)
- Form a testable prediction
- Identify disconfirming evidence
- Distinguish supporting from disconfirming evidence
- Evaluate unfalsifiable claims

### `LOGIC_SYSTEMS` (ages 8+)
- Identify components and their relationships
- Trace a chain reaction from a single change
- Identify reinforcing vs balancing feedback loops
- Predict second-order effects

### `LOGIC_ARGUMENTATION` (ages 9+)
- Identify claim, evidence, reasoning
- Evaluate evidence quality
- Construct a counter-argument
- Recognise logical fallacies

### `LOGIC_DEDUCTIVE` (ages 11+)
- Apply modus ponens (P→Q, P∴Q)
- Apply modus tollens (P→Q, ¬Q∴¬P)
- Follow valid syllogistic forms
- Distinguish deductive validity from truth

### `LOGIC_INDUCTIVE` (ages 11+)
- Generalise from a sample
- State the scope of a generalisation
- Identify a counterexample that disproves
- Assess sample size adequacy

### `LOGIC_CRITICAL` (ages 11+)
- Evaluate source credibility
- Distinguish fact from opinion
- Identify bias in framing
- Apply SIFT method (Stop, Investigate, Find, Trace)

### `LOGIC_STRATEGIC` (ages 11+)
- Plan multiple moves ahead
- Anticipate opponent/others' responses
- Work backwards from a desired outcome
- Identify dominant strategies

### `LOGIC_METACOGNITION` (ages 12+)
- Monitor own confidence vs accuracy
- Identify what you don't know
- Select appropriate thinking strategies
- Reflect on reasoning errors after the fact

### `LOGIC_FORMAL` (ages 13+)
- Propositional logic (AND, OR, NOT, →)
- Evaluate argument validity separately from truth
- Identify invalid forms (affirming the consequent, etc.)
- Distinguish syntactic validity from semantic truth

---

## 5. Content Coverage Audit (April 2026)

From `engine/levelAgeGating.ts` audit table. **Golden Rule: 5 per band minimum.**

| Sub-Skill | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 | Total | Status | Gap |
|---|---|---|---|---|---|---|---|---|
| LOGIC_SORTING | 3 | 1 | 0 | 0 | 0 | 4 | ⚠️ | 22 needed |
| LOGIC_PATTERNS | 1 | 3 | 0 | 0 | 0 | 4 | ⚠️ | 21 needed |
| LOGIC_COMPARING | 1 | 4 | 0 | 0 | 0 | 5 | ⚠️ | 20 needed |
| LOGIC_SEQUENCING | 2 | 2 | 0 | 0 | 0 | 4 | ⚠️ | 21 needed |
| LOGIC_CAUSE_EFFECT | N/A | 4 | 1 | 0 | 0 | 5 | ⚠️ | 14 needed |
| LOGIC_CLASSIFICATION | 2 | 2 | 0 | 0 | 0 | 4 | ⚠️ | 16 needed |
| LOGIC_CONDITIONAL | N/A | 0 | 0 | 0 | 0 | 0 | 🔴 SKELETON | 20 needed |
| LOGIC_PROBLEM_SOLVING | N/A | 0 | 2 | 0 | 0 | 2 | 🔴 SKELETON | 18 needed |
| LOGIC_PERSPECTIVE_SHIFT | N/A | N/A | 1 | 1 | 0 | 2 | 🔴 SKELETON | 13 needed |
| LOGIC_HYPOTHESIS | N/A | N/A | 0 | 1 | 0 | 1 | 🔴 SKELETON | 14 needed |
| LOGIC_SYSTEMS | N/A | N/A | 0 | 1 | 0 | 1 | 🔴 SKELETON | 14 needed |
| LOGIC_ARGUMENTATION | N/A | N/A | 0 | 0 | 0 | 0 | 🔴 SKELETON | 15 needed |
| LOGIC_DEDUCTIVE | N/A | N/A | N/A | 1 | 0 | 1 | 🔴 SKELETON | 9 needed |
| LOGIC_INDUCTIVE | N/A | N/A | N/A | 0 | 0 | 0 | 🔴 SKELETON | 10 needed |
| LOGIC_CRITICAL | N/A | N/A | N/A | 1 | 1 | 2 | 🔴 SKELETON | 8 needed |
| LOGIC_STRATEGIC | N/A | N/A | N/A | 1 | 0 | 1 | 🔴 SKELETON | 9 needed |
| LOGIC_METACOGNITION | N/A | N/A | N/A | 1 | 0 | 1 | 🔴 SKELETON | 9 needed |
| LOGIC_FORMAL | N/A | N/A | N/A | 0 | 1 | 1 | 🔴 SKELETON | 9 needed |
| **TOTAL** | | | | | | **~38** | | **~241 missing** |

**Target: ~305 questions. Current: ~38. Missing: ~241.**

---

## 6. Generation Priority Order (for AI content production)

Fill in this order:

**Tier 1 — Highest impact (no questions exist):**
1. `LOGIC_CONDITIONAL` — 5-7, 8-10, 11-13, 14-17 (20 needed)
2. `LOGIC_INDUCTIVE` — 11-13, 14-17 (10 needed)
3. `LOGIC_ARGUMENTATION` — 8-10, 11-13, 14-17 (15 needed)

**Tier 2 — Some coverage, major gaps:**
4. `LOGIC_PROBLEM_SOLVING` — 5-7, 11-13, 14-17 (16 more needed)
5. `LOGIC_PERSPECTIVE_SHIFT` — 8-10, 14-17 (11 more needed)
6. `LOGIC_HYPOTHESIS` — 8-10, 14-17 (13 more needed)
7. `LOGIC_SYSTEMS` — 8-10, 14-17 (13 more needed)

**Tier 3 — Upper bands with skeleton content:**
8. `LOGIC_DEDUCTIVE` — 14-17 (8 more needed)
9. `LOGIC_CRITICAL` — both bands (6 more needed)
10. `LOGIC_STRATEGIC` — 14-17 (8 more needed)
11. `LOGIC_METACOGNITION` — 14-17 (8 more needed)
12. `LOGIC_FORMAL` — 11-13 (8 more needed)

**Tier 4 — Consolidate existing:**
13. `LOGIC_SORTING` — all 5 bands (22 more needed)
14. `LOGIC_PATTERNS` — all 5 bands (21 more needed)
15. `LOGIC_SEQUENCING` — all 5 bands (21 more needed)
16. `LOGIC_COMPARING` — 8-10+  (20 more needed)
17. `LOGIC_CLASSIFICATION` — 8-10+ (16 more needed)
18. `LOGIC_CAUSE_EFFECT` — 11-13, 14-17 (10 more needed)

---

## 7. Data File Ownership by Sub-Skill

| Sub-Skill | Primary data file | Secondary |
|---|---|---|
| LOGIC_SORTING | `sortingQuestions.ts` | `puzzlesAge3to5.ts` |
| LOGIC_PATTERNS | `puzzlesAge3to5.ts` | `puzzlesAge5to7.ts` |
| LOGIC_COMPARING | `puzzlesAge3to5.ts` | `puzzlesAge5to7.ts` |
| LOGIC_SEQUENCING | `sequencingQuestions.ts` | `puzzlesAge3to5.ts` |
| LOGIC_CAUSE_EFFECT | `puzzlesAge5to7.ts` | `scenariosAge8to10.ts` |
| LOGIC_CLASSIFICATION | `puzzlesAge3to5.ts` | `puzzlesAge5to7.ts` |
| LOGIC_CONDITIONAL | `conditionalQuestions.ts` | — |
| LOGIC_PROBLEM_SOLVING | `scenariosAge8to10.ts` | — |
| LOGIC_PERSPECTIVE_SHIFT | `perspectiveShiftQuestions.ts` | — |
| LOGIC_HYPOTHESIS | `hypothesisQuestions.ts` | — |
| LOGIC_SYSTEMS | `systemsThinkingQuestions.ts` | — |
| LOGIC_ARGUMENTATION | `argumentationQuestions.ts` | — |
| LOGIC_DEDUCTIVE | `advancedReasoningQuestions.ts` | `scenarios14to17_advanced.ts` |
| LOGIC_INDUCTIVE | `inductiveQuestions.ts` | — |
| LOGIC_CRITICAL | `advancedReasoningQuestions.ts` | — |
| LOGIC_STRATEGIC | `advancedReasoningQuestions.ts` | `scenarios14to17_advanced.ts` |
| LOGIC_METACOGNITION | `metacognitionQuestions.ts` | — |
| LOGIC_FORMAL | `formalLogicQuestions.ts` | — |

