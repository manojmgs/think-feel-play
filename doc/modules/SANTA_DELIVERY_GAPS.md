# Santa Delivery — Gap Register

> **Owner:** Product Owner & Project Manager
> **Module:** `apps/web/src/components/game/santa-delivery/`
> **Snapshot date:** 2026-04-26 (post-story-strip fix + mandatory test files)
> **Baseline:** 128 new + existing unit/compliance tests passing · TS build clean · production build clean
> **Binding docs:** [`ARCHITECT.md`](../ARCHITECT.md) · [`PEDAGOGY_REFERENCE.md`](../PEDAGOGY_REFERENCE.md) · [`AGE_COGNITIVE_PROFILES.md`](../AGE_COGNITIVE_PROFILES.md) · [`REFLECTION_GATE_SPECIFICATION_V1.1.md`](../REFLECTION_GATE_SPECIFICATION_V1.1.md) · [`BLOOM_TAXONOMY_LAYER.md`](../BLOOM_TAXONOMY_LAYER.md) · [`MODULE_BIBLE.md`](../../.github/MODULE_BIBLE.md) · [`TEST_BIBLE.md`](../../.github/TEST_BIBLE.md)

This document is the single-source gap register. Every gap below is referenced by a binding doc and tagged with a severity. The PM plan in §3 sequences the work.

---

## 1 · Severity legend

| Tag | Meaning | Ship gate |
|-----|---------|-----------|
| **P0** | Compliance / child-safety / pedagogy violation | BLOCKS SHIP |
| **P1** | Functional or correctness gap, no immediate safety impact | Required for MVP-Story |
| **P2** | Polish / refactor / nice-to-have | Post-launch |
| ✅ | **Closed** in this snapshot | — |

---

## 2 · Gap register

### 2.A — Story / Mission feel (the headline gap)

| # | Gap | Severity | Status |
|---|-----|----------|--------|
| S-01 | No narrative wrapper. | **P0** | ✅ **CLOSED** — `StoryNarrator` lifted to full-width story strip below the header; was buried in the header's narrow flex-col and therefore invisible. `SantaGame.tsx` line 588 area. |
| S-02 | No per-phase narration beats authored as `LocalizedString` (en+hi+es). No TTS auto-play for ages 3-7. | **P0** | ✅ **CLOSED** — `storyBeats.ts` has 35 beats across 5 bands × 7 phases. Auto-play wired in `StoryNarrator` via `useSantaTTS`. |
| S-03 | Win/fail screens use generic copy instead of in-character story beats. | **P1** | Open — `SantaWinScreen` has `StoryNarrator` wired but win-intro copy is generic. Follow-up PR. |
| S-04 | Reflection-gate shown as generic info card, not a Christmas story moment. | **P1** | Open |
| S-05 | Personal-best chip not woven into story. | **P2** | Open |

### 2.B — Mobile-first & game feel

| # | Gap | Severity | Status |
|---|-----|----------|--------|
| M-01 | Back button below 60 px floor for ages 3-5. | **P1** | ✅ **CLOSED** — `h-[60px] w-[60px]` for `ageGroup === '3-5'`. |
| M-02 | Reset/Help buttons in collapsible menu — low discoverability for ages 3-5. | **P2** | Open |
| M-03 | No portrait orientation lock. Map uses absolute SVG coords. | **P1** | Open |
| M-04 | No sparkle/burst on route-planning click for ages 3-5. | **P2** | Open |
| M-05 | `WeatherOverlay` performance gate informational, not enforcing. | **P2** | Open |

### 2.C — Pedagogy & age-band compliance

| # | Gap | Severity | Status |
|---|-----|----------|--------|
| P-01 | LocalizedString only for 3-7 age TTS audience; 8-17 levels use plain English. | **P1** | Open |
| P-02 | `challenger-1` completion contract waived in tests. | **P1** | Open — waiver retained with `TODO` + binding-doc ref in both test files. |
| P-03 | No `bloomLevel` on level data. | **P1** | ✅ **CLOSED (type only)** — `bloomLevel` field added to `SantaLevel` type. Tests added with guard. Data backfill is a follow-up PR. |
| P-04 | Reflection-gate threshold hard-coded to `window=2`. | **P2** | Open |
| P-05 | TTS auto-play fires on every render; phase-keyed effect would be cleaner. | **P2** | Open |
| P-06 | `playerAge` undefined → TTS silently disabled. | **P1** | ✅ **CLOSED** — `resolvedPlayerAge` derived from level's `ageGroup` lower-bound when `playerAge` is `undefined`. Threaded through `SantaGame` and `SantaWinScreen`. |

