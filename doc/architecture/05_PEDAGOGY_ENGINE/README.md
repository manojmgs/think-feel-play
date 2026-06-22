# 05 — Pedagogy Engine

## Purpose

The pedagogy engine turns child-development, cognitive-development, emotional-safety, and learning-science principles into executable product constraints.

Its purpose is to protect children from:

- cognitive overload,
- shame-based feedback,
- inappropriate abstraction,
- unsafe acceleration,
- over-scoring,
- non-age-appropriate choices,
- and unsupported adaptive jumps.

The pedagogy engine is a **product safety system**, not just a scoring engine.

---

## Ownership Boundaries

**Owns:**

- age-band gating,
- Bloom gates,
- ZPD policy,
- session sequencing,
- regulation anchors,
- question-set continuity,
- mastery progression,
- adaptive strategy precedence,
- reflection gates,
- feedback quality rules,
- module eligibility,
- session length by age band,
- clinical/pedagogical compliance rules for child-facing learning.

**Does not own:**

- UI styling,
- persistence adapters,
- Supabase schema ownership,
- AI prompt wording,
- tenant billing policy,
- route guards,
- parent PIN/auth logic.

---

## Core Doctrine

Every learning experience is reviewed through three lenses:

1. **Teacher**  
   Scaffold concrete to abstract. Never skip developmental steps.

2. **Child Psychologist**  
   Protect emotional safety. Feedback describes choices, consequences, and strategies — never identity failure.

3. **Brain Trainer**  
   Manage cognitive load. Provide spaced exposure, pattern variety, and appropriately challenging repetition.

---

## Clinical Rule — Regulate Before Relate

Every child-facing session starts with a regulation anchor.

```text
REGULATE → CONNECT → CHALLENGE → REFLECT
```

This applies to:

- first session,
- returning child sessions,
- demo sessions,
- parent-started child sessions,
- teacher/class sessions where the child is playing individually.

### Hard Rules

- No child session may skip the regulation anchor.
- No timeout may bypass the regulation anchor.
- `onComplete` is the only valid exit.
- Regulation result may influence question proximity/difficulty, but must not shame the child.

---

## Age Bands

PequeMente uses five child age bands:

| Age Band | Product Label | Core UX Principle |
|---|---|---|
| 3–5 | Tiny Explorers | Visual, audio-led, concrete, minimal choices |
| 5–7 | Early Explorers | Visual + simple cause/effect, short sessions |
| 8–10 | Young Thinkers | Concrete scenarios, early strategy reflection |
| 11–13 | Preteens | More complex trade-offs, self-analysis support |
| 14–17 | Teens | Values, ethics, long-horizon consequences, privacy-aware |

Age band is a hard pedagogy constraint. No tenant, parent, teacher, or AI adaptation may weaken child-safety minimums.

---

## Age and Bloom Gates

| Age Band | Allowed Bloom Levels | Choice Limit | CREATE Allowed? |
|---|---|---:|---:|
| 3–5 | REMEMBER, UNDERSTAND | max 2–3 | No |
| 5–7 | REMEMBER, UNDERSTAND, APPLY | max 3–4 | No |
| 8–10 | REMEMBER, UNDERSTAND, APPLY, ANALYZE | max 3–6 | No |
| 11–13 | REMEMBER, UNDERSTAND, APPLY, ANALYZE, EVALUATE | max 4–6 | No |
| 14–17 | REMEMBER, UNDERSTAND, APPLY, ANALYZE, EVALUATE, CREATE | max 4–6 | Yes |

### Hard Rule

```text
NEVER serve CREATE to anyone under age band 14–17.
```

No module may exceed these limits without a documented pedagogy ADR and clinical/product review.

---

## Session Arc

All child sessions follow the universal arc:

```text
REGULATE → CONNECT → CHALLENGE → REFLECT
```

### First Child Session

The first child session should be intentionally small and confidence-preserving:

```text
Q1: Regulation / mindfulness anchor
Q2: Core learning question at lowest eligible Bloom
Q3: Reflection moment
```

