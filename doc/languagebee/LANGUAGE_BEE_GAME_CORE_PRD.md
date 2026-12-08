# LanguageBee — Game-Core PRD (Reconciled)

**Version:** 1.0
**Date:** 2026-06-24
**Status:** Locked for V1 build
**Supersedes (framing):** `doc/languagebee/Language_Games_Final_PRD.md` (ExamPro template — kept for taxonomy reference)
**Authority:** Subordinate to `.github/copilot-instructions.md` (The Ten Commandments) and `doc/architecture/01_PRODUCT_PRINCIPLES/README.md`. Where any conflict exists, the more restrictive rule wins.
**See also:** `doc/languagebee/BEE_CAFE_ADAPTIVE_SPEC.md` — adaptive, mistake-aware Bee Café roleplay (scenario catalog, age/CEFR variants, repair-in-conversation, future scenario backlog).

> This PRD reconciles the *Language Bee Kids & Teens — Brain-Trainer* addendum to the PequeMente Thinking OS doctrines. It captures decisions locked in product discussion: game-core experience, A1→C2 coverage, three-loop adaptivity, custom parent/teacher content, the unified learning loop, reflection, and reporting.

---

## 1. Guiding Philosophy — Learn → Remember → Express → Evolve

LanguageBee is a **game first, a teacher second, a brain trainer underneath** — never a quiz with game paint. The module is organised around one four-beat learning arc, grown in a constant soil of **Safety and Joy**:

| Beat | Mechanism (evidence) | Child experience |
|------|----------------------|------------------|
| **Learn** | Comprehensible input slightly above level — Krashen i+1 | "Bee showed me a new word" |
| **Remember** | Retrieval practice + spaced repetition — Ebbinghaus; SRS 5-stage | words resurface and stick |
| **Express** | Output + transfer — Swain output hypothesis; near/far transfer; relatedness (SDT) | "I used my words to ask, tell, create" |
| **Evolve** | Bloom concept ladder + adaptive CEFR + world unlocks; growth mindset; identity (Commandment 5) | "I am becoming a storyteller / careful thinker" |

**The soil (constant, not a stage):**
- **Safety** — shame-free, confidence-before-correctness; Krashen affective filter is a precondition for encoding, not a courtesy.
- **Joy / Play** — play is the developmental engine; intrinsic motivation outlasts extrinsic reward (why XP/streaks/badges are banned).

Exam readiness (B1/C1) is a **byproduct of competence built through this arc** — never a drilled goal. There is **no test-prep / exam-format mode**. The game core is the pedagogy.

---

## 2. Scope

### V1 (this PRD)
- Game-core experience layer (Bee guide, worlds, missions, living progress) over the existing engines.
- Two net-new game-defining engines: **Story Path** (narrative) and **Bee Café Roleplay** (consequence interaction).
- Reskin the 5 live engines into their world fantasies.
- A1→C2 CEFR coverage model; three-loop adaptivity.
- Unified learning loop (Mistake Garden repair routing).
- Reflection cloud-sync + parent Snapshot + teacher assessment.
- Custom parent/teacher content: **Tier 1 (words) + Tier 2 (sentences)**.

### Non-goals (V1)
- AI writing correction / pronunciation scoring (V2, in-core only).
- Open social / friend / marketplace features.
- C2-only specialised exam tooling.
- Public sharing of custom content.

---

## 3. Game-Core Experience Model

The experience loop is **not** `Question → Right/Wrong → Next`. It is:

```
Enter a world → Meet Bee → Accept a mission → Use language to solve something
→ Train a brain skill → Repair mistakes in play → Unlock story/world → See a living world grow
```

Five wrapper elements convert any engine from drill into game:

1. **Bee** — a guide character who *needs* the child's help (reason to act).
2. **World map** the child *chooses* from (agency, never a forced rail).
3. **Mission framing** ("Bee is thirsty at the café") instead of "Question 1 of 5".
4. **Consequence, not verdict** — the world reacts; never "correct/incorrect".
5. **Living, unlocking world** — progress is a place that grows and reveals story; absence makes it quiet, never broken (no streaks).

