# Creative Lab Module — Pedagogical & Technical Guide

> **Module:** Creative Lab | **Pillar:** CREATIVITY | **Status:** 🆕 Scaffold
> **Path:** `apps/web/src/components/game/creative-lab/`

---

## 1. Purpose & Pillar Mapping

Creative Lab trains the **"asks better questions" brain** — divergent thinking, reframing, combination, question generation, storytelling, and aesthetic iteration. It is the only module where there is NO wrong answer, and evaluation happens AFTER generation, never during.

**Pillar:** CREATIVITY
**Game Mode:** Creative Lab
**Icon:** 💡 | **Color:** `#F59E0B`

**Why it matters:**
- Creativity peaks at age 5 and DECLINES under standard schooling. Active protection is required.
- Divergent thinking is the engine of invention, entrepreneurship, and adaptive problem-solving
- Children who learn to reframe setbacks are mentally healthier (CBT mechanism)
- Question generation is the single most important skill for lifelong learning

---

## 2. Sub-Skills (6 CREATIVITY Sub-Skills)

| Sub-Skill | ID | Min Age | Dev Tier | WM Load | Key Mechanism |
|-----------|----|---------|----------|---------|---------------|
| Divergent Thinking | CREATE_DIVERGENT | 3 | 1 | 2 | Many ideas from one prompt |
| Reframing | CREATE_REFRAMING | 6 | 2 | 3 | Same fact, different viewpoint |
| Combination | CREATE_COMBINATION | 5 | 1 | 3 | Mash two things → new third thing |
| Question Generation | CREATE_QUESTIONING | 4 | 1 | 2 | Many, then better, questions |
| Storytelling | CREATE_NARRATIVE | 4 | 2 | 3 | Characters + motive + story arc |
| Aesthetic Iteration | CREATE_AESTHETIC | 7 | 3 | 4 | V1 → V2 → V3 based on critique |

---

## 3. How Creative Lab Helps a Child

### Ages 3-5: Permission to Be Silly
- **Skills:** Divergent Thinking, Question Generation
- **What happens:** "What else could a spoon be?" — child generates multiple silly answers
- **Brain impact:** Protects natural divergent thinking before schooling suppresses it
- **Parent benefit:** Child's imagination stays alive and active

### Ages 5-7: Mashing Ideas Together
- **Skills:** Combination, Narrative (beginning), Questioning
- **What happens:** "Fish + bicycle = ?" — child creates novel objects by combining unrelated things
- **Brain impact:** Builds the synthesis muscle — the core mechanic of invention
- **Parent benefit:** Child creates things (stories, objects, games) instead of only consuming

### Ages 8-10: Seeing Things Differently
- **Skills:** Reframing, Narrative, early Aesthetic
- **What happens:** "Tell the wolf's side of the story" — child takes a different viewpoint
- **Brain impact:** Cognitive reframing = core mechanism of CBT = mental health protective
- **Parent benefit:** Child can reframe setbacks ("We lost, but I learned X")

### Ages 11-17: The Creative Craftsperson
- **Skills:** All 6, with emphasis on Aesthetic Iteration
- **What happens:** V1 → V2 → V3 revision cycles with self-critique
- **Brain impact:** Builds the distinction between generating and refining — creator vs. generator
- **Parent benefit:** Child produces polished work and handles critique constructively

---

## 4. Question Schema

```typescript
interface CreativePrompt {
  id: string;                  // 'cl-div-35-s1-q1'
  subSkill: string;            // 'CREATE_DIVERGENT'
  ageBand: AgeBand;
  setId: string;
  setIndex: number;
  prompt: LocalizedString;     // { en, hi, es }
  scaffold?: LocalizedString;  // REQUIRED for ages 3-7
  minIdeas: number;            // fluency target
  mode: 'creative';
}
```

---

## 5. Content Coverage

