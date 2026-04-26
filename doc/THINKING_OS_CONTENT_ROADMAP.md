# Thinking OS — Content Authoring Roadmap

**Source-of-truth:** `doc/THINKING_OS_BLUEPRINT_V1.md` + `doc/skill-taxonomy.master.json` (v1.2)
**Updated:** April 24, 2026
**Owner:** Content / Pedagogy
**Rule:** 5 prompts/sub-skill/eligible age band (Golden Rule per `.github/copilot-instructions.md`)

> Single tracker for all content authoring across the 4 pillars.
> Each module's `data/index.ts` exports a live coverage audit; this doc is the planning view.

---

## Coverage targets

| Pillar | Sub-skills | Bands (avg) | Sets/sub-skill | Prompts/set | **Target** | **Authored (Apr 2026)** |
|---|---|---|---|---|---|---|
| EQ          | 10 | 5    | 5 | 5 | **1,250** | ~50 (existing) |
| LOGIC       | 17 + ARGUMENTATION | ~3.5 | 5 | 5 | **~1,575** | ~38 (existing) |
| CREATIVITY  | 6  | ~3.5 | 5 | 5 | **~525**   | **30** (this PR — Set 1 of lowest band) |
| EXEC        | 8  | ~3.5 | 5 | 5 | **~700**   | **40** (this PR) |
| Quest Builder | hybrid | 4 | 5 | n/a (1 quest = 1 set) | **20+** | **2** (this PR) |
| **TOTAL**   | — | — | — | — | **~4,070** | **~160** |

> Quest Builder uses 1 quest per set (multi-phase). Other pillars use 5 prompts per set.

---

## Per-pillar work breakdown

### CREATIVITY (Creative Lab) — 30 / 525 (5.7%)
- ✅ `CREATE_DIVERGENT` 3-5 Set 1
- ✅ `CREATE_REFRAMING` 5-7 Set 1
- ✅ `CREATE_COMBINATION` 5-7 Set 1
- ✅ `CREATE_QUESTIONING` 3-5 Set 1
- ✅ `CREATE_NARRATIVE` 3-5 Set 1
- ✅ `CREATE_AESTHETIC` 8-10 Set 1
- 🔲 All other (subSkill × band × set) combinations — see TODO markers in each `creative-lab/data/*.ts`

### EXEC (Focus Arena) — 40 / 700 (5.7%)
- ✅ Set 1 of lowest band for all 8 sub-skills
- 🔲 Sets 2..5 + higher bands — TODO markers in `focus-arena/data/*.ts`

### LOGIC additions — 0 / 25 (0%)
- 🔲 `LOGIC_ARGUMENTATION` 9-11, 12-14, 15-17 — Sets 1..5
  - File: `apps/web/src/components/game/logic-detectives/data/argumentationQuestions.ts` (new)

### EQ additions — depends on existing EQ work
- 🔲 `EQ_SOCIAL_SKILLS` topic extension: I-statements, active listening, repair phrasing
  - Add to existing files in `think-feel/data/`

### Quest Builder — 2 / 20 (10%)
- ✅ `qb-bear-river-5-7`
- ✅ `qb-bake-sale-8-10`
- 🔲 `qb-school-rule-13-17`
- 🔲 4 more quests per band × 5 bands = 20 total

---

## Authoring workflow

1. **Pick a row** from the breakdown above.
2. **Open the matching file** under `apps/web/src/components/game/<module>/data/`.
3. **Replace a TODO marker** with 5 prompts following the existing pattern (LocalizedString en/hi/es).
4. **Run** `npx vitest run src/components/game/<module>` from `apps/web/`.
5. **Verify** `getSubSkillCoverageAudit()` count went up. Update the Coverage table above with the new total.

---

## Compliance gates (must pass before any module flips `available: true`)

- [ ] Coverage = 6 sets / sub-skill / eligible band (raise the floor in `content.compliance.test.ts`)
- [ ] Bloom coverage = ≥2 questions / (competency × Bloom level × age band) (Rule 10)
- [ ] Every question declares `competencyId` + `bloomLevel`
- [ ] No `CREATE` for <14, `EVALUATE` for <11, `ANALYZE` for <8, `APPLY` for <5
- [ ] All 6 mandatory test files green
- [ ] LocalizedString en/hi/es present for every prompt
- [ ] Zero banned words (en/hi/es scan)
- [ ] No `isCorrect`, no points/scores in UI
- [ ] Reflection gate wired
- [ ] LLM evaluator adapter implemented (Creative Lab only)

---

*Single roadmap doc — supersedes per-module TODO trackers.*