---

## 4. World / Game Roster by Age Band

Age band is **fixed** (derived from DOB; see `packages/config/src/ageBands.ts`). Only CEFR difficulty and world availability adapt.

| Band | Worlds (live ✓ / planned ◻) | In-session arc | CEFR | Bloom ceiling | TTS |
|------|------------------------------|----------------|------|---------------|-----|
| **3-5** | Word Garden ✓, Sound Hunter ✓, Feeling Words ✓, mini Story tap ◻ | recognition → sound → tiny story | A1 | UNDERSTAND | auto, blocking |
| **5-7** | + Memory Match ✓, Bee Café (greeting) ◻ | recognition → recall → sound → café → story | A1–A2 | APPLY | auto after 3s, blocking |
| **8-10** | + Sentence Builder ◻, Fill-the-Blank ✓, **Mistake Garden** ◻, Language Switch ◻ | recall → usage → repair → story | A1–B1 | ANALYZE | tap-to-hear |
| **11-13** | + Rewrite & Tone ◻, Best Response ◻, Fix-the-Mistake ◻ | usage → evaluate → roleplay → reflect | B1–B2 | EVALUATE | tap |
| **14-17** | + Argue & Debate ◻, Creator Studio ◻, full roleplay ◻ | analyze → evaluate → **create** → reflect | B1–**C2** | CREATE | tap |

Two progression axes operate together: **across bands** the world *set* grows; **within a band** the daily arc always climbs the scaffolding ladder (recognition → recall → usage → production → reflection).

Hard gates (non-negotiable, apply to all content incl. custom): CREATE never under 14; working-memory choice caps (≈3/4/5-6/6-7/7-10 by band); TTS rules by age; shame-free, no scores.

### Engine ↔ skill ↔ CEFR coverage

| Skill trained | Engine | CEFR served |
|---------------|--------|-------------|
| Vocabulary recognition | Word Garden (flashcard) | A1–C1 |
| Listening / phonology | Sound Hunter (pronunciation) | A1–C1 |
| Active recall | Memory Match (meaning-to-word) | A1–B1 |
| Grammar / syntax | Sentence Builder, Fill-the-Blank | A2–B2 |
| Reading / comprehension | Story Path | A1–C1 |
| Speaking / interaction | Bee Café Roleplay | A1–B2 |
| Register / evaluation | Rewrite & Tone | B2–C1 |
| Argumentation | Argue & Debate | B2–C1 |
| Creation / output | Creator Studio (14+) | B1–C2 |
| Cognitive flexibility | Language Switch | cross-level |

---

## 5. Bloom Application (three layers)

Reuses shared `@pequemente/shared/types/bloom` and module mapping `engine/bloom.ts`.

1. **Game-level gate** — each world maps to a Bloom level; games above the band ceiling are hidden (`isLanguageGameAllowedForAge`).
2. **Question-level tag** — each question carries `bloomLevel`; Bloom ramps within a world as CEFR rises.
3. **Concept ladder (spine)** — the *same word* climbs Remember (Garden) → Understand (Match) → Apply (Sentence/Café) → Analyze/Evaluate (teen worlds) → Create (Creator) across SRS revisits. A word is never "done" at recognition.

---

## 6. CEFR Coverage & Three-Loop Adaptivity

CEFR access to authored outcomes is independent of age. Direct placement is capped at C1 for every age band; C2 is reached only through learning evidence. Age continues to govern task eligibility and presentation, including Bloom gates.

| Loop | Speed | Adapts | Direction | Visibility |
|------|-------|--------|-----------|------------|
| **Micro** (per item) | fast | SRS stage + difficulty knobs (choices, distractors, audio speed) | bidirectional | silent |
| **Meso** (session window) | medium | evidence-based CEFR level up/down, floor A1, independent of age | bidirectional | silent (down reframed "easier words for confidence") |
| **Macro** (capability) | slow | world/game unlocks | **one-way** | celebrated |