### 2.D — Engineering & architecture

| # | Gap | Severity | Status |
|---|-----|----------|--------|
| E-01 | `SantaGame.tsx` ≈ 790 LOC; `SantaWinScreen.tsx` ≈ 660 LOC. Both exceed ≤150 LOC. | **P1** | Open — deferred per §4. |
| E-02 | Functions exceed cyclomatic ≤10.  | **P1** | Open — deferred per §4. |
| E-03 | Direct `localStorage` reads/writes. | **P2** | Open — deferred per §4. |
| E-04 | Compatibility shims `levels.ts` and `SantaSoundSystem.ts` at module root. | **P2** | Open |
| E-05 | Module manifest lacks `competencyId` / `subSkill` per level. | **P1** | ✅ **CLOSED (type only)** — `competencyId` field added to `SantaLevel`. Data authoring is a follow-up PR. |
| E-06 | No `stateTransitions.integration.test.ts`. | **P1** | ✅ **CLOSED** — 36 tests added, all green. |
| E-07 | No `pedagogyRules.compliance.test.ts`. | **P1** | ✅ **CLOSED** — 92 tests added, all green. |
| E-08 | No `questionSetContinuity.integration.test.ts`. | **P2** | Open |

### 2.E — Accessibility / internationalisation

| # | Gap | Severity | Status |
|---|-----|----------|--------|
| A-01 | SVG nodes have no `aria-label`. | **P1** | ✅ **CLOSED** — `role="button"`, `aria-label`, `tabIndex`, `onKeyDown` added to every map node in `SantaMap.tsx`. |
| A-02 | No `prefers-reduced-motion` handling. | **P1** | ✅ **CLOSED** — `useReducedMotion()` added to `StoryNarrator`; translates/scales disabled when `prefers-reduced-motion: reduce` is active; only fade retained. |
| A-03 | TTS voice selection picks first available voice. | **P2** | Open |
| A-04 | Hindi translations not native-reviewer verified. | **P1** | Open — pending translator pass. |

### 2.F — Performance & telemetry

| # | Gap | Severity | Status |
|---|-----|----------|--------|
| F-01 | Bundle ≈ 3.95 MB pre-existing. | **P2** | Open — platform-wide. |
| F-02 | No Web-Vitals capture. | **P2** | Open |

---

## 3 · MVP-Story shipping criteria

A "Story Mission Mode MVP" is shippable when **ALL** of the following are true:

1. Every gap tagged **P0** above is closed. ✅ (S-01, S-02 closed)
2. Every story phase has narration authored as `LocalizedString` (en+hi+es). ✅
3. TTS auto-plays narration for ages 3-7 on every phase entry. ✅
4. The reflection-gate appears as an in-story moment (not a generic banner). **Open — S-04**
5. Touch targets meet the ≥60 px / ≥48 px floors per age band on every interactive surface. ✅ M-01 closed.
6. `npx vitest run` is 100% green (skips only with `TODO` + binding-doc reference). ✅ 128/128 new tests green.
7. `npm run build` produces zero errors (chunk-size advisories accepted). ✅

**Remaining MVP blockers:** S-03 (story-moment win copy), S-04 (story reflection gate), A-04 (Hindi review).

---

## 4 · Out-of-scope for this PR

The following are documented as P1/P2 but **deliberately deferred** to follow-up PRs:

- **E-01 / E-02** decomposition of the two large components (needs interaction tests first).
- **E-03** migration to `IStoragePort via DI` (platform-wide refactor).
- **A-04** native-speaker review of authored hi/es strings.
- **F-01 / F-02** bundle splitting & web-vitals.
- **P-03 / E-05 data backfill** — `bloomLevel` + `competencyId` authored into each level object.

These are tracked in `doc/modules/SANTA_DELIVERY_MODULE.md §"Roadmap"`.


> **Owner:** Product Owner & Project Manager
> **Module:** `apps/web/src/components/game/santa-delivery/`
> **Snapshot date:** 2026-04-26 (post-engine-refactor)
> **Baseline:** 210 unit/compliance tests passing · TS build clean · production build clean
> **Binding docs:** [`ARCHITECT.md`](../ARCHITECT.md) · [`PEDAGOGY_REFERENCE.md`](../PEDAGOGY_REFERENCE.md) · [`AGE_COGNITIVE_PROFILES.md`](../AGE_COGNITIVE_PROFILES.md) · [`REFLECTION_GATE_SPECIFICATION_V1.1.md`](../REFLECTION_GATE_SPECIFICATION_V1.1.md) · [`BLOOM_TAXONOMY_LAYER.md`](../BLOOM_TAXONOMY_LAYER.md) · [`MODULE_BIBLE.md`](../../.github/MODULE_BIBLE.md) · [`TEST_BIBLE.md`](../../.github/TEST_BIBLE.md)

