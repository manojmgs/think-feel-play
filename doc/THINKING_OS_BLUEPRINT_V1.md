# THINKING OS — 4-Pillar Blueprint v1.0

**Status:** Draft for review
**Date:** April 24, 2026
**Owner:** Product / Pedagogy
**Supersedes:** None (additive — extends existing EQ + LOGIC taxonomies)
**Related:**
- `doc/CANONICAL_SKILLS_ARCHITECTURE.md` (skill taxonomy master)
- `doc/BLOOM_TAXONOMY_LAYER.md` (vertical depth axis — competencies + Bloom levels per sub-skill, P0)
- `.github/MODULE_BIBLE.md` (module law)
- `doc/PEDAGOGY_REFERENCE.md` (non-negotiable pedagogy)
- `doc/AGE_COGNITIVE_PROFILES.md` (cognitive limits)
- `doc/UNIFIED_SESSION_ARCHITECTURE.md` (session engine)

---

## 0. Purpose

The current platform covers **EQ (Think-Feel)** and **LOGIC (Logic Detectives)** — two of the four "brains" needed for a complete Thinking OS. This blueprint adds **CREATIVITY** and **EXECUTION** as first-class pillars, strengthens **COMMUNICATION** as a cross-pillar capability, and defines the game-mechanic, scoring, and product layers required to ship.

Pedagogy rules (no scores to child, identity-first language, age cognitive limits) apply unchanged.

> **Hierarchy as of v1.3:** `Pillar → Sub-skill → Competency → Bloom Level → Question`.
> Pillar = which brain. Sub-skill = which muscle. Competency = which movement.
> Bloom level = how deep the rep goes. Every authored question declares all four.
> Full spec: `doc/BLOOM_TAXONOMY_LAYER.md`.

---

## 1. Final System Architecture — 4 Pillars

| Pillar | Tagline | Mode | Status |
|---|---|---|---|
| EQ — Feel & Relate | "I understand myself and others" | Think & Feel | ✅ existing (10 sub-skills) |
| LOGIC — Think & Solve | "I figure things out" | Logic Detectives | ✅ existing (17 sub-skills) |
| CREATIVITY — Explore & Generate | "I see what others don't" | Creative Lab | 🆕 new (6 sub-skills) |
| EXECUTION — Plan & Finish | "I make it happen" | Focus Arena | 🆕 new (7 sub-skills) |

Mindfulness remains the universal Q1 anchor across ALL pillars.

### 1A. CREATIVITY (new)

`CREATIVITY` | Color `#F59E0B` | Icon 💡 | minAge 3

| Sub-skill ID | Name | minAge | Real-world behavior |
|---|---|---|---|
| `CREATE_DIVERGENT` | Divergent Thinking | 3 | Generates many ideas from one prompt |
| `CREATE_REFRAMING` | Reframing & Perspective Flips | 6 | Sees the same fact 3 ways |
| `CREATE_COMBINATION` | Combinatorial Imagination | 5 | Mashes unrelated things into new ones |
| `CREATE_QUESTIONING` | Question Generation | 4 | Asks better questions, not better answers |
| `CREATE_NARRATIVE` | Storytelling & World-Building | 4 | Builds coherent imaginary worlds |
| `CREATE_AESTHETIC` | Aesthetic Sense & Iteration | 7 | Revises rather than restarts |

Theory base: Guilford divergent-thinking model + Torrance Tests of Creative Thinking (fluency, flexibility, originality, elaboration).

### 1B. EXECUTION (new)

`EXEC` | Color `#10B981` | Icon 🎯 | minAge 4

| Sub-skill ID | Name | minAge | Real-world behavior |
|---|---|---|---|
| `EXEC_INITIATION` | Task Initiation | 4 | Starts within 60s; beats blank-page paralysis |
| `EXEC_PLANNING` | Planning & Sequencing | 6 | Breaks goals into steps; estimates time |
| `EXEC_FOCUS` | Sustained Attention | 5 | Stays on task 5–25 min by age |
| `EXEC_INHIBITION` | Impulse Inhibition | 4 | Stops automatic answer for the right one |
| `EXEC_FLEXIBILITY` | Cognitive Flexibility | 6 | Switches rules; doesn't perseverate |
| `EXEC_COMPLETION` | Follow-Through & Closure | 5 | Tolerates the boring 80%; ships |
| `EXEC_TIME_MGMT` | Time Awareness & Pacing | 8 | Allocates, monitors, adjusts |

