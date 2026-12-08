# LanguageBee — Implementation Plan & Acceptance Criteria

**Version:** 1.0
**Date:** 2026-06-24
**Status:** Ready for build
**Spec:** [`LANGUAGE_BEE_GAME_CORE_PRD.md`](./LANGUAGE_BEE_GAME_CORE_PRD.md)
**Authority:** `.github/copilot-instructions.md` (Ten Commandments) + `doc/architecture/01_PRODUCT_PRINCIPLES/README.md`

> Each phase is independently shippable, has its own validation, and does **not**
> touch the SRS engine unless stated. Phases are ordered so the "feels forced"
> gap is closed earliest. UAC = User Acceptance Criteria (testable, behaviour-level).

---

## Platform dependency — App-Shell & Companion (cross-module, owned by platform)

> The installable full-screen "app feel" and the companion guide are **platform-wide**
> concerns, not LanguageBee-only. LanguageBee is the **reference adopter**.

**Phase S — PWA App-Shell (DONE, foundation):**
- `manifest.json` linked in `index.html`; iOS/theme/full-screen meta added; manifest polished (`display_override: fullscreen`, scope, categories). Every module inherits this — no per-module work.
- Install affordance shipped: `useInstallPrompt` captures `beforeinstallprompt` before mount; `InstallAppButton` renders on the parent control bar only when installable (shame-free, parent surface).
- App icon: `public/icon.svg` (maskable) resolves the install-icon blocker. **Still recommended:** real PNG `logo192/512` for iOS `apple-touch-icon` fidelity (SVG covers Android/desktop install; `favicon.ico` is the iOS fallback today).

**Phase S+1 — Companion slot (abstraction DONE, rollout phased):**
- `ModuleManifest` now carries an optional `companion` (`name`, `avatar`, `persona`); LanguageBee fills it with **Bee** as the reference. The character is per-module; only the slot is shared.
- Rollout is **module-by-module** (Bee first, then others). Do **not** rewrite all module UIs at once.

**Age-band skins — ALREADY SATISFIED (one engine, no new code):**
- Maturity skins (radius/motion/density/weight) live in the existing token engine: each age band auto-selects a default theme (`candy-land` 3-5 … `cyber-core` 14-17), and `isThemeAppropriateForAge` gates theme choice to **±1 age band**, so 3-7 stays playful and 11-17 stays not-babyish. A parallel `data-age-band` layer would duplicate this (DRY) — intentionally **not** added.

---

## Phase P — Platform Game-Feel & Home Hub (cross-module, owned by platform)

> Builds on what already exists — the per-theme **motion tokens**, the CSS
> `prefers-reduced-motion` block, `useReducedMotion()`, and `useSoundEffects()`.
> All new pieces live in a shared `apps/web/src/platform/feedback/` layer and are
> consumed via `GameShell` / `ModuleRenderer`, so **every module inherits them**
> with no per-module rewrite. Gaps confirmed: **no haptics, no Lite Mode**.

**P1 — Lite Mode engine (net new, platform-wide):**
- Auto-detect low capability (`navigator.deviceMemory` ≤ 4, `hardwareConcurrency` ≤ 4, `connection.saveData`, or `prefers-reduced-motion: reduce`) → set `html[data-lite="on"]`; add a manual parent/device toggle (device preference, localStorage-only — allowed).
- CSS reads `data-lite` to degrade juice (zero non-essential transforms/particles, reuse the existing reduced-motion block). **TTS and gameplay are never degraded.**
- AC P1.1 On a forced low-power signal, `data-lite="on"` is set and confetti/particle layers are suppressed. AC P1.2 Toggle persists per device and never blocks a session. AC P1.3 TTS-by-age timing is unaffected.

**P2 — Haptics port (net new, platform-wide):**
- `useHaptics()` over the Vibration API; age-tuned patterns (softer/none for 3-5), OFF by default, single global toggle; no-op where unsupported or in Lite Mode.
- AC P2.1 Haptics fire only when enabled and supported. AC P2.2 No haptic on `qualityRank 3` that could read as "buzzer/punish" (shame-free). AC P2.3 Disabled automatically in Lite Mode.

