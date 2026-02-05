# Canonical Skills Architecture (Runtime + Governance)

**Status:** Active design note (implementation-in-progress)  
**Date:** 2026-02-05

This doc defines the **single, standard way** skills must be represented across the app: game telemetry, parent dashboard, question selection, coverage, and the rule engine.

It reconciles:
- Governance spec: `doc/SKILL_TAXONOMY_MASTER_CONFIG.ts` (human-readable master)
- Governance runtime source (build-safe): `doc/skill-taxonomy.master.json`
- Generated runtime module: `src/config/skillTaxonomy.runtime.ts`
- Current runtime compatibility: `src/config/skillsConfig.ts`

---

## 0) New canonical flow (JSON → generated TS)

**Source of truth (build-safe):** `doc/skill-taxonomy.master.json`  
**Generated runtime:** `src/config/skillTaxonomy.runtime.ts`

Generation is performed by:
- `scripts/generate-skill-taxonomy-runtime.mjs`
- `npm run generate:skill-taxonomy`
- and automatically during `npm run build`

**Stable import point for code:**
- `import { SKILL_TAXONOMY } from '@/config/skillTaxonomy.runtime'`
- or use the helper wrapper: `import { getSubSkill, isValidSubSkillId } from '@/config/skillTaxonomyRuntime'`

---

## 1) Non‑negotiables (from the master taxonomy)

### Canonical identifiers
- **Sub-skill IDs**: strings like `EQ_EMPATHY`, `LOGIC_DEDUCTIVE`, `FIN_BUDGETING`, etc.
- **Pillars**: `EQ | LOGIC | FIN | LIFE | TECH | CIVIC`
- **Tier**: `free | premium`
- **Age band**: `3-5 | 5-7 | 8-10 | 11-13 | 14-17`

### Rules
1. Never hard-code skill IDs outside the taxonomy/config modules.
2. Store and transmit **IDs**, not display names.
3. Age and tier constraints must be enforced by the rule engine.

---

## 2) Runtime contract (what the app should use everywhere)

### Canonical types
- `SubSkillId` (union of all sub-skill IDs)
- `SkillPillar`
- `Tier`
- `GameId` (canonical `gameId`)

### Canonical data sources (today)
- **Runtime taxonomy:** `src/config/skillTaxonomy.runtime.ts` (generated)
- **Runtime compatibility layer:** `src/config/skillsConfig.ts`
  - Defines: EQ + LOGIC sub-skills currently used by existing modules
  - Defines: `GAME_DEFINITIONS` used by parental controls
- **Governance (human readable):** `doc/SKILL_TAXONOMY_MASTER_CONFIG.ts`

---

## 3) Target clean architecture (where we’re going)

### Goal
One canonical runtime module that is **generated** from the governance JSON.

### Module layout

```
src/config/
  skillTaxonomy.runtime.ts    # Generated build-safe canonical taxonomy
  skillTaxonomyRuntime.ts     # Stable helper API wrapper around taxonomy
  gameRegistry.ts             # (Next) Canonical gameId registry and mapping to subSkillIds
  skillsConfig.ts             # Compatibility wrapper (legacy EQ/LOGIC + GAME_DEFINITIONS)
```

---

## 4) Canonical `gameId` and skills mapping

### Canonical rule
- `gameId` is always canonical and stable.
- A game can map to **N sub-skills**.
- Session saving must record:
  - `gameId`
  - `profileId`
  - `score` (0–100)
  - `subSkillIdsPracticed[]` (preferred)

If a game does not provide `subSkillIdsPracticed`, we derive it from the registry.

---

## 5) Rule engine integration (does not block saving)

### Reflection Gate
- Reflection Gate **never blocks** session persistence.
- Reflection engagement is stored in session metadata and is used for:
  - suggestions to parents
  - insight generation
  - not for dropping sessions

### Core rule engine inputs
- `profileId`
- `childAge`
- `tier`
- `history` of `(subSkillId, correct/incorrect, difficulty, timestamp)`

### Outputs
- next sub-skill to practice
- set size / difficulty
- suggestions
- dashboard summaries

---

## 6) Current action items

### A) Complete JSON taxonomy coverage
`doc/skill-taxonomy.master.json` currently starts with pillar definitions plus an initial sub-skill.
We will expand it to include all sub-skills from the master taxonomy so the app can fully move to 6 pillars.

### B) Extend runtime to 6 pillars without breaking legacy modules
We will migrate modules incrementally from `skillsConfig.ts` → `skillTaxonomyRuntime.ts`.

---

## 7) Consumption checklist (what every new game must do)
1. Register a canonical `gameId` in the game registry.
2. Declare sub-skills it trains (IDs only).
3. When saving sessions, always use canonical `gameId`.
4. Parent dashboard reads unified sessions and maps via the registry.

---

## Appendix: Why we keep governance vs runtime separated (for now)
- Governance docs evolve with pedagogy and must stay readable.
- Runtime modules must compile cleanly and remain minimal.
- We bridge them via generation or strict formatting rules.
