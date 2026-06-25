# Bee Café — Adaptive, Mistake-Aware Roleplay (Spec V1)

> **Status:** Approved for build (slice 1). Supersedes the static single-scenario
> Bee Café. Engine stays pure; adaptivity is content + selection driven.
>
> **Canonical authorities:** `.github/copilot-instructions.md` (Ten Commandments,
> Bloom gates, working-memory caps, TTS, storage), `LANGUAGE_BEE_GAME_CORE_PRD.md`,
> `LANGUAGE_AGE_RULES.md`, `REFLECTION_GATE_SPECIFICATION_V1.1.md`.
>
> **Code anchors:** `engine/beeCafe.ts` (pure engine), `content/beeCafeContent.ts`
> (authored scenes), `BeeCafeGame.tsx` (renderer), `engine/mistakes/*` +
> `types/mistakes.ts` (Mistake Garden), `domain/worldRegistry.ts` (home placement).

---

## 1. Vision

Bee Café is the **flagship "use the language" experience** — the wow moment for
child, parent, and teacher. The child helps **Bee** through short, real-life
scenes and chooses *what to say* in the **target** language, with narration in
the **support** (comfort) language.

Two product upgrades over the current static café:

1. **Age- & CEFR-adaptive conversation.** The same context (e.g. ordering) scales
   from "Hola." (A1, age 5) to "Good morning, could I have a cocoa, please?"
   (B2, age 14). Beat count, choice count, register, and grammar load all adapt.
2. **Mistake-aware, shame-free.** Real life includes ordering or delivering the
   *wrong* thing, or a grammar slip (wrong gender/article, wrong word). The café
   **reflects it back gently and offers repair in conversation** — never
   "wrong", never "game over", never a dead-end. Mistakes become data that feed
   the existing **Mistake Garden**.

**Teaching goal:** grammar and the rules of the language are taught **inside the
conversation**, in context, age-appropriately — not as drills.

---

## 2. Non-negotiable guardrails (Ten Commandments mapping)

| Rule | How Bee Café honours it |
|------|--------------------------|
| #1 No quiz framing | No A/B/C/D, never "correct/incorrect". Choices vary by **warmth** and **goal-fit**; the café reacts **in fiction**. |
| #2 Feedback timing | Reaction shown < 3s for 5–7 (auto/blocking TTS). |
| #3 No extrinsic rewards | No points/stars/badges/streaks. Progress = the scene + the living garden. |
| #4 Enable failure, never punish | Every off-target choice gets a **kind repair** + optional retry. No dead-ends (AC2.1). |
| #6 Compare to past self | Repairs bloom the child's own Mistake Garden — no peer ranking. |
| Bloom gates | Café = **APPLY**; gated by `isBloomAllowedForAge` → not served below 5–7. Teen layers may add EVALUATE choices (never CREATE under 14). |
| Working-memory caps | `BEE_CAFE_CHOICES_BY_BAND` (2/3/3/4/4) already enforced; new `cappedBeats()` enforces beat ceilings. |
| TTS by age | `usePromptTts`: auto+blocking 3–7, tap 8+. Narration in **support** language. |
| Storage | Mistake events: IndexedDB → SyncQueue → Cloud. Data-minimized: concept id + type + qualityRank only. No child free text/audio. |
| i18n | All UI chrome via `tUI`; scene copy via localized content packs. No hardcoded strings. |

---

## 3. Architecture — the 7-layer chain

```
Scenario Engine        engine/beeCafe.ts (pure FSM: beats, warmth, outcome, repair, SRS)
   ↓
Scenario Pack          one real-life CONTEXT (café / birthday / school …) in the catalog
   ↓
Age Variant            per band: beat count, choice count, accuracy-axis on/off, mistake set
   ↓
CEFR Variant           per level A1–B2: phrase register, length, grammar load
   ↓
Language Pair Content   (target × support) localized strings  (en/es now; fr/hi later)
   ↓
Mistake Rules          per-choice outcome + mistakeType + repair reaction → Mistake Garden
   ↓
Game UI Renderer       BeeCafeGame.tsx + CafeScene + Bee (world-class placement)
```

**Design principle (DRY):** a scenario is decomposed, not duplicated:

```
Scenario = Context  ×  Communicative Function  ×  CEFR tier
           (engagement)  (pedagogical payload)     (difficulty)
```

The **function** is the real backbone and SHOULD reference the (currently empty)
`data/functions/` taxonomy so the Café becomes the delivery vehicle for it —
one coherent system, not two.

### 3.1 Scenario catalog (replaces the closed `theme` union)