Rules:
- Learning evidence can advance CEFR at any age; world access still **never bypasses age/Bloom gates**.
- Struggle triggers **soft adaptation first** (scaffold + lower in-game difficulty) before any CEFR step-down.
- **Unlocks are never revoked.** On level-down, content + difficulty step down and selection nudges toward confidence worlds; an already-unlocked world is never re-locked (re-locking = shame).

---

## 7. Display Logic (solving the long list)

A world is shown-and-playable when **all** hold:

```
age >= game.minAge
AND Bloom-allowed for band
AND (game.minCEFR ? unlockedCEFR >= game.minCEFR : true)
AND game.available
```

Then curated for scale:
- **"Today with Bee"** — Daily Mission's 1–3 worlds + a couple featured; full map one tap deeper.
- **Tile cap by band** — never exceed the band's working-memory budget.
- **Regions** — group worlds (Vocabulary Valley, Story Hills, Talk Town, Repair Garden) for hierarchical navigation.
- **Locked = visible but dimmed**, collapsed into a single "more coming" tile (the shame-free unlock mechanic). Age-gated-out worlds are not teased.

---

## 8. Custom Practice Lane

A parallel lane to the adaptive daily path (`engine/practiceFocus.ts`):
- **Review-down** (below current level) — always allowed; does **not** move adaptive level.
- **At current level** — counts toward progression.
- **Reach-up** — to any level already available through placement or evidence, independent of age.
- Entry picker: **"Beginner" = A1 + full scaffolding (not a new CEFR level)**; authored CEFR options are age-independent. Placement is an entry estimate, capped at C1 for every age band, not proof of mastery; the adaptive engine takes over.

---

## 9. Custom Content — Parent & Teacher Push (Progressive Enrichment)

Custom words flow **into** the locked system (same worlds, Bloom, SRS, gates) — never around it. Flexibility is in *how much they provide*:

| Tier | They push | We auto-fill | Worlds powered | V1? |
|------|-----------|--------------|----------------|-----|
| **1** | word + meaning | TTS, distractors (same-CEFR pool) | Word Garden, Sound Hunter, Memory Match | ✓ |
| **2** | + example sentence | blank/scramble generation | + Sentence Builder, Fill-the-Blank | ✓ |
| **3** | + scenario/image/audio | — | + Bee Café, Story Path, targeted Mistake Garden | V2 |

Flow into the system: SRS scheduling, Mistake Garden repair, reflection, and reporting — **but custom packs run in the focused-practice lane and do NOT move adaptive CEFR** (clean signal; teachers/parents see mastery of their material without gaming the engine).

Gates custom content cannot escape: age + CEFR tag (defaults to child); Bloom ceiling; working-memory caps; shame-free + no scores.

Safety & ownership (locked): **parent → own children only, auto-checked** (profanity/PII/length/age-appropriateness); **teacher → class assignment, review-gated**; no public sharing in V1. Pushing it is the pusher's responsibility (trust-but-audit).

Data: today's `parent_custom_words` (word, language, definition) covers Tier 1 with no schema change; Tier 2 adds one `example_sentence` column. `teacher_word_assignments` already supports list + due date + progress.

---

## 10. The Unified Learning Loop (Express + Remember in motion)

```
Attempt → detect (qualityRank) → classify mistake type
   → gentle explain (never "wrong")
   → route to repair world (Mistake Garden):
        word miss   → Word Garden
        word order  → Sentence Builder
        listening   → Sound Hunter
        agreement   → Fix-the-Mistake
   → re-test in context (Bee Café / Story Path)
   → SRS reschedules the weak concept (confidence-before-correctness)
   → end-of-session reflection (age-tiered)
```

`MistakeType` enum + `engine/mistakes/` (pure classify → route). The child never sees a wrong-count — only Bee needing help in the Repair Garden, then succeeding later in context.

### 10.1 V1 Decisions — locked (psychologist + brain-trainer lens)

*Principle: minimum **but genuinely valuable**. We do not ship a hollow repair loop for MVP's sake — every recorded mistake must change the repair the child experiences.*