**P3 — Sound port (standardize existing, platform-wide):**
- Promote `useSoundEffects` to the platform sound port: shame-free cues only (no "wrong" buzzer), 3-5 default to gentle/no startle, Lite Mode mutes optional SFX; never gates progression on audio.
- AC P3.1 No failure/buzzer sound on child mistakes. AC P3.2 Optional SFX muted in Lite Mode; TTS unaffected.

**P4 — Shared interaction primitive (net new, platform-wide):**
- A `Pressable` wrapper applying press/hover juice **only** through existing tokens (`--theme-press-scale`, `--theme-hover-*`, `--theme-duration-*`) + optional haptic/sound hooks. Age-correct touch targets via existing `--theme-touch-target`.
- AC P4.1 One primitive drives press feedback across modules. AC P4.2 Respects reduced-motion/Lite Mode. AC P4.3 Touch target ≥ band minimum.

**P5 — Home Hub (registry-driven, swappable layout — V1 BUILT):**
- `HomeHub` lists modules for the child's age band from the registry (never hardcoded) and renders them through a swappable `HomeHubLayout` strategy over a **stable `HomeHubLayoutProps` contract**. V1 ships `WorldHubLayout` (mobile-first card hub, age-band sizing, companion badge); the **living-map is a future drop-in strategy** — swapping it changes zero data wiring, so V1 → V2 cannot break.
- Wired into the isolated `ThinkFeelGameView.v2.tsx` reference **only** — the live `/`, `/teacher`, `/parent` flows are untouched; teacher/student flows unaffected.
- App icon upgraded to a polished gradient spark mark (`public/icon.svg`). Real PNG `logo192/512` for iOS still a design task.
- AC P5.1 Hub renders every registered module from the registry (no hardcoding). AC P5.2 Companion slot shows per-module character or neutral fallback. AC P5.3 Age-band skin + Lite Mode honored.

**Out of this phase / design tasks:**
- Real PNG `logo192/512` app icons for iOS `apple-touch-icon` fidelity — **design task** (SVG covers Android/desktop today).
- Gesture system and landscape support — deferred (track separately).

---

## Guardrails (apply to every phase)

- No quiz UI (A/B/C/D), no points/XP/stars/badges/streaks, no child-facing scores or "correct/incorrect".
- Bloom + age-band + working-memory caps + TTS-by-age enforced on **all** content (incl. custom).
- Storage: gameplay offline-first (localStorage cache → IndexedDB durable → SyncQueue → Cloud canonical); reporting + authoring cloud-first; RLS on every table; anon key in browser only.
- Domain logic stays in `engine/` (pure, no React/DOM). Reflection engine stays dependency-free.
- Every phase ships: `engine.test`, `ageBand.test` (minAge-1 locked / minAge allowed), `*.compliance.test` (pedagogy + content), and integration tests for state transitions.

---

## Phase 0 — Foundations (enums & gates)

**Goal:** shared vocabulary the later phases depend on; no user-visible change.

**Scope**
- Extend `CEFRLevel` to add **C2**. Keep the compatibility access map consistent across all five age bands; it must not gate authored CEFR access.
- Add `MistakeType` enum + `BrainSkill` enum to `packages/shared/src/types/languagebee.ts`.
  - `MistakeType` is **full** (`recall`, `meaning`, `pronunciation`, `word-order`, `gender-article`, `false-friend`, `comprehension`) but tag each with a `detectableFrom` engine so V1 only emits `recall` / `meaning` / `pronunciation` (PRD D-M2). No migration when later engines light up the rest.
- Add the `MistakeEvent` record shape (`conceptId`, `targetLanguage`, `mistakeType`, `gameFormat`, `qualityRank`, `failCount`, `lastFailedAt`, `repaired`, `repairedAtIso`, `sessionId`, `createdAtIso`) — durable, append-only, data-minimized (no child free text/audio).
- Tag each game type with `brainSkill` (mirror existing `bloomLevel` tagging).