Today `theme: 'order' | 'greet' | 'travel'` is a closed union — the exact smell
flagged in §24. Replace with a **data-driven catalog**:

```ts
interface ScenarioPack {
  readonly scenarioId: string;          // 'cafe-order', 'birthday-party', 'school-newkid'
  readonly context: string;             // engagement skin id
  readonly functions: readonly string[]; // e.g. ['greet','request','thank'] (functions taxonomy)
  readonly ageBands: readonly AgeBand[]; // which bands this pack targets
  readonly cefrTiers: readonly CEFRLevel[]; // authored tiers (A1..B2)
  // beats authored per (cefr tier); selector trims by age + caps choices by band
}
```

Adding a new context = **adding a catalog entry + content**, never editing engine
logic. Selector picks the best `(context, cefr ≤ child level, age-eligible)` match.

---

## 4. The two-axis choice model (the heart of "mistake-aware")

Each choice carries **two independent axes** — keep them separate:

1. **Warmth** (social register) — *existing*: `warm | neutral | shy`. Never
   right/wrong; "shy" is shy, not an error. Feeds SRS quality 0/1/2.
2. **Outcome** (goal-fit / grammar) — *new*: `on-target | off-target`. Did the
   utterance achieve Bee's goal and respect the language rule?
   - `on-target` → scene advances, warmth colours the reaction.
   - `off-target` → **gentle in-fiction repair** + optional retry; carries a
     `mistakeType` from the existing taxonomy.

```ts
type ChoiceOutcome =
  | { kind: 'on-target' }
  | { kind: 'off-target'; mistakeType: MistakeType; repair: string /* support-lang */ };
```

### 4.1 Off-target = repair, not verdict (AC2.1 / Commandment #4)

Example (Bee wanted cocoa; child orders juice):

> "Oh — a *juice*? 🧃 Bee was dreaming of warm cocoa. Want to try the cocoa, or
> keep the juice — both are lovely!"

Rules:
- The scene **always advances** (keeping the juice is a valid, kind ending).
- A **retry** is offered (try again at the same beat) — optional, never forced.
- No "wrong", no red X, no score loss, no game-over.

### 4.2 Mistake types taught in conversation (reuse existing `MistakeType`)

`recall | meaning | pronunciation | comprehension | word-order | gender-article | false-friend`

Café naturally surfaces, by age:
- **gender-article** — "*la* cacao" vs "*el* cacao" (es/fr articles in context).
- **word-order** — scrambled polite request at B1+.
- **false-friend** — "actualmente" ≠ "actually" for teens.
- **comprehension** — answering a different question than asked.

An off-target choice with `qualityRank ≥ 2` → `recordMistake()` →
**Mistake Garden** plant → later **repair in a different format** (AC3.7).
This finally wires Café as the **repair context** the PRD reserved.

> ⚠️ Update `classify.ts`: `bee-cafe` currently hard-maps to `false-friend`.
> With explicit per-choice `mistakeType`, the café reports the *actual* type.

---

## 5. Age-adaptivity matrix

| Band | Beats | Choices | Accuracy axis | Mistake types introduced | Bloom |
|------|-------|---------|---------------|--------------------------|-------|
| 3–5  | — (not served; APPLY-gated) | — | — | — | — |
| 5–7  | 3 | 3 | **off** (warmth only — fully forgiving) | none | APPLY |
| 8–10 | 4 | 3 | **on** (soft) | gender-article, recall | APPLY |
| 11–13| 5 | 4 | **on** | + word-order, comprehension | APPLY→EVALUATE |
| 14–17| 6 | 4 | **on** | + false-friend, register nuance | APPLY→EVALUATE |

- Beat ceilings respect attention spans (§17). New `cappedBeats(beats, band)`
  mirrors `cappedChoices` (single source of truth in the engine).
- Choice ceilings already enforced by `BEE_CAFE_CHOICES_BY_BAND`.
- For 5–7 the accuracy axis is **off**: every choice is on-target (warmth only),
  so the youngest never experience a "miss" — purely confidence-building.

---

## 6. CEFR complexity tiers (A1–B2, the Café ceiling)

Same context, scaled register/length/grammar:

| Tier | Register & grammar load | Example (order) |
|------|--------------------------|-----------------|
| A1 | 1–2 words, no grammar trap | "Cocoa, please." |
| A2 | short sentence, article in view | "I'd like a cocoa." |
| B1 | polite frame, gender/article live | "Could I have a hot cocoa, please?" |
| B2 | nuance/register choice, false-friend trap | "Would it be possible to get a cocoa, not too sweet?" |

