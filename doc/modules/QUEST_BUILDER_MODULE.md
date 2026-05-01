# Quest Builder Module — Pedagogical & Technical Guide

> **Module:** Quest Builder | **Pillar:** Hybrid (all pillars) | **Status:** 🆕 Scaffold
> **Path:** `apps/web/src/components/game/quest-builder/`

---

## 1. Purpose & Pillar Mapping

Quest Builder is the **multi-phase project engine** that combines skills from ALL pillars into real-world quest narratives. A quest might require empathy (EQ), planning (EXEC), creative problem-solving (CREATIVITY), and logical sequencing (LOGIC) across 3-5 phases.

**Pillar:** Hybrid — draws from EQ, LOGIC, CREATIVITY, EXEC
**Game Mode:** Quest Builder
**Icon:** 🗺️

**Why it matters:**
- Real-world problems are never single-pillar — Quest Builder mirrors this
- Multi-phase projects train follow-through (EXEC_COMPLETION) in authentic context
- Narrative engagement sustains motivation over multiple sessions
- The integration of skills is what separates knowledge from competence

---

## 2. How Quest Builder Helps a Child

### Ages 5-7: Mini Quests
- 2-3 phase quests with clear steps ("Help Farmer Priya save the garden")
- Each phase targets ONE skill from ONE pillar
- **Brain impact:** Builds the concept that problems have multiple steps and need different skills

### Ages 8-10: Adventure Quests
- 3-4 phase quests with branching choices
- Phases mix 2+ pillars ("Plan your approach → Show empathy → Present solution")
- **Brain impact:** Integration — the child connects EQ + LOGIC + EXEC naturally

### Ages 11-17: Real-World Projects
- 4-5 phase quests that mirror real-world complexity
- Open-ended phases with multiple valid paths
- **Brain impact:** Agency — the child IS the project manager, the empathizer, the creator

---

## 3. Quest Schema

```typescript
interface QuestPhase {
  id: string;                      // 'qb-recycling-35-s1-phase1'
  questId: string;
  phaseIndex: number;              // 1-5
  pillar: 'EQ' | 'LOGIC' | 'CREATIVITY' | 'EXEC';
  subSkillId: string;             // which specific sub-skill this phase targets
  prompt: LocalizedString;
  ageBand: AgeBand;
  timeBoxMs?: number;              // optional time limit
  requiredSteps?: number;
}

interface Quest {
  id: string;                      // 'qb-recycling-35-set1'
  title: LocalizedString;
  description: LocalizedString;
  ageBand: AgeBand;
  phases: QuestPhase[];            // 2-5 phases
  pillarsCovered: string[];        // ['EQ', 'EXEC', 'LOGIC']
  subSkillsCovered: string[];
}
```

---

## 4. Data Architecture

```
quest-builder/data/
├── sets/
│   └── index.ts                    → QUESTION_SET_DEFINITIONS (1 quest = 1 set)
├── quests/
│   ├── recyclingHero.ts
│   ├── neighborhoodHelper.ts
│   └── ...
└── index.ts
```

---

## 5. Key Pedagogy Rules

1. **Each phase = ONE skill focus** — don't overload a single phase with multiple skills
2. **Reflect between phases** — brief reflection gate after each phase completion
3. **Branching is OK** — different choices lead to different Phase 2, but all paths are valid
4. **Real-world framing** — quests should mirror real situations children actually face
5. **Ship at the end** — every quest ends with a "show your work" presentation step (EXEC_PRESENTATION)

---

## 6. Pre-Ship Checklist (MODULE_BIBLE §15)

- [ ] 6+ quests per eligible age band
- [ ] Each quest covers ≥ 2 pillars
- [ ] All phases have `LocalizedString` (en + hi + es)
- [ ] `content.compliance.test.ts` — banned words + localization passes
- [ ] `pedagogyRules.compliance.test.ts` — PASSES
- [ ] `ageBand.test.ts` — every age boundary tested
- [ ] `engine.test.ts` — evaluator paths tested
- [ ] `stateTransitions.integration.test.ts` — full quest journey simulated
- [ ] All 6 test files pass
- [ ] Module doc (this file) matches implementation

---

## 7. Teaching-Band Progression Architecture

> **Pattern:** Uses shared `BandPromotionStrategy` infrastructure. Band granularity is **quest-tier-global** — a single band governs the whole child across all pillars (not per-pillar), because quests integrate multiple pillars and assigning different bands per pillar would create incoherent quest difficulty.

### Quest Tier Map

