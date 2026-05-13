# 05 — Pedagogy Engine

## Purpose

The pedagogy engine turns child-development principles into executable constraints. It protects children from cognitive overload, shame-based feedback, inappropriate abstraction, and unsafe acceleration.

## Ownership Boundaries

**Owns:** age-band gating, Bloom gates, ZPD policy, session sequencing, question-set continuity, mastery progression, adaptive strategy precedence, reflection gates.

**Does not own:** UI styling, persistence adapters, AI prompt wording, tenant billing policy.

## Core Doctrine

Every learning experience is reviewed through three lenses:

1. **Teacher:** scaffold concrete to abstract; never skip steps.
2. **Child Psychologist:** protect emotional safety; feedback describes consequences, not identity failure.
3. **Brain Trainer:** manage cognitive load; provide spaced exposure and pattern variety.

## Age and Bloom Gates

| Age Band | Allowed Bloom Levels | Choice Limit |
|----------|----------------------|--------------|
| 3-5 | REMEMBER, UNDERSTAND | max 3 |
| 5-7 | + APPLY | max 4 |
| 8-10 | + ANALYZE | max 6 |
| 11-13 | + EVALUATE | max 6 |
| 14-17 | + CREATE | max 6 |

No module may exceed these limits without a documented pedagogy ADR.

## Adaptive Decision Precedence

```text
Safety / Age Gate
  -> Compliance Gate
  -> Question Set Continuity
  -> Spaced Repetition
  -> Weakness Focus
  -> Coverage Breadth
  -> ZPD Difficulty
  -> Randomization within allowed pool
```

AI does not override this sequence.

## Session Engine Rules

- Resume from last active set.
- Never repeat completed questions unless a spacing review explicitly schedules them.
- Prefer breadth across sub-skills before depth drilling.
- Session length must match age band and attention span.
- Reflection gates must be supportive, not punitive.

## QualityRank Rule

`isCorrect: boolean` is forbidden. Choices use `qualityRank: 0 | 1 | 2 | 3` to represent decision quality and consequence richness.

## Future Scalability

- Institutional deployments need curriculum mapping without weakening core age gates.
- Adaptive engines may become predictive, but deterministic constraints remain first.
- Aggregate learning analytics may improve sequencing, but individual child safety remains local and explainable.

## Anti-Patterns

- Faster/harder content because a child clicked quickly once.
- Reflection presented as punishment.
- Using scores, stars, or XP as learning motivation.
- Bloom levels inferred implicitly instead of declared in content.
- Questions without `subSkill`, `competencyId`, `bloomLevel`, and `ageBand`.

## Governance Rules

- New sub-skills must exist in `doc/skill-taxonomy.master.json`.
- New module content must pass compliance tests.
- Any adaptive strategy change requires tests across age bands.
- Pedagogy constraints are product blockers, not recommendations.