Selector picks the **highest authored tier ≤ child's current CEFR**; falls back to
the nearest lower tier (never blocks the scene).

---

## 7. Slice 1 scope (build now) vs later

**Slice 1 (V1) — 3 contexts × A1–B2, en/es:**

| Context | Anchor ages | Functions |
|---------|-------------|-----------|
| ☕ Café (order) — upgrade existing | 5–10 | greet, request, customize, thank |
| 🎂 Birthday party | 5–10 | invite, congratulate, offer/accept, express excitement |
| 🎒 School / new classmate | 8–13 | introduce self, ask permission, ask for help |

3 contexts × 4 CEFR tiers = **12 scenario variants**. Every age band gets ≥2
contexts and a real difficulty climb.

**V1.1 (next):** 🛒 Market/shopping, 🧭 Lost/directions, 🤝 Making plans (teen).
Add target languages **fr + hi** (Language Pair Content layer — deferred per
"build product first").

**V2 backlog — future contexts (note only, not scheduled):**
School · Birthday Party · Playground · Classroom · Family Dinner · Sports Club ·
Library · Shop · Doctor Visit\* · Travel / Airport · Bus / Train ·
Museum / Field Trip · Friend's House · Café · Festival / Culture Day.

> \* **Doctor Visit:** must be framed as *social* language only (helping a friend,
> asking how someone feels). NEVER diagnosis/treatment/medical-advice copy
> (Safety Copy Rule). Approve copy explicitly before authoring.

---

## 8. Content authoring (external-AI pipeline)

Authored via the external-AI paste-back workflow, then **compliance-reviewed**
in-repo. Each generated pack must pass:
- All 4 target-language obligations honoured for the slice's languages (en/es now).
- No banned reward/verdict words; no medical/clinical framing.
- Every beat has a kind reaction for **every** warmth (no dead-ends).
- Every off-target choice has a **repair** string + valid `mistakeType`.
- Choice/beat counts within the age matrix before engine capping.

A generation prompt template will be produced per pack (mirrors the C2-words
prompt pattern) when we start authoring.

---

## 9. UI placement (world-class)

- Bee Café is the **flagship** — give it **hero/featured** placement on the
  home (`home-v2`), not a generic tile buried in a region row.
- Honour `WORLD_TILE_CAP_BY_BAND`; the hero does **not** crowd out the
  working-memory cap on playable tiles.
- Scene renderer (`CafeScene` + `BeeCharacter`) gets the polish budget: warm
  café art, Bee reactions per warmth, gentle repair animation (no red/error
  styling — repair uses a curious, friendly visual, not a failure visual).
- Detailed UI/motion spec to follow once engine + content land.

---

## 10. Implementation plan (phased, after spec sign-off)

1. **Engine** — add `cappedBeats()`; add `ChoiceOutcome` (on/off-target) +
   repair/retry transitions to `beeCafe.ts`; keep purity (no React/storage/Random/Date).
2. **Catalog** — introduce `ScenarioPack` + `SCENARIO_CATALOG`; replace closed
   `theme` union; extend `buildBeeCafeScenario(target, support, cefr, ageBand)`.
3. **Selection** — best-fit (context, cefr ≤ level, age-eligible) + beat trim.
4. **Mistake wiring** — off-target → `recordMistake()`; per-choice `mistakeType`;
   update `classify.ts`; add `bee-cafe` as a routable repair context.
5. **Renderer** — pass `sessionKey.cefrLevel` + `ageBand`; render repair/retry;
   hero placement.
6. **Content** — author 12 packs (en/es) via external AI; compliance review.

### Test contract (compliance gates — must pass to ship)
- `beeCafe.test.ts` — beats/choices capped per band; off-target always advances;
  retry never dead-ends; no warmth produces "wrong".
- `ageBand.test.ts` — accuracy axis off for 5–7; on for 8+.
- `bloom.test.ts` — APPLY gate; no CREATE under 14.
- `content.compliance.test.ts` — no banned words; every warmth has a reaction;
  every off-target has a repair + valid mistakeType.
- `stateTransitions.integration.test.ts` — full scene → SRS signals + Mistake
  Garden events.
- `pedagogyRules.compliance.test.ts` — Ten Commandments mapping (§2).

---

## 11. Open decisions (track here)

- [ ] Retry limit per beat (1 retry, then accept-and-advance?) — proposed: 1.
- [ ] Should 8–10 see grammar mistakes (gender-article) or only goal-fit first? —
      proposed: gender-article on, kept very gentle.
- [ ] Hero placement: dedicated hero card vs. enlarged tile in Grammar Grove.