**Acceptance Criteria**
- [ ] AC0.1 `isLevelAllowedForAge('C2', ageBand)` is `true` for every existing age band; age still gates tasks through Bloom and world eligibility.
- [ ] AC0.2 Every `LanguageGameType` resolves to exactly one `BrainSkill` and one `BloomLevel`.
- [ ] AC0.3 No existing test regresses (full languagebee suite green).
- [ ] AC0.4 Every `MistakeType` declares a `detectableFrom` engine; the V1-detectable subset is exactly `recall` / `meaning` / `pronunciation`.

---

## Phase 1 — Game-Core Wrapper (worlds, Bee, missions, living progress)

**Goal:** the existing 5 engines *feel* like a game; near-zero engine risk.

**Scope**
- World registry layer over existing games (id, fantasy name, region, minAge, minCEFR, Bloom).
- Home reskinned to **"Today with Bee"** + grouped **Regions**; tile count capped per band.
- **Daily Mission** shell composing 1–3 worlds into a themed arc (length by attention span).
- Living-progress visual (garden/hive grows; quiet on absence; **no** streak/XP).
- Locked worlds shown dimmed + collapsed "more coming"; age-gated-out worlds hidden.

**Acceptance Criteria**
- [ ] AC1.1 A child sees a named world + a mission reason ("Bee needs water"), never "Question 1 of 5".
- [ ] AC1.2 Visible playable tiles never exceed the band cap (3 / 4 / 5–6 / 6–7 / up to 10).
- [ ] AC1.3 A 7-year-old sees Sentence Builder as "coming soon" and never sees Debate at all.
- [ ] AC1.4 After absence, the world is "quiet" with no loss/streak-break copy anywhere.
- [ ] AC1.5 No points/XP/badge UI exists; progress is shown as a living place.
- [ ] AC1.6 Free play remains available alongside the Daily Mission (agency preserved).

### Home UX decision — "Bee's Garden" hub layout (LOCKED)

The LanguageBee module home is built on the platform `HomeHubLayout` strategy seam (P5), so V1 → V2 is a drop-in layout swap with **zero data-wiring change**.

- **V1 (BUILD NOW) — "Today with Bee" card-first home.** Bee greets (TTS by age) → one hero **Daily Mission** CTA → a simple **world row** below → living garden as a *secondary* view. Ships directly on `WorldHubLayout`; lowest risk; mobile-first; age-band skin + companion (🐝) slot reused.
- **V2 (DOCUMENTED — do not build yet) — "living-garden" home.** Progress *is* the map: worlds are plants/regions that visibly grow in place as mastery climbs; the Daily Mission surfaces inside the garden rather than as a separate card. Implemented as an alternate `HomeHubLayout` strategy over the same `HomeHubLayoutProps` contract — swapping it must not require engine, registry, or data changes. Still bound by all guardrails (no XP/streaks/scores; quiet-on-absence; living place, not bars).

Rationale: V1 ships on the foundation already built and proven via `/play-v2`; V2 is the richer "living map" evolution the swappable-layout seam was designed for, so committing to V1 now cannot block or rework V2 later.

---

## Phase 2 — Story Path + Bee Café Roleplay (the game-defining engines)

**Goal:** add narrative + consequence interaction — the two engines that make it a game, not a trainer.

**Scope**
- **Story Path**: choose a language action to advance a scene; unlocks next scene. Age variants (3-5 picture+1 audio choice → 14-17 alternate ending/dialogue).
- **Bee Café Roleplay**: consequence scenarios (help Bee order/greet/travel). Choices are *consequence-based*, never labelled right/wrong.
- Both consume `sessionKey.language` + `sessionKey.cefrLevel`; both shame-free; both feed SRS.

**Acceptance Criteria**
- [ ] AC2.1 Story Path advances on a *chosen language action*; a less-ideal choice still advances with a gentle consequence (no "wrong", no dead-end).
- [ ] AC2.2 Bee Café presents a scenario + consequence, never an A/B/C/D quiz frame or "correct/incorrect".
- [ ] AC2.3 Both engines respect the band's working-memory choice cap.
- [ ] AC2.4 Ages 3-7: TTS auto-plays and blocks until complete; ages 8+: tap-to-hear.
- [ ] AC2.5 Completing either updates SRS for the practised concepts.

---

## Phase 3 — Mistake Garden (unified repair loop)