| Metric | Target | Current | Gap |
|--------|--------|---------|-----|
| Sets | 156 (6 skills × varying bands × 6 sets) | 6 complete sets (1 per sub-skill, Set 1 only) | ~150 sets |
| Questions | 780 | 30 (5 per sub-skill, lowest eligible band) | ~750 questions |
| Test files | 6 mandatory | ✅ 6 present, 205+ tests passing | 0 gap |
| `data/sets/index.ts` | Required | ✅ Created, all 6 sets registered | — |

**Current authored content:**
- `CREATE_DIVERGENT` × `3-5` — Set 1 ✅ (5 prompts)
- `CREATE_REFRAMING` × `5-7` — Set 1 ✅ (5 prompts)
- `CREATE_COMBINATION` × `5-7` — Set 1 ✅ (5 prompts)
- `CREATE_QUESTIONING` × `3-5` — Set 1 ✅ (5 prompts)
- `CREATE_NARRATIVE` × `3-5` — Set 1 ✅ (5 prompts)
- `CREATE_AESTHETIC` × `8-10` — Set 1 ✅ (5 prompts)

**Priority for content generation:**
1. CREATE_DIVERGENT 3-5 sets 1-5 (most foundational)
2. CREATE_QUESTIONING 3-5 sets 1-5 (question-asking peaks age 4)
3. All sub-skills × 5-7 band (broadest age reach)
4. Fill remaining bands upward

---

## 6. Key Pedagogy Rules

1. **NEVER evaluate during generation:** The instant you say "good" or "no", divergent thinking collapses
2. **Scaffold required for ages 3-7:** Always provide 1-2 example answers
3. **Constraints fuel creativity:** "Tell ANY story" produces less than "Roll 3 dice and tell"
4. **Quantity before quality:** Get 10 ideas out, THEN rank them
5. **Iteration, not correction:** V1 → V2 is "levelling up", not "fixing"
6. **No judging permission:** Explicitly say "no judging, just naming" for divergent tasks

---

## 7. Data Architecture

```
creative-lab/data/
├── sets/
│   └── index.ts                    → QUESTION_SET_DEFINITIONS
├── divergentPrompts.ts
├── reframingPrompts.ts
├── combinationPrompts.ts
├── questioningPrompts.ts
├── narrativePrompts.ts
├── aestheticPrompts.ts
└── index.ts
```

---

## 8. Pre-Ship Checklist (MODULE_BIBLE §15)

- [ ] 6+ complete sets per sub-skill per eligible age band
- [ ] `content.compliance.test.ts` — PASSES (banned words + localization en+hi+es)
- [ ] `pedagogyRules.compliance.test.ts` — PASSES (10 Commandments)
- [ ] `ageBand.test.ts` — every age boundary tested
- [ ] `engine.test.ts` — evaluator qualityRank paths 0-3 tested
- [ ] `stateTransitions.integration.test.ts` — full journey ages 4, 6, 9, 12, 16
- [ ] Scaffold provided for all ages 3-7 prompts
- [ ] No evaluation language in any prompt text (NEVER evaluate during generation)
- [ ] `minIdeas` matches age band expectations (3-5: 2, 5-7: 3, 8+: 5+)
- [ ] All 6 test files pass
- [ ] Module doc (this file) matches implementation

---

## 9. Teaching-Band Progression Architecture

> **Pattern:** Mirrors Think-Feel §12. Band scoring signal adapted to CREATIVITY fluency metric.
> See `doc/modules/THINK_FEEL_MODULE.md §12` for the full infrastructure reference.

### Design Principles

| Principle | Creative Lab Adaptation |
|-----------|------------------------|
| Teaching band ≠ biological band | Child starts at bio-band; silently promoted/demoted |
| 5-set randomness buffer | Never demote on fewer than 5 completed sets |
| 3-of-5 demotion gate | ≥3 sets with `fluencyScore < 0.5 × minIdeas` in a 5-set window → demote |
| Promotion dual-gate | 70% band coverage + ≥3 sessions where child exceeded `minIdeas` → promote |
| No evaluation during generation | `BandPromotionStrategy.evaluate()` is NEVER called mid-prompt — only after set completion |
| Cooldowns | 48h post-demotion; 24h post-promotion |
| Child never told | Band changes are invisible to the child |
| Parent language | Promote → "imagination is really expanding!" — Demote → "building deeper creative foundations" |

