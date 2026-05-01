# 💡 Creative Lab — Module README

**Pillar:** CREATIVITY | **Status:** 🆕 Scaffold (content authoring in progress)  
**Icon:** 💡 | **Color:** `#F59E0B` (amber-400 → orange-600)  
**Route:** `/creative-lab`

> The only module where there is NO wrong answer. Evaluation happens AFTER generation — never during.

---

## Architecture Principles (MODULE_BIBLE §3 Compliance)

| Principle | Implementation |
|-----------|----------------|
| No evaluation during generation | `BandPromotionStrategy.evaluate()` fires **after** set completion only |
| Quantity before quality | `minIdeas` is the target; child is never penalized for idea count |
| Scaffold for ages 3-7 | Every prompt for ages `3-5` and `5-7` has a `scaffold: LocalizedString` |
| Iteration not correction | V1→V2 is "levelling up" — never "fixing a mistake" |
| qualityRank from fluency | `fluencyScore = ideasGenerated / minIdeas` → maps to qualityRank 0-3 |
| Engine is pure | `engine/` has ZERO React imports — fully testable without browser |

---

## Folder Layout

```
creative-lab/
├── data/                       ALL content lives HERE (MODULE_BIBLE §3.2)
│   ├── sets/
│   │   └── index.ts            QUESTION_SET_DEFINITIONS (6 sub-skills × bands × 6 sets target)
│   ├── divergentPrompts.ts     CREATE_DIVERGENT (ages 3-17)
│   ├── reframingPrompts.ts     CREATE_REFRAMING (ages 6-17)
│   ├── combinationPrompts.ts   CREATE_COMBINATION (ages 5-17)
│   ├── questioningPrompts.ts   CREATE_QUESTIONING (ages 4-17)
│   ├── narrativePrompts.ts     CREATE_NARRATIVE (ages 4-17)
│   ├── aestheticPrompts.ts     CREATE_AESTHETIC (ages 7-17)
│   └── index.ts                Aggregator
│
├── engine/                     Pure logic — NO React
│   ├── evaluator.ts            fluencyScore → qualityRank (0-3)
│   ├── levelAgeGating.ts       LEVEL_MIN_AGE + isLevelAllowed()
│   ├── reflectionGate.ts       Post-generation reflection FSM
│   └── index.ts
│
├── i18n/
│   └── index.ts                tUI() + tField() for module UI strings
│
├── types/
│   └── core.ts                 CreativePrompt, CreativeResponse, EvaluationResult
│
├── ui/
│   ├── screens/                CreativeSessionScreen, ResultScreen
│   └── components/             PromptCard, IdeaInput, ScaffoldHint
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

| Sub-Skill | ID | Min Age | Description |
|-----------|-----|---------|-------------|
| Divergent Thinking | `CREATE_DIVERGENT` | 3 | How many ideas can you generate from one prompt? |
| Question Generation | `CREATE_QUESTIONING` | 4 | Ask better questions, then ask even better ones |
| Narrative | `CREATE_NARRATIVE` | 4 | Character + motive + story arc |
| Combination | `CREATE_COMBINATION` | 5 | Mash two unrelated things into a new third thing |
| Reframing | `CREATE_REFRAMING` | 6 | Same situation, totally different viewpoint |
| Aesthetic Iteration | `CREATE_AESTHETIC` | 7 | V1 → V2 → V3 — make it better, not just different |

---

## Content Coverage

| Metric | Target | Current | Gap |
|--------|--------|---------|-----|
| Sets | ~156 (6 skills × bands × 6 sets) | 6 (Set 1, one per sub-skill) | ~150 |
| Questions | ~780 | 30 | ~750 |
| Languages | en + hi + es (P0) | ✅ | — |
| Test files | 6 mandatory | ✅ 5 present | 1 gap (questionSetContinuity) |

**Priority for content authoring:**
1. `CREATE_DIVERGENT` × `3-5` — Sets 1-5 (most foundational, highest reach)
2. `CREATE_QUESTIONING` × `3-5` — Sets 1-5 (question-asking peaks at age 4)
3. All sub-skills × `5-7` — Sets 1-5 (broadest age intersection)
4. Fill remaining bands upward

---

## Band Progression Signal

```
fluencyScore = ideasGenerated / minIdeas
→ rank 0 if ≥ 1.0,  rank 1 if 0.7-0.9,  rank 2 if 0.4-0.6,  rank 3 if < 0.4
```
Band promotion/demotion handled by `useBandProgression` + `BandPromotionStrategy`.  
See `doc/modules/CREATIVE_LAB_MODULE.md §9` for design details.

---

## Quick Validation

```bash
# Type check
pnpm exec tsc -b --pretty false

# Module tests
cd apps/web && pnpm exec vitest run src/components/game/creative-lab/__tests__

# Content compliance only
cd apps/web && pnpm exec vitest run src/components/game/creative-lab/__tests__/content.compliance
```

---

*Full spec: `doc/modules/CREATIVE_LAB_MODULE.md`*  
*Reference module: `apps/web/src/components/game/clock-master/` (MODULE_BIBLE §17)*