**Goal:** mistakes become playable repair, routed by type.

**Scope**
- `engine/mistakes/` pure functions: `classify(attempt) → MistakeType`, `routeToWorld(MistakeType) → gameType`.
- **V1 detection = engines that exist today: `recall`, `meaning`, `pronunciation`** (PRD D-M2). `word-order` / `gender-article` etc. stay in the enum but only activate when Sentence Builder / Café / Story Path ship — no migration.
- `MistakeEvent` log in **IndexedDB** (durable) → SyncQueue → Cloud; data-minimized (concept IDs + type + qualityRank only).
- Anti-flood: **one open event per `(conceptId × mistakeType)`** (repeats bump `failCount`); visible plants **capped by working-memory band**, most-failed/overdue first.
- Garden surfaces at session end **only when ≥ 1 open plant exists** (never manufactured busywork — PRD D-M5).
- Repair uses a **different format** than the one that failed; bloom after **2** `qualityRank` 0–1 (8+) / **1** (3–7).

**Acceptance Criteria**
- [ ] AC3.1 A vocab miss routes to Word Garden; a pronunciation miss routes to Sound Hunter (V1 routable types only). Richer routes are covered by their own phase when the engine ships.
- [ ] AC3.2 The child sees "let's revisit with Bee", never a wrong-count or error list.
- [ ] AC3.3 A repaired concept is rescheduled by SRS (resurfaces at the correct interval).
- [ ] AC3.4 Classification is pure + unit-tested for each V1 mistake type and an "unclassifiable → generic review" fallback.
- [ ] AC3.5 No more than one open `MistakeEvent` per `(conceptId × mistakeType)`; a repeat fail increments `failCount` instead of creating a new plant.
- [ ] AC3.6 Garden is hidden when zero open plants exist; visible plants never exceed the band cap.
- [ ] AC3.7 Bloom requires 2 successful repairs for 8+, 1 for 3–7; repair format differs from the failed format.
- [ ] AC3.8 `MistakeEvent` persists to IndexedDB and replays via SyncQueue; stored payload contains no child free text/audio.

---

## Phase 4 — Reflection Cloud-Sync + Privacy

**Goal:** reflection content reaches cloud so cross-device parent + cloud-first teacher reporting works.

**Scope**
- Promote reflection from localStorage-only to IndexedDB durable + SyncQueue → cloud `languagebee_reflections` table (RLS child→parent/class).
- Sync **structured signals always**; **free text consent-gated**; 15+ **privacy/visibility toggle**.
- Server enforces: teen free text excluded from class view by default.

**Acceptance Criteria**
- [ ] AC4.1 A reflection done on Device A is visible (per rules) on the parent dashboard on Device B.
- [ ] AC4.2 Without analytics/insights consent, teen free text is **not** synced; structured signal still is.
- [ ] AC4.3 A 15+ child can toggle visibility; teacher class view never shows raw teen free text.
- [ ] AC4.4 Reflection never blocks the session; sync failure is silent + queued (offline-first).
- [ ] AC4.5 Dual-gate respected where applicable: progression never depends on local-only success.

---

## Phase 5 — Reporting (parent Snapshot + teacher assessment)

**Goal:** one signal set → two audiences.

**Scope**
- Parent **Weekly Snapshot Lite**: reflection summary, Mistake Map summary, one home-practice suggestion, growth vs past self.
- Teacher **assessment screen**: mastery heatmap (state, not rank), aggregate reflection engagement, class-wide mistake patterns → recommended repair world, per-assignment filter.

**Acceptance Criteria**
- [ ] AC5.1 Parent sees a child's reflection + mistake summary + one suggested home activity; no peer comparison for under-11.
- [ ] AC5.2 Teacher sees a class mastery heatmap that shows **state**, never an ordered leaderboard for under-11.
- [ ] AC5.3 Teacher sees the top class mistake pattern with a recommended repair world.
- [ ] AC5.4 Child never sees any numeric score anywhere in these surfaces.
- [ ] AC5.5 Reporting reads cloud (works on a device the child never used).

---

## Phase 6 — Custom Content Tier 1 + Tier 2 (parent/teacher push)