### Scoring Signal

```
fluencyScore = ideasGenerated / minIdeas
  ≥ 1.0  → qualityRank 0  (exceeded target)
  0.7–0.9 → qualityRank 1  (met target)
  0.4–0.6 → qualityRank 2  (below target — scaffold next time)
  < 0.4  → qualityRank 3  (needs support — set "failed" for demotion calc)
```

The `avgQualityRank` in `SetQualityRecord` is computed from these fluency scores the same way Think-Feel uses EQ ranks — making the shared `BandPromotionStrategy` directly reusable.

### Shared Files

| File | Role |
|------|------|
| `packages/shared/src/ports/IBandProgressStore.ts` | Port — unchanged |
| `packages/pedagogy/src/strategies/BandPromotionStrategy.ts` | Strategy — unchanged |
| `apps/web/src/infra/LocalBandProgressStore.ts` | Frontend adapter — unchanged |
| `apps/web/src/hooks/useBandProgression.ts` | Session lifecycle hook — pass `fluencyScore` as `avgQualityRank` |

---

## 10. Set Resumption Policy

**Rule: Child ALWAYS resumes an in-progress set.**

*Why (psychologist lens):* Creative schemas are fragile. If a child is mid-way through a narrative or divergent exercise, a context-switch resets the generative state they built. Resuming from the last prompt respects the brain's creative momentum.

*Mechanism:* `QuestionSetSelector.resumeOrAssign()` → `ISetProgressStore.getActiveSetProgress()` → if `status === 'in-progress'` return same set from `currentIndex`.

*Exception only:* If the prompt definition has been removed from the data files (content update), assign the next available set.

---

## 11. Parent Dashboard Integration

**Endpoint:** `GET /api/v1/dashboard/:profileId/creativity`  
**Service:** `CreativityDashboardService.ts` *(to be created — mirrors EQDashboardService)*

```typescript
interface CreativityDashboardSummary {
  profileId: string;
  period: { from: number; to: number };
  subskillCoverage: SubskillCoverageItem[];     // 6 CREATE sub-skills
  ideaFluencyTrend: { weekLabel: string; avgFluencyScore: number }[];  // 4-week spark
  scaffoldUsageRate: number | null;              // Ages 3-7 only: how often child needed scaffold
  reflectionMoments: ReflectionSummary;
  bandJourney: BandJourney;                     // Human-readable, never raw band string
  wowMoments: WowMoment[];
}
```

### Wow Moment Triggers

| Trigger | Condition | Parent Message |
|---------|-----------|---------------|
| `new_subskill` | First set of a new CREATE sub-skill completed | "They just tried a completely new type of creative thinking today 🌱" |
| `fluency_leap` | Avg ideas-per-prompt improved ≥40% vs. previous 3 sessions | "The ideas are really flowing — you can see the creative muscle growing 💡" |
| `first_reframe` | First `CREATE_REFRAMING` set completed | "They just saw a problem from BOTH sides. That's emotional intelligence AND creativity 🔄" |
| `promoted` | Band promotion triggered | "Their imagination is expanded into deeper challenges 🚀" |
| `streak` | 3 consecutive sessions exceeding `minIdeas` | "Three times in a row they went beyond what was asked — intrinsic motivation at work ✨" |

### Band Journey Language

| Band Action | Parent-Facing Message |
|-------------|----------------------|
| Start at band | "Exploring creativity at exactly the right level" |
| Promote | "Their imagination is really expanding — ready for bigger creative challenges!" |
| Demote | "Building deeper creative foundations so every future idea grows stronger" |