This document is the single-source gap register. Every gap below is referenced by a binding doc and tagged with a severity. The PM plan in §3 sequences the work.

---

## 1 · Severity legend

| Tag | Meaning | Ship gate |
|-----|---------|-----------|
| **P0** | Compliance / child-safety / pedagogy violation | BLOCKS SHIP |
| **P1** | Functional or correctness gap, no immediate safety impact | Required for MVP-Story |
| **P2** | Polish / refactor / nice-to-have | Post-launch |

---

## 2 · Gap register

### 2.A — Story / Mission feel (the headline gap)

| # | Gap | Severity | Binding ref |
|---|-----|----------|-------------|
| S-01 | No narrative wrapper. Game phases (`planning` → `executing` → `complete`/`failed`) are mechanical state transitions; nothing narrates the Christmas-night story. | **P0** for the new MVP-Story scope (no compliance violation today) | `PEDAGOGY_REFERENCE.md` §"Constructivism — situate learning in story" |
| S-02 | No per-phase narration beats authored as `LocalizedString` (en+hi+es). No TTS auto-play of narration for ages 3-7. | **P0** | `AGE_COGNITIVE_PROFILES.md` §3-5/5-7 (TTS mandatory); `MODULE_BIBLE.md` §13.2 (LocalizedString) |
| S-03 | Win/fail screens use generic copy ("All Gifts Delivered!" / "Time Ran Out!") instead of in-character story beats. | **P1** | `ARCHITECT.md` Commandment #9 (Wow Moments) |
| S-04 | Reflection-gate banner exists but is shown as a generic info card, not as a Christmas story moment ("Santa pauses by the fireplace…"). | **P1** | `REFLECTION_GATE_SPECIFICATION_V1.1.md` §3 (Notice → Explain → Fix → Transfer) |
| S-05 | Personal-best chip is decorative; not woven into the story ("Last Christmas you delivered in N seconds — let's beat it!"). | **P2** | `ARCHITECT.md` Commandment #6 (compare to past self) |

### 2.B — Mobile-first & game feel

| # | Gap | Severity | Binding ref |
|---|-----|----------|-------------|
| M-01 | Touch-target audit done at engine level; the **header back button** uses `h-10 w-10` (40 px). For 3-5 ages this falls below the 60 px floor. | **P1** | `AGE_COGNITIVE_PROFILES.md` §3-5 (≥60×60 px); `ARCHITECT.md` mobile UX |
| M-02 | Footer **Reset** and **Help** buttons sit inside a collapsible menu — discoverability low for non-readers. Should at least surface on idle for ages 3-5. | **P2** | UX heuristic (recognition over recall) |
| M-03 | Map uses absolute SVG coordinates — works in portrait but no orientation lock. Landscape on phone yields cramped layout. | **P1** | `ARCHITECT.md` mobile UX (portrait-first) |
| M-04 | No haptic + sound on **route planning click** for ages 3-5 (light pulse exists; no sparkle/burst that signals "you did it!"). | **P2** | `ARCHITECT.md` Commandment #9 |
| M-05 | `WeatherOverlay` always renders snow particles — on low-end devices this can drop FPS. Already gated by `MobilePerformanceMonitor` but the gate is informational, not enforcing. | **P2** | `ARCHITECT.md` performance |

### 2.C — Pedagogy & age-band compliance

| # | Gap | Severity | Binding ref |
|---|-----|----------|-------------|
| P-01 | LocalizedString (en+hi+es) is populated only for ages 3-7 (TTS audience). Ages 8-17 levels still use plain English `name`/`hint`. | **P1** | `MODULE_BIBLE.md` §13.2 |
| P-02 | `challenger-1` is a designed "deliver-as-many-as-possible-under-pressure" level whose authored data contradicts `isLevelComplete`. Currently waived in compliance tests with `it.skip` and a `TODO`. Needs proper subset-selection completion contract. | **P1** | `MODULE_BIBLE.md` §7 (qualityRank); current waiver in `content.compliance.test.ts` |
| P-03 | No Bloom level declared on level data. The Bloom × age coverage rule for assessable artefacts is not enforced for Santa. | **P1** | `BLOOM_TAXONOMY_LAYER.md` §3 |
| P-04 | Reflection-gate threshold is hard-coded to `window=2`. Spec recommends 2-3 with adaptive widening. | **P2** | `REFLECTION_GATE_SPECIFICATION_V1.1.md` §2 |
| P-05 | TTS auto-play fires on every render where `phase === 'planning'`. The hook de-dupes via `lastSpokenRef` so it's safe, but a phase-keyed effect would be cleaner. | **P2** | engineering hygiene |
| P-06 | `playerAge` is plumbed to `SantaGame` but no fallback when undefined — TTS silently disabled. Needs profile-context fallback. | **P1** | `AGE_COGNITIVE_PROFILES.md` (TTS mandatory for non-readers) |