**Goal:** parents/teachers push material that flows into the locked system.

**Scope**
- Tier 1 (word + meaning) auto-enriched (TTS + same-CEFR distractors) → Word Garden, Sound Hunter, Memory Match.
- Tier 2 (+ example sentence; add `example_sentence` column) → + Sentence Builder, Fill-the-Blank.
- Parent → own children, auto-checked (profanity/PII/length/age). Teacher → class assignment, review-gated.
- Custom packs run in the **focused-practice lane**: teach/repair/report but **do NOT move adaptive CEFR**.

**Acceptance Criteria**
- [ ] AC6.1 A parent's 5-word list is playable in 3 worlds within their child's age/CEFR ceiling without manual enrichment.
- [ ] AC6.2 A parent **cannot** serve B1 words to a 6-year-old (age/CEFR gate blocks it).
- [ ] AC6.3 A Tier 2 sentence unlocks Sentence Builder for that word.
- [ ] AC6.4 Playing a custom pack changes mastery + mistake reporting but leaves the child's adaptive CEFR level unchanged.
- [ ] AC6.5 Teacher custom content requires review before reaching children; parent custom content is private to own children (RLS verified).
- [ ] AC6.6 Custom content inherits shame-free feedback + Bloom ceiling (no CREATE under 14 via custom).

---

## Phase 7 — Adaptive Three-Loop + World Unlocks

**Goal:** make "doing great → unlock / struggling → gentle ease" real and visible.

**Scope**
- Confirm meso CEFR up/down (exists) + soft micro-adaptation first.
- **Macro world-unlock** thresholds (age + CEFR + readiness); celebrate unlock; **never re-lock**.
- "Beginner" picker = A1 + full scaffolding (not a new level); authored CEFR options are age-independent; entry placement is capped at C1 for every age band and is not evidence of mastery.

**Acceptance Criteria**
- [ ] AC7.1 Sustained strong performance unlocks the next eligible world (gated by age/Bloom — a brilliant 5-year-old still can't unlock Debate).
- [ ] AC7.2 Sustained struggle triggers scaffold + difficulty ease **before** any CEFR step-down.
- [ ] AC7.3 A CEFR step-down is **silent** ("easier words for confidence"), floor A1, and **does not re-lock** any unlocked world.
- [ ] AC7.4 Picking "Beginner" starts A1 with full scaffolding; adaptive engine then takes over.
- [ ] AC7.5 Placement options are age-independent and capped at C1 for every age band; C2 remains evidence-earned.

---

## Phase 8 — Reskin live engines into world fantasies + finish Sentence Builder

**Goal:** the original 5 drills wear their world fantasy; Sentence Builder ships.

**Scope**
- Flashcard→Word Garden, Pronunciation→Sound Hunter, MeaningToWord→Memory Match, SentenceToWord+Sentence Builder→Sentence Builder Lab, EmotionMatching→Story/Café context.
- Activate `sentence-builder` (currently `available: false`).

**Acceptance Criteria**
- [ ] AC8.1 Each live engine presents inside its world fantasy (name, Bee framing, living progress) with identical learning logic underneath.
- [ ] AC8.2 Sentence Builder is playable for 8-10+ at A2+ and consumes `sessionKey.cefrLevel`.
- [ ] AC8.3 No regression in existing engine unit/compliance tests.

---

## Cross-Cutting Definition of Done

A phase is done when:
1. All its ACs pass with automated tests where feasible (Vitest unit/integration + Playwright for flows).
2. `content.compliance` + `pedagogyRules.compliance` are green (compliance failure = do not ship).
3. No commandment-violating UI exists (manual checklist + lint where possible).
4. Offline-first + RLS behaviours verified for any storage/API change.
5. Docs touched only if the change alters the spec.

## Suggested validation commands

```powershell
cd apps/web
npx vitest run src/components/game/languagebee/__tests__/
npx playwright test e2e/languagebee/ --project=chromium
```

## Out of scope (V2)

In-core AI coaching (writing/speaking, shame-free, no scores); Custom content Tier 3 (scenarios/audio); full Language Switch + Creator depth; teacher↔teacher / family sharing.