Theory base: Diamond/Miyake EF model (inhibition, working memory, flexibility) + Barkley self-regulation framework.

### 1C. COMMUNICATION (cross-pillar, not a 5th pillar)

| Pillar | Sub-skill | Notes |
|---|---|---|
| EQ | `EQ_SOCIAL_SKILLS` (extend) | Add I-statements, active listening, repair |
| CREATIVITY | `CREATE_NARRATIVE` (new) | Storytelling, voice, audience awareness |
| LOGIC | `LOGIC_ARGUMENTATION` (new, minAge 9) | Claim → evidence → warrant |
| EXECUTION | `EXEC_PRESENTATION` (new, minAge 8) | Show your work; demo days |

`LOGIC_ARGUMENTATION` slots between `LOGIC_PERSPECTIVE_SHIFT` and `LOGIC_CRITICAL`.

---

## 2. Age-Band Skill Progression

| Age Band | Creativity | Execution | Logic | EQ |
|---|---|---|---|---|
| 3–5 | Pretend play; "what else?"; AB story patterns | Start a 1-step task on cue; sit-and-finish 3 min; freeze cues | Sort by 1 rule; AB patterns; sequence 3 steps | Name 4 emotions; belly-breathing; share toys |
| 6–8 | Combine 2 ideas; "why" + "what if"; 3-act story | Plan 3 steps; focus 8–12 min; switch rule on cue; finish 1-week project | Cause-effect; 2-rule classify; if-then | Mixed feelings; perspective-take; conflict repair |
| 9–12 | Reframe; brainstorm 10+ options; iterate on critique | Self-initiate; plan 5 steps + estimate time; focus 20 min; flexibility under change | Hypothesis; systems; perspective-shift; argumentation | Empathy across difference; fairness vs equality; growth mindset |
| 13–17 | Aesthetic judgment; cross-domain synthesis; question quality > answer quality | Multi-week projects; backward planning; recover from missed milestones | Deductive, inductive, critical, formal; metacognition | Identity, values, consent, advocacy, mental health |

Cross-band rule: every skill scaffolds Concrete → Relational → Abstract. Never skip a tier.

---

## 3. Game Design Mapping

### Creativity
| Sub-skill | Game | Mode |
|---|---|---|
| `CREATE_DIVERGENT` | "10 Uses Challenge", "Idea Storm" | Creative |
| `CREATE_REFRAMING` | "Flip the Story", "Same Photo, 3 Captions" | Creative + Logic |
| `CREATE_COMBINATION` | "Mashup Maker", "What If Animals Built Cities?" | Creative |
| `CREATE_QUESTIONING` | "5 Whys", "Question Ladder" | Creative + Logic |
| `CREATE_NARRATIVE` | "Story Dice", "Build-a-World" | Creative + Execution |
| `CREATE_AESTHETIC` | "V1 → V2 → V3", "Critique & Iterate" | Hybrid |

### Execution
| Sub-skill | Game | Mode |
|---|---|---|
| `EXEC_INITIATION` | "60-Second Start", "First Brick" | Execution |
| `EXEC_PLANNING` | "Quest Builder", "Backwards from Friday" | Execution + Logic |
| `EXEC_FOCUS` | "Focus Arena", "Pomodoro Pup" | Execution |
| `EXEC_INHIBITION` | "Stop! Go!" (Stroop), "Don't Press the Red Button" | Execution |
| `EXEC_FLEXIBILITY` | "Rule Switch", "Plan B" | Execution + Logic |
| `EXEC_COMPLETION` | "Finisher Streak", "Ship It" | Execution |
| `EXEC_TIME_MGMT` | "Time Budget", "Pace Yourself" | Execution |

### Logic (additions)
| Sub-skill | Game | Mode |
|---|---|---|
| `LOGIC_ARGUMENTATION` (new) | "Two-Sides Court", "Claim-Evidence-Warrant" cards | Logic + Creative |

### EQ (additions)
| Sub-skill | Game | Mode |
|---|---|---|
| `EQ_SOCIAL_SKILLS` (extend) | "Chat Simulator" (I-statement replies) | EQ + Logic |