- **D-M1 — Two layers, one source of truth each.** The SR engine already owns *which concepts are weak* (auto-demote on `qualityRank` 2–3 in `spacedRepetition.ts`) and silently reschedules them — this is the safety net and is **not** rebuilt. The Mistake Garden owns a **new, separate** record of *what kind of error* occurred, for targeted repair + parent/teacher insight. The Garden never re-derives mastery; it reads weakness signals.
- **D-M2 — Classification depth is bounded by shipped engines, not by ambition.** A `MistakeType` is only recorded when a live engine can detect it deterministically. **V1 first slice detects `recall`, `meaning`, `pronunciation`** (flashcard / meaning-to-word / pronunciation formats that exist today). The richer types (`word-order`, `gender-article`, `false-friend`, `comprehension`) are in the enum but **activate automatically when their detecting engines ship** (Sentence Builder, Bee Café, Story Path) — no schema migration. This is the line that keeps V1 *minimum but real*: three types, each with a distinct repair, beats one hollow `recall`-only type.
- **D-M3 — `MistakeEvent` is durable, append-only, offline-first.** Stored in **IndexedDB** (durable gameplay state per platform policy) → SyncQueue → Cloud canonical for reporting. **Data-minimization (GDPR/child):** record concept IDs + `mistakeType` + `qualityRank` only — **never** the child's free text or audio.
- **D-M4 — Anti-flood (so repair stays meaningful, not busywork).** At most **one *open* event per `(conceptId × mistakeType)`**; repeats bump `failCount`, they do not spawn new plants. Visible garden items are **capped by the working-memory band** (3 / 4 / 5–6 / 6–7), surfacing most-failed + most-overdue first.
- **D-M5 — The Garden appears only when there is real work to do.** It is shown **only when ≥ 1 open plant exists** — never a manufactured end-of-session chore. (Decided through the child-psychology lens: repair must be authentic to build a careful-thinker identity, not performative.)
- **D-M6 — Repair must be earned, and use a different format.** A plant blooms (event closed) after **two** `qualityRank` 0–1 repairs for ages 8+ (guards against a lucky guess) and **one** for ages 3–7 (confidence-before-correctness). The repair is presented in a **different format than the one that failed** (`seenInFormats` enables this).

### 10.2 Known Gaps & Future Roadmap (honest)

| Capability | V1 (now) | Gap / why deferred | Planned fix |
|---|---|---|---|
| Mistake detection breadth | `recall`, `meaning`, `pronunciation` | `word-order` / `gender-article` need production engines not yet built | Activates with Sentence Builder + Bee Café (Phase 2) and Story Path — enum already supports it |
| Repair routing | route to existing Word Garden / Sound Hunter | rich "repair-in-context" (Café/Story) is later | Phase 2 wires Café/Story as repair contexts |
| Parent/teacher mistake patterns | per-child Mistake Map summary | class-wide pattern → reteach needs cloud rollups | Phase 5 reporting (cloud-first heatmap) |
| Free-text error analysis (teens) | not captured (privacy-minimized) | safety pipeline + consent depth required | V2, consent-gated, server-enforced visibility |

---

## 11. Reflection System

Age-tiered modality (existing `engine/reflection/`): 3-5 confidence · 5-7 know/guess · 8-10 strategy · 11-17 text. End-of-session cadence (3-7 every session, 8-10 every 2nd, 11-17 every 3rd). Never blocks the session.

**Cloud-sync (decision locked):** reflection is promoted from localStorage-only to the offline-first path (IndexedDB durable + SyncQueue → cloud canonical) so cross-device parent and cloud-first teacher reporting works.

Privacy by age + consent:
- 3-10 (tap choices) → structured, low-sensitivity → parent + teacher (aggregate).
- 11-14 (free text) → structured signal always; **text consent-gated**; parent yes, teacher aggregate only.
- 15-17 → + **privacy/visibility toggle** (Commandment §9); child controls visibility.

Raw teen free text **never** enters the class view by default (server-enforced).

---

## 12. Reporting — One Signal Set, Two Audiences

Internal mastery analytics for parent/teacher are explicitly permitted (Commandment 3); the **child never sees scores**.