### Returning Sessions

Returning sessions may expand based on age band and progress, but must still start with regulation.

---

## Age-Banded Session Length

| Age Band | Default Max Session | Notes |
|---|---:|---|
| 3–5 | 3 questions | 3–7 minutes, audio/visual-led |
| 5–7 | 4 questions | short cause/effect flow |
| 8–10 | 5 questions | strategy reflection allowed |
| 11–13 | 6 questions | multi-step reasoning allowed |
| 14–17 | 6 questions | long-horizon reflection allowed |

Session length must match attention span and emotional load. Longer sessions require product and pedagogy approval.

---

## Adaptive Decision Precedence

AI or adaptive logic does not override deterministic safety constraints.

```text
Safety / Age Gate
  → Compliance Gate
  → Consent / Privacy Gate
  → Regulation State
  → Question Set Continuity
  → Spaced Repetition
  → Weakness Focus
  → Coverage Breadth
  → ZPD Difficulty
  → Randomization within allowed pool
```

### Rule

```text
AI may rank within the allowed pool.
AI may not expand the allowed pool.
```

---

## Session Engine Rules

- Resume from last active set.
- Never repeat completed questions unless a spacing review explicitly schedules them.
- Prefer breadth across sub-skills before depth drilling.
- Session length must match age band and attention span.
- Reflection gates must be supportive, not punitive.
- A child struggling should receive scaffolding, not harder questions.
- A fast click should never automatically accelerate difficulty.
- Content must preserve question-set continuity unless a safety/compliance gate intervenes.

---

## QualityRank Rule

`isCorrect: boolean` is forbidden for child-facing pedagogy decisions.

Choices must use:

```typescript
qualityRank: 0 | 1 | 2 | 3
```

### Meaning

| qualityRank | Meaning |
|---:|---|
| 0 | unsafe/unhelpful/least constructive choice |
| 1 | partially helpful but limited choice |
| 2 | helpful, age-appropriate choice |
| 3 | rich, reflective, highly constructive choice |

QualityRank describes **decision quality and consequence richness**, not child worth or identity.

### Product Gap Rule

If a module still returns only `isCorrect: boolean`, it is **not at product pedagogy standard**.

It must be marked as:

```text
Known product gap — requires pedagogy upgrade
```

not treated as a test bug.

---

## Feedback Language Rules

Feedback must be warm, specific, and non-shaming.

### Allowed

- “That choice helps because…”
- “This could make the other person feel…”
- “Another way to think about this is…”
- “Let’s look at what changed.”
- “This is a tricky one.”

### Forbidden

- “Wrong.”
- “Bad choice.”
- “You failed.”
- “You are not good at this.”
- Public comparison to other children.
- Downward arrows for struggling children in parent-facing simple views.

Feedback describes:

```text
choice → consequence → strategy
```

never:

```text
child → label → judgment
```

---

## Reflection Gates

Reflection gates activate when a child needs support, not punishment.

Reflection may include:

- retry with scaffold,
- micro-lesson,
- alternative prompt,
- slower pacing,
- regulation reset,
- parent/teacher-friendly conversation starter.

Reflection must not:

- shame the child,
- block progress indefinitely,
- use punishment language,
- expose clinical labels to the child,
- present failure as identity.

---

## Module Character Rules

Each module may have a character/world, but characters must follow pedagogy rules.

### Character Rules

- Character world only grows or pauses; it never visually regresses.
- Character reacts with warmth, not judgment.
- Character never says “wrong”.
- Character never compares the child to other children.
- Character language adapts by age band.
- Ages 3–7 may require audio/TTS support depending on the step.

---

## Module Eligibility Rules

Each module must declare:

- minimum age band,
- maximum Bloom level,
- required regulation behavior,
- skill taxonomy mappings,
- whether seasonal availability applies,
- whether the module is selected for the child/class.

A module cannot be served unless all eligibility gates pass.

---

## Content Metadata Requirements