---

## 4. Mode Integration System (3-Mode Loop)

```
[CREATIVE]  →  [LOGIC]  →  [EXECUTION]
Generate       Evaluate     Ship
```

### Example Flow 1 — "Help Bear Cross the River" (6–8)
1. Creative (3 min): brainstorm 5 ways across.
2. Logic (3 min): pick best given materials, justify.
3. Execution (4 min): 4-step drag-drop build, time-boxed; must complete to ship.

Score = Creativity (5 ideas) + Logic (correct + reasoned) + Execution (finished in time).

### Example Flow 2 — "Class Bake Sale" (9–12)
1. Creative: 10 fundraising ideas.
2. Logic: score on cost/time/feasibility, pick 2, justify.
3. Execution: 5-day plan with roles + Plan B; multi-session quest (3 × 10 min) with non-repetition.

### Example Flow 3 — "Design a New School Rule" (13–17)
1. Creative: reframe a real problem 3 ways; 5 candidate rules.
2. Logic: argue both sides; identify systemic effects; pick strongest.
3. Execution: 1-page proposal, multi-day, V1→V2→V3, ships as shareable artifact.

---

## 5. Scoring System

> **Pedagogy constraint preserved:** child sees identity-based feedback, never points/ranks. Scores are internal telemetry for Adaptive Engine + Parent Dashboard.

### Three internal score dimensions

```ts
interface ChallengeScore {
  creativityScore: { fluency: number; flexibility: number; originality: number; elaboration: number };
  logicScore:      { accuracy: number; reasoningDepth: number; perspectiveBreadth: number };
  executionScore:  { initiationLatencyMs: number; focusDurationMs: number; completion: 0|1; pacingDelta: number };
}
```

### Calculation

| Dimension | Deterministic | AI-evaluated (open-ended) |
|---|---|---|
| Fluency | `count(ideas)` | n/a |
| Flexibility | distinct categories via embedding clusters | LLM tags categories |
| Originality | `1 - cos_sim(corpus_mean)` | LLM novelty 0–3 |
| Elaboration | tokens/sentences threshold | LLM detail 0–3 |
| Accuracy | qualityRank == 0 ratio | n/a |
| Reasoning Depth | scaffold tier reached | LLM "because" chain |
| Perspective Breadth | distinct stances offered | LLM stance diversity |
| Initiation Latency | ms prompt → first action | n/a |
| Focus Duration | active foreground + distractor-resist | n/a |
| Completion | binary on shipped | n/a |
| Pacing Delta | actual − estimated | n/a |

### AI evaluation pipeline (creativity)

1. Child submits text/voice (STT for ages 8+ only — MODULE_BIBLE).
2. Adapter calls LLM with **age-banded rubric** as system prompt.
3. Returns Zod-validated `{score, reasoning, banned_word_check}`.
4. Always paired with deterministic floor → graceful degradation on network failure.
5. Privacy: server-side, anonymized, gated by `IAuthPort`.

### Rolling composite

```
ThinkingOS Profile = {
  creativityIndex: 0.4*originality + 0.3*flexibility + 0.2*fluency + 0.1*elaboration,
  logicIndex:      0.4*accuracy + 0.4*depth + 0.2*breadth,
  executionIndex:  0.5*completion + 0.3*focus + 0.2*initiation,
  eqIndex:         (existing think-feel score)
}
```

Parent dashboard shows growth bars + qualitative notes — never percentile ranks.

---

## 6. Gap Analysis

| Gap | Resolution | Status |
|---|---|---|
| Divergent thinking | `CREATE_DIVERGENT` | ✅ |
| Reframing | `CREATE_REFRAMING` | ✅ |
| Task initiation | `EXEC_INITIATION` | ✅ |
| Completion behavior | `EXEC_COMPLETION` | ✅ |
| Communication | `EQ_SOCIAL_SKILLS` + `LOGIC_ARGUMENTATION` + `CREATE_NARRATIVE` + `EXEC_PRESENTATION` | ✅ |
| Better questions | `CREATE_QUESTIONING` | ✅ |
| Pattern recognition | `LOGIC_PATTERNS` (existing) | ✅ |
| Cognitive flexibility | `EXEC_FLEXIBILITY` | ✅ |
| Impulse control | `EXEC_INHIBITION` | ✅ |