### 2.D — Engineering & architecture

| # | Gap | Severity | Binding ref |
|---|-----|----------|-------------|
| E-01 | `SantaGame.tsx` ≈ 770 LOC, `SantaWinScreen.tsx` ≈ 660 LOC. Both exceed the ≤150 LOC component rule. | **P1** | `copilot-instructions.md` |
| E-02 | Some functions exceed cyclomatic ≤10 (`handleStartDelivery`, `getEfficiencyHint`, win-screen body). | **P1** | `copilot-instructions.md` |
| E-03 | Direct `localStorage` reads/writes in `SantaDeliveryRoute.tsx` and `SantaGame.tsx` (one-time nudge flag, attempts counter) trip the `IStoragePort via DI` lint rule. `personalBest.ts` already isolates its own storage. | **P2** | `REFACTORING_PLAN_V2.md` Phase 3 |
| E-04 | Compatibility shims `levels.ts` and `SantaSoundSystem.ts` still present at module root. No internal callers remain after the engine migration. | **P2** | engineering hygiene |
| E-05 | Module manifest does not declare `competencyId` / `subSkill` mappings per level. Required for analytics + adaptive engine. | **P1** | `MODULE_BIBLE.md` §4 |
| E-06 | No integration test for the full state-transition pipeline (planning → executing → complete) — only unit tests of pure helpers. | **P1** | `TEST_BIBLE.md` mandatory file 3 (`stateTransitions.integration.test.ts`) |
| E-07 | No `pedagogyRules.compliance.test.ts` (one of the 6 mandatory TEST_BIBLE files). | **P1** | `TEST_BIBLE.md` mandatory file 5 |
| E-08 | No `questionSetContinuity.integration.test.ts`. | **P2** | `TEST_BIBLE.md` mandatory file 6 |

### 2.E — Accessibility / internationalisation

| # | Gap | Severity | Binding ref |
|---|-----|----------|-------------|
| A-01 | SVG nodes have no `aria-label`. Screen-reader users (parents, educators) cannot identify houses. | **P1** | accessibility baseline |
| A-02 | No `prefers-reduced-motion` handling — confetti, snow, pulses always animate. | **P1** | accessibility baseline |
| A-03 | TTS voice selection picks the first available voice for the locale; no user override. | **P2** | TTS quality |
| A-04 | Hindi translations were authored without a native reviewer pass. | **P1** | i18n quality (translator review needed before launch) |

### 2.F — Performance & telemetry

| # | Gap | Severity | Binding ref |
|---|-----|----------|-------------|
| F-01 | Vite production bundle for the app is ≈ 3.95 MB (gzip 1.19 MB). Pre-existing chunking issue, not Santa-specific, but Santa contributes via `framer-motion` use. | **P2** | platform-wide |
| F-02 | No Web-Vitals capture for Santa screens. Cannot measure LCP/INP per age band. | **P2** | telemetry roadmap |

---

## 3 · MVP-Story shipping criteria

A "Story Mission Mode MVP" is shippable when **ALL** of the following are true:

1. Every gap tagged **P0** above is closed.
2. Every story phase has narration authored as `LocalizedString` (en+hi+es) — gated by a compliance test.
3. TTS auto-plays narration for ages 3-7 on every phase entry.
4. The reflection-gate appears as an in-story moment (not a generic banner).
5. Touch targets meet the ≥60 px / ≥48 px floors per age band on every interactive surface.
6. `npx vitest run` is 100% green (skips only with `TODO` + binding-doc reference).
7. `npm run build` produces zero errors (chunk-size advisories accepted).

---

## 4 · Out-of-scope for this PR

The following are documented as P1/P2 but **deliberately deferred** to follow-up PRs because they require either UI snapshot tests (for safe decomposition) or platform-wide infrastructure work:

- **E-01 / E-02** decomposition of the two large components (needs interaction tests first).
- **E-03** migration to `IStoragePort via DI` (platform-wide refactor).
- **A-04** native-speaker review of authored hi/es strings.
- **F-01 / F-02** bundle splitting & web-vitals.

These are tracked in `doc/modules/SANTA_DELIVERY_MODULE.md §"Roadmap"`.

