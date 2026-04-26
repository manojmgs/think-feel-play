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

## 8. Pre-Ship Checklist

- [ ] 6+ complete sets per sub-skill per eligible age band
- [ ] Scaffold provided for all 3-7 questions
- [ ] No evaluation language in any prompt text
- [ ] minIdeas matches age band expectations
- [ ] All 6 test files pass
- [ ] Module doc matches implementation