### Phase 2 (tracked, not v1 — YAGNI)
- `EXEC_EMBODIED` — kinesthetic / mindful movement
- `LOGIC_QUANTITATIVE` — financial reasoning, expected value
- Strengthen `LOGIC_CRITICAL` topics with deepfake / source-provenance
- `EQ_COLLABORATION` — synchronous co-op

---

## 7. Product Layer

### Module map

| Module | Pillar | Status | Path |
|---|---|---|---|
| Think-Feel | EQ | existing | `apps/web/src/components/game/think-feel` |
| Logic Detectives | LOGIC | existing | `apps/web/src/components/game/logic-detectives` |
| Creative Lab 💡 | CREATIVITY | new | `apps/web/src/components/game/creative-lab` |
| Focus Arena 🎯 | EXECUTION | new | `apps/web/src/components/game/focus-arena` |
| Quest Builder | Hybrid | new | `apps/web/src/components/game/quest-builder` |

All new modules follow MODULE_BIBLE.md and Clock Master patterns.

### Daily 15-min routine

```
2 min — Mindfulness (Q1 anchor)
3 min — EQ (Think-Feel)
3 min — Logic (Logic Detectives)
3 min — Creative spark (Creative Lab)
4 min — Execution mini-quest (Focus Arena or active Quest)
```

`AdaptiveEngine.decide()` extended to return `{pillar, subSkill, setId}` (single touchpoint, OCP-preserved).

### Identity-first progression (no XP/badges/leaderboards)

| Tier | Trigger | Identity |
|---|---|---|
| Seedling | First session in a pillar | "You ARE a curious starter" |
| Sprout | 5 sessions, 1 sub-skill mastered | "You ARE a careful thinker" |
| Branch | All 4 pillars touched, 1 quest end-to-end | "You ARE a 4-brain explorer" |
| Tree | 3 quests shipped, 80% completion | "You ARE a finisher" |
| Forest | Mentors a peer feature | "You ARE a guide" |

Visualised as a growing tree.

### Parent dashboard additions
- 4-pillar radar chart
- "Started but didn't finish" counter (EF red flag)
- "Ideas generated this week"
- Suggested next focus

---

## 8. Architecture Compliance

| Concern | Resolution |
|---|---|
| Pedagogy | qualityRank everywhere; identity feedback; no points to child |
| MODULE_BIBLE | 5 sets/sub-skill/age-band; LocalizedString (en/hi/es); reflection gate |
| DI / Ports | New port `ICreativityEvaluator` (LLM eval) → adapter in `apps/api/src/infra/` |
| AdaptiveEngine | Extended return shape (pillar) — algorithm change in decision logic requires premium-model approval per `.github/copilot-instructions.md` |
| Schema | New tables `creativity_responses`, `execution_metrics`; Knex migrations; 3NF; FK indexed |
| Testing | Each new module ships 6 mandatory test files (engine, ageBand, stateTransitions.integration, content.compliance, pedagogyRules.compliance, questionSetContinuity.integration) |
| i18n | `tField()` + `tUI()`; en/hi/es from day one |
| Docs | This file + per-module docs to follow Clock Master template; update `doc/INDEX.md` and `doc/CANONICAL_SKILLS_ARCHITECTURE.md` when ratified |

---

## 9. Ratification Checklist (Before Implementation)

- [ ] Pedagogy lead sign-off on Creativity + Execution sub-skills
- [ ] Add new sub-skills to `doc/skill-taxonomy.master.json` and `doc/SKILL_TAXONOMY_MASTER_CONFIG.ts`
- [ ] Add new pillars to `doc/CANONICAL_SKILLS_ARCHITECTURE.md`
- [ ] Update `doc/INDEX.md` with this blueprint and forthcoming module docs
- [ ] Confirm `AdaptiveEngine` extension scope (premium-model task — explicit approval required)
- [ ] Author per-module docs (Creative Lab, Focus Arena, Quest Builder) using Clock Master template
- [ ] Author build prompts mirroring `doc/THINK_FEEL_BUILD_PROMPT.md`
- [ ] Confirm scoring AI evaluation privacy review

---

*End of blueprint v1.0.*