| Age Band | Quest Tier | Phase Count | Pillar Mix |
|----------|-----------|-------------|------------|
| 3-5 | Mini Quest | 2 | 1 pillar |
| 5-7 | Mini Quest | 2–3 | 1–2 pillars |
| 8-10 | Adventure Quest | 3–4 | 2–3 pillars |
| 11-13 | Adventure Quest | 4 | 3 pillars |
| 14-17 | Real-World Project | 4–5 | All 4 pillars |

### Design Principles

| Principle | Quest Builder Adaptation |
|-----------|--------------------------|
| Teaching band = quest difficulty tier | Derived from age band; governs phase count and pillar mix |
| 5-set buffer → 5-quest buffer | Never demote before 5 quests completed in the tier |
| Demotion gate | ≥2 quests where phase completion fell below 50% (phases abandoned) |
| Promotion gate | 4 quests fully completed with all phases + ≥2 pillars covered in at least half |
| Phase completion is the signal | Each phase produces a qualityRank; quest-level `avgQualityRank` = mean across all phases |
| Child never told | Quest tier and band are invisible to the child |
| Parent language | Promote → "ready for bigger adventures!" — Demote → "mastering each quest step to build on" |

### Scoring Signal

```
phaseQualityRank (0–3) set by individual pillar evaluator for that phase's subSkill
questAvgQualityRank = mean of phaseQualityRanks for the completed quest
phaseCompletionRate = phasesCompleted / totalPhases
  < 0.5 → "failed quest" for demotion calc
```

### Shared Files

| File | Role |
|------|------|
| `packages/shared/src/ports/IBandProgressStore.ts` | Port — unchanged |
| `packages/pedagogy/src/strategies/BandPromotionStrategy.ts` | Strategy — unchanged (questAvgQualityRank maps to avgQualityRank) |
| `apps/web/src/infra/LocalBandProgressStore.ts` | Frontend adapter — unchanged |
| `apps/web/src/hooks/useBandProgression.ts` | Post-quest hook call |

---

## 8. Set / Quest Resumption Policy

**Rule: Child ALWAYS resumes an unfinished quest at the last incomplete phase.**

*Why this is critical for quests:* Quest phases are narratively chained. Phase 2 choices are shaped by Phase 1 context. If a child is mid-quest and returns, assigning a new quest discards the narrative thread they built in earlier phases. The child would lose:
- The character/situation context from Phase 1
- The choices they made that set up Phase 2
- The emotional investment in the quest outcome

*Mechanism:*
1. `ISetProgressStore.getActiveSetProgress()` returns the in-progress quest's `SetProgressRecord`
2. `currentIndex` points to the first incomplete phase
3. `QuestionSetSelector.resumeOrAssign()` returns the quest from `currentIndex` — not from 0
4. Phase UI receives `startFromPhaseIndex: progress.currentIndex`

*Exception only:* If the quest definition has been removed, assign the next available quest at the same tier.

---

## 9. Parent Dashboard Integration

**Endpoint:** `GET /api/v1/dashboard/:profileId/quests`  
**Service:** `QuestDashboardService.ts` *(to be created — mirrors EQDashboardService)*

```typescript
interface QuestDashboardSummary {
  profileId: string;
  period: { from: number; to: number };
  questsCompleted: number;
  pillarsCovered: string[];                    // ['EQ', 'LOGIC', 'CREATIVITY', 'EXEC']
  phaseCompletionTrend: { weekLabel: string; avgPhaseCompletionRate: number }[];
  crossPillarMoments: Array<{                  // Phases where the child applied multiple thinking styles
    questTitle: string;
    pillarsUsed: string[];
    at: number;
  }>;
  bandJourney: BandJourney;
  wowMoments: WowMoment[];
}
```

### Wow Moment Triggers

| Trigger | Condition | Parent Message |
|---------|-----------|----------------|
| `first_quest_complete` | First quest fully completed (all phases) | "They just finished their very first multi-step quest — start to finish! 🗺️" |
| `all_pillars_touched` | Quest covered all 4 pillars (EQ+LOGIC+CREATIVITY+EXEC) | "In one quest they used emotional, logical, creative AND planning skills. That's full-brain thinking 🧠" |
| `multi_phase_streak` | 3 consecutive quests with phaseCompletion ≥ 0.8 | "Three quests completed cover to cover — the persistence muscle is getting strong 💪" |
| `promoted` | Quest tier promotion triggered | "Ready for bigger, more complex adventures!" |

### Band Journey Language

| Band Action | Parent-Facing Message |
|-------------|----------------------|
| Start at tier | "Exploring multi-step challenges at exactly the right level" |
| Promote | "Ready for bigger adventures with more twists and turns!" |
| Demote | "Mastering each quest step carefully so the next challenge is even better"