Every question must declare:

```text
questionId
moduleId
subSkill
competencyId
bloomLevel
ageBand
qualityRank per answer choice
scenario/proximity metadata where applicable
reflection metadata where applicable
```

Questions without required metadata are non-compliant.

---

## Skill Taxonomy Rules

- New sub-skills must exist in `doc/skill-taxonomy.master.json`.
- Content must reference canonical taxonomy IDs.
- AI-generated or author-created content must validate against the taxonomy.
- Taxonomy changes require migration/compatibility review.

---

## Teacher and Tenant Constraints

Institutional deployments may add curriculum mapping, classroom views, evidence export, or tenant policy overlays.

They may not weaken:

- age gates,
- Bloom gates,
- child safety minimums,
- privacy protections,
- regulation anchor requirements,
- consent requirements,
- reflection safety rules.

Teacher-created/custom content must pass the same pedagogy compliance checks as platform content.

---

## AI Boundaries

AI may assist with:

- drafting content,
- suggesting scaffolds,
- summarizing parent/teacher insights,
- ranking allowed question candidates,
- generating conversation starters if consent allows.

AI may not:

- override age/Bloom gates,
- create child-facing judgment labels,
- expose clinical labels to the child,
- bypass taxonomy validation,
- bypass consent or AI insights opt-in,
- invent progress not supported by session data,
- decide that a child should receive harder content based only on speed.

---

## Parent-Facing Insight Rules

Parent-facing insights must be:

- specific,
- based on actual answers or session patterns,
- non-diagnostic,
- supportive,
- actionable.

Parent-facing insights must not:

- label the child clinically,
- overclaim based on one session,
- use fear language,
- present struggle as regression,
- expose teen-private details when privacy settings restrict visibility.

---

## Teen Privacy Interaction

For older children/teens, pedagogy and privacy must work together.

- Ages 15+ may have a visibility/privacy toggle.
- Parent-facing insight level must respect that visibility choice.
- Pedagogy engine may still store learning state under the parent-owned child profile.
- Privacy changes affect what parent sees, not whether the child receives safe scaffolding.

---

## Future Scalability

- Institutional deployments need curriculum mapping without weakening core age gates.
- Adaptive engines may become predictive, but deterministic constraints remain first.
- Aggregate learning analytics may improve sequencing, but individual child safety remains local and explainable.
- AI-generated content may expand authoring capacity, but compliance validation remains deterministic.

---

## Anti-Patterns

- Faster/harder content because a child clicked quickly once.
- Reflection presented as punishment.
- Using scores, stars, or XP as primary learning motivation.
- Bloom levels inferred implicitly instead of declared in content.
- Questions without `subSkill`, `competencyId`, `bloomLevel`, `ageBand`, and `qualityRank`.
- Serving CREATE to children under age band 14–17.
- Skipping regulation anchor.
- Using `isCorrect` as the only evaluation signal.
- Character/world regression when a child struggles.
- Parent insight overclaiming from a single answer.
- Tenant policy weakening child safety gates.

---

## Governance Rules

- New sub-skills must exist in `doc/skill-taxonomy.master.json`.
- New module content must pass compliance tests.
- Any adaptive strategy change requires tests across age bands.
- Pedagogy constraints are product blockers, not recommendations.
- Any module using boolean-only correctness requires a product-gap backlog item.
- Any change to age/Bloom gates requires a pedagogy ADR.
- Any teacher/custom-content pathway requires compliance validation before release.
- Any AI-assisted content workflow requires deterministic validation before child exposure.

---

## Current Known Gaps — June 2026

The following product/pedagogy gaps are known:

1. Some modules may still use binary `isCorrect` evaluation and require upgrade to `qualityRank`.
2. Clock-master pedagogy compliance is pending product/pedagogy review if it still returns boolean correctness only.
3. Language Bee is a high-priority module and must be tested end-to-end for each persona.
4. Compliance tests should remain the contract; failing tests may represent real product gaps, not stale tests.
