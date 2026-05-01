# 🗺️ Quest Builder — Module README

**Pillar:** Hybrid (EQ + LOGIC + CREATIVITY + EXEC) | **Status:** 🆕 Scaffold  
**Icon:** 🗺️ | **Route:** `/quest-builder`

> The full-brain module. Real problems need all four skills — Quest Builder integrates them.

---

## Architecture Principles

| Principle | Implementation |
|-----------|----------------|
| 3-mode loop | Creative → Logic → Execution phases within every quest |
| Phase isolation | Each phase targets exactly ONE sub-skill from ONE pillar |
| Always-resume | Child ALWAYS re-enters at the last incomplete phase — never restarts from phase 1 |
| Ship at the end | Every quest ends with `EXEC_PRESENTATION` — the child shows their work |
| Reflect between phases | Brief reflection gate after each phase completion |
| No wrong path | Branching choices lead to different phases, but all paths are valid |
| Engine gap ⚠️ | `engine/` folder does NOT yet exist — only templates + UI shell (see §5) |

---

## Folder Layout

```
quest-builder/
├── data/                       ALL content lives HERE (MODULE_BIBLE §3.2)
│   ├── sets/
│   │   └── index.ts            QUESTION_SET_DEFINITIONS (1 quest = 1 set)
│   ├── quests/
│   │   ├── recyclingHero.ts    2-phase mini quest (ages 5-7)
│   │   ├── neighborhoodHelper.ts 3-phase adventure quest (ages 8-10)
│   │   └── ...                 ⚠️ Only 2 authored quests (target: 6+ per band)
│   └── index.ts                Aggregator
│
├── types/
│   └── core.ts                 Quest, QuestPhase, QuestPhaseStep, QuestResponse
│
├── ui/
│   └── QuestBuilderShell.tsx   ⚠️ Placeholder shell — full UI pending
│
├── __tests__/                  6 mandatory test files (MODULE_BIBLE §14)
│   ├── engine.test.ts          ⚠️ Pending (no engine/ yet)
│   ├── ageBand.test.ts
│   ├── stateTransitions.integration.test.ts
│   ├── content.compliance.test.ts
│   └── pedagogyRules.compliance.test.ts
│
├── manifest.ts                 Module metadata → ModuleRegistry
├── index.ts                    Public API
└── README.md                   This file

⚠️ Missing (to be built):
├── engine/                     Pure evaluator per pillar × phase type
│   ├── evaluator.ts            Phase qualityRank → quest avgQualityRank
│   ├── levelAgeGating.ts       Quest tier gating by age
│   └── reflectionGate.ts       Inter-phase reflection FSM
├── i18n/                       tUI() + module UI strings
```

---

## Quest Tier Table

| Age Band | Quest Tier | Phases | Pillar Mix | Example |
|----------|-----------|--------|------------|---------|
| 3-5 | ⚠️ (not yet supported) | — | — | — |
| 5-7 | Mini Quest | 2 | 1–2 pillars | Help Farmer Priya |
| 8-10 | Adventure Quest | 3–4 | 2–3 pillars | Save the Neighbourhood |
| 11-13 | Adventure Quest | 4 | 3 pillars | Launch a School Project |
| 14-17 | Real-World Project | 4–5 | All 4 pillars | Plan a Community Event |

---

## Content Coverage

| Metric | Target | Current | Gap |
|--------|--------|---------|-----|
| Quests | 6+ per band × 4 bands | 2 total | ~22 quests |
| Phases | varies (2-5 per quest) | ~8 | ~100+ phases |
| Languages | en + hi + es (P0) | ✅ | — |
| Test files | 6 mandatory | ✅ 5 present | engine.test.ts pending |
| `engine/` folder | Required | ❌ Not created | Build evaluator first |

---

## Band Progression Signal

Quest-tier-global (single band governs all pillars):
```
questAvgQualityRank = mean of phaseQualityRanks for the completed quest
phaseCompletionRate = phasesCompleted / totalPhases
  < 0.5 → demotion candidate
```
Demotion gate: ≥2 quests with `phaseCompletionRate < 0.5`.  
See `doc/modules/QUEST_BUILDER_MODULE.md §7` for full design.

---

## Next Implementation Steps

1. Create `engine/evaluator.ts` — phase-type-aware qualityRank derivation
2. Create `engine/levelAgeGating.ts` — quest tier gating
3. Build `ui/screens/QuestPhaseScreen.tsx` — replaces placeholder shell
4. Author 6+ quests per eligible age band
5. Connect `useBandProgression` hook in session exit

---

## Quick Validation

```bash
# Type check
pnpm exec tsc -b --pretty false

# Module tests
cd apps/web && pnpm exec vitest run src/components/game/quest-builder/__tests__
```

---

*Full spec: `doc/modules/QUEST_BUILDER_MODULE.md`*  
*Reference module: `apps/web/src/components/game/clock-master/` (MODULE_BIBLE §17)*