| Signal | Teaches the child | Assesses for teacher/parent |
|--------|-------------------|------------------------------|
| `qualityRank` | SRS scheduling, repair routing | mastery state, accuracy trend |
| `mistakeType` | Mistake Garden routing | class-wide mistake patterns → reteach |
| SRS stage | difficulty + Bloom ladder | learning vs mastered per concept |
| reflection signal | metacognition prompt | participation + strategy growth |

- **Parent — Weekly Snapshot Lite:** reflection summary, Mistake Map summary, one shame-free home-practice suggestion, growth vs *past self* only (no peer ranking under 11).
- **Teacher — assessment screen:** mastery heatmap (state, not rank), aggregate reflection engagement, **class-wide mistake patterns → recommended repair world**, per-assignment view filtered to pushed material. Assessment = mastery-state + mistake patterns; reflection is participation, never graded.

---

## 13. Curriculum Coverage & Exam Readiness (honest)

- **Grammar:** taught inductively (Sentence Builder, Rewrite & Tone, Mistake Garden, concept ladder) — a genuine strength across A1→C2.
- **B1:** largely covered (practical communication + controlled grammar + everyday reading/listening).
- **C1/C2:** competence built (vocabulary range, grammar, Debate, Rewrite, Creator) — but **not auto-certified**. Open graded writing/speaking is the remaining gap, addressed **in-core in V2** (gentle AI coaching inside Creator/Roleplay — never scores, never exam framing).

Claim discipline: V1 = *"builds real skill and confidence; prepares the foundation for B1/B2."* We teach toward the exam; we do not promise to certify.

---

## 14. Architecture & Storage Alignment

- **Gameplay** = offline-first: localStorage (UI guard) → IndexedDB (durable) → SyncQueue → Cloud (canonical after sync).
- **Reporting + custom content authoring** = cloud-first (cloud is source of truth; IndexedDB for resumability/offline play of synced packs).
- **RLS** on every table; parent sees only own children, teacher only own class. Browser anon key only; service_role server-side only.
- Module keeps domain logic in `engine/` (pure, no React/DOM); reflection engine stays dependency-free (clean detach seam).

---

## 15. Commandment Compliance Checklist

- [x] No test-style A/B/C/D quiz UI — consequence scenarios only (Bee Café, Story Path).
- [x] No points/stars/badges/XP/streaks/child leaderboards — living world + identity milestones.
- [x] Failure = data; mistakes route to repair, never shamed.
- [x] Build identity ("you are becoming…"), compare to past self only (<11 no peer ranking).
- [x] Bloom age gates hard (no CREATE <14).
- [x] Working-memory caps + TTS-by-age enforced.
- [x] Reflection is a first-class engine step, not optional decoration.
- [x] Consent/role are cloud truth; localStorage is cache only.

---

## 16. V1 Build Slices (sequenced)

1. **Game-core wrapper** — Bee + world map + mission framing + living progress (near-zero engine risk).
2. **Story Path + Bee Café Roleplay** — the two game-defining engines (answer the "feels forced" gap).
3. **Mistake Garden** — `MistakeType` enum + classify/route engine.
4. **Reflection cloud-sync** — promote to IndexedDB + SyncQueue + cloud store.
5. **Reporting** — parent Snapshot + teacher assessment over the one signal set.
6. **Custom content Tier 1 + Tier 2** — parent-private auto-checked + teacher class review-gated.
7. **Reskin live engines** into world fantasies; finish Sentence Builder.
8. **CEFR C2 extension** + world-unlock thresholds.

Each slice ships with focused validation: `engine.test`, `ageBand.test`, `stateTransitions.integration`, `content.compliance`, `pedagogyRules.compliance`.

---

## 17. Out of Scope / V2

- In-core AI coaching (writing/speaking feedback) for Creator/Roleplay — shame-free, no scores.
- Custom content Tier 3 (scenarios/audio) + Custom Content Pack model.
- Full Language Switch + Creator Challenge depth, Grammar Gym, Culture Detective.
- Teacher↔teacher / family sharing, buddy missions (post safety architecture).
