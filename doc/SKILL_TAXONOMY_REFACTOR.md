# Skill Taxonomy Architecture

**Status:** Active (April 2026)  
**Version:** 1.1  
**Canonical data source:** `doc/skill-taxonomy.master.json`

---

## Overview

The skill taxonomy defines every pillar and sub-skill on the platform. It is generated from a master JSON source and consumed at runtime via the `@pequemente/config/skills` package.

---

## File Map (before and after refactor)

### Before (6 files — DRY violation)

| File | Problem |
|------|---------|
| `packages/config/src/skillTaxonomy.ts` | Manually written; clock-focused only |
| `apps/web/src/config/skillTaxonomy.runtime.ts` | Auto-gen v1.0 — **STALE** (now tombstone) |
| `src/config/skillTaxonomy.runtime.ts` | Auto-gen v1.1 — right data, wrong location (now tombstone) |
| `apps/web/src/config/skillTaxonomyRuntime.ts` | Thin wrapper — pointed at stale v1.0 |
| `apps/web/src/config/skillRegistry.ts` | Partial dup of IDs — 0 active importers (now tombstone) |
| `apps/web/src/config/skillsConfig.ts` | 1216 lines — reimplemented IDs independently |

### After (single source of truth)

```
packages/config/src/skills/
├── runtime.ts       ← AUTO-GENERATED data blob (v1.1). Generator must target this path.
├── ids.ts           ← Const maps: EQ_SUB_SKILLS, LOGIC_SUB_SKILLS, MAIN_SKILLS, etc.
├── accessors.ts     ← Pure query functions: getPillar(), getSubSkill(), isValidSubSkillId()
└── index.ts         ← Public barrel (IDs + accessors; runtime is internal)

apps/web/src/config/
├── skillsConfig.ts        ← SLIM: imports IDs from package, keeps only UI metadata
├── skillTaxonomyRuntime.ts← Façade re-export shim (backward compat → package)
├── skillTaxonomy.runtime.ts← TOMBSTONE (was stale v1.0)
├── skillTaxonomy.ts       ← TOMBSTONE (was empty stub)
└── skillRegistry.ts       ← TOMBSTONE (was 0-importer partial dup)
```

---

## Import Rules

| Need | Import from |
|------|-------------|
| Sub-skill ID constants (EQ_SUB_SKILLS, etc.) | `@pequemente/config/skills` |
| TypeScript types (EQSubSkillId, SubSkillId, etc.) | `@pequemente/config/skills` |
| Accessor functions (getSubSkill, isValidSubSkillId) | `@pequemente/config/skills` |
| UI metadata (display names, icons, competencies) | `@/config/skillsConfig` |
| AgeBand type + getAgeBandFromAge | `@pequemente/config/ageBands` |
| Clock/time skill IDs | `@pequemente/config` (CLOCK_SKILLS) |

**NEVER define sub-skill IDs in any file outside `@pequemente/config/skills/ids.ts`.**

---

## Taxonomy Summary (v1.1)

### Pillars (6 total)

| Pillar | Tier | Min Age | Game Mode | Sub-Skills |
|--------|------|---------|-----------|------------|
| EQ | free | 3 | Think & Feel | 10 |
| LOGIC | free | 3 | Logic Detectives | 17 |
| FIN | premium | 3 | Money Matters | 8 |
| LIFE | premium | 3 | Real World | 8 |
| TECH | premium | 5 | Tech Detectives | 8 |
| CIVIC | premium | 3 | Community Builder | 8 |

### LOGIC v1.1 Additions (3 new sub-skills)

These were missing from v1.0 and were added in v1.1 (April 21, 2026):

| Sub-Skill ID | Name | Min Age | Notes |
|-------------|------|---------|-------|
| `LOGIC_SORTING` | Sorting | 3 | Entry-point to all logic (prerequisite to CLASSIFICATION) |
| `LOGIC_SEQUENCING` | Sequencing | 4 | Missing prerequisite for CAUSE_EFFECT and CONDITIONAL |
| `LOGIC_PERSPECTIVE_SHIFT` | Perspective Shift | 8 | Bridge to DEDUCTIVE, INDUCTIVE, CRITICAL |

---

## Generator Script

The runtime data blob (`runtime.ts`) is generated from `doc/skill-taxonomy.master.json`.

**Update the generator output target:**
```
# Old (WRONG — do not use):
apps/web/src/config/skillTaxonomy.runtime.ts
src/config/skillTaxonomy.runtime.ts

# New (CORRECT):
packages/config/src/skills/runtime.ts
```

Script location: `scripts/generate-skill-taxonomy-runtime.mjs`

---

## Active Importers (apps/web)

Files that import from `@/config/skillsConfig` (unchanged import path):
- `apps/web/src/rules/RuleEngine.ts`
- `apps/web/src/rules/RuleEngine.legacy.ts`
- `apps/web/src/services/QuestionSetBuilder.ts`
- `apps/web/src/services/ruleEngine/SubSkillEvaluator.ts`
- `apps/web/src/services/ruleEngine/index.ts`
- `apps/web/src/services/SubSkillCoverageService.ts`
- `apps/web/src/services/skills/GameSkillRegistry.ts`
- `apps/web/src/components/dashboard/parent/parentDashboardTypes.ts`
- `apps/web/src/components/dashboard/parent/parentDashboardUtils.ts`

Files that import from `@/config/skillTaxonomyRuntime` (unchanged path, now shim):
- `apps/web/src/config/__tests__/skillTaxonomyRuntime.test.ts`
- `apps/web/src/services/reflection/realWorldActivityService.ts`

