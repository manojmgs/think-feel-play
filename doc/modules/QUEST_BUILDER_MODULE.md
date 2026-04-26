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

## 6. Pre-Ship Checklist

- [ ] 6+ quests per eligible age band
- [ ] Each quest covers ≥ 2 pillars
- [ ] All phases have LocalizedString (en + hi + es)
- [ ] All 6 test files pass
- [ ] Module doc matches implementation
