# LanguageBee PRD Migration Plan v1.1

> **Date:** 2026-04-13 (updated same day after architectural review)
> **Status:** Active  
> **Scope:** Migration from existing LanguageBee module to full PRD specification  
> **Audience:** Engineering team, Product

---

## 0. Architectural Decisions (2026-04-13)

> These decisions are binding. Any code that contradicts them is a compliance failure.

| # | Decision | Rationale |
|---|----------|-----------|
| **D1** | `qualityRank 0-1 = promote` (near-miss advances stage) | "Confidence before correctness" — growth-mindset pedagogy principle |
| **D2** | `qualityRank 2-3 = demote` | Weak/wrong answer needs more practice before advancing |
| **D3** | **Play tab MUST NOT call `SRRepository` or pass `SRConceptResult`** | SR is a calendar-based spaced repetition system; Play sessions are free-choice; mixing the two corrupts the schedule. Play uses `languageBeeProgressRepository` only. |
| **D4** | **`SRRepository.ts` replaces planned `progressSyncService.ts`** | `SRRepository` already implements the exact "write-local, background-server, enqueue-on-failure" strategy specified in Phase 4 §4.2. Removing `progressSyncService.ts` from the file inventory eliminates duplication. |
| **D5** | **`conceptId` retrofitted onto `LangWord` data in Phase 1** (batched with `setId` population) | Runtime adapter approach creates permanent tech debt. A single Phase 1 migration pass is cleaner. No adapter needed in Phase 2. |

### Engineering standards enforced in SR engine files
- **Strategy Pattern (GoF):** `SR_STAGE_TRANSITION_RULES` — per-stage behavior is data, not if/else chains. Adding a stage = extend the map (OCP).
- **Repository Pattern (GoF):** `SRRepository` — single access point for `ConceptSRState` persistence.
- **Adapter Factory (GoF):** `createSRStoragePort()` — bridges existing infra to `SRStoragePort` interface (DIP).
- **SOLID — ISP:** `SRStoragePort` split into `local` / `server` / `syncQueue` sub-interfaces.
- **SOLID — DIP:** `SRRepository` depends on `SRStoragePort` interface; never on concrete adapters.
- **DRY:** `SR_STAGE_TRANSITION_RULES` unifies promotion thresholds + demotion targets in one map.
- **Cyclomatic complexity:** ≤ 5 per function; `buildSessionQueue` delegates to 4 named step-helpers.
- **Cognitive complexity:** No nested ternaries; no deep nesting; pure helper extraction.

---

## 1. Gap Analysis: What Exists vs What's Needed

| Domain | Existing State | PRD Gap | Priority |
|--------|---------------|---------|----------|
| **Kid Home** | Single `LanguageBeeHome.tsx` with game catalogue + CEFR panel | Need two tabs: **Learn** (structured path) + **Play/Bee** (games + competitions) | MVP 1 |
| **Role Routing** | Kid role only; `Screen = 'home' \| 'game' \| 'results'` | Need Kid / Parent / Teacher role-based home screens | MVP 2–4 |
| **Sets (Content Grouping)** | `setId?: string` exists on `LangWord` but **never populated or used in UI** | Need Set model, set selector UI, progress per set, teacher set assignment | MVP 1 |
| **Game Components** | 5 games implemented (flashcard, meaning-to-word, sentence-to-word, pronunciation, emotion-matching); 5 planned | Good coverage; need to wire `sessionKey.mode` and set filtering | MVP 2 |
| **Learning Modes** | Types `learning\|compare\|immersion` + guard functions exist; **no UI toggle; games always use `'learning'`** | Need mode selector in game UI, games to respect mode | MVP 2 |
| **Teacher Experience** | Backend: `LanguageBeeTeacherAssignment` model + CRUD. **No frontend UI** | Need: class mgmt, set builder, competition runner, reports | MVP 3 |
| **Parent Dashboard** | Backend: `LanguageBeeParentCustomWord` CRUD; `getSessionsForParentDashboard()` helper | Need: weekly summary, boundary controls, per-set/topic progress | MVP 4 |
| **Competition System** | Nothing exists | Teacher-led competition entity, seeded rounds, no-leaderboard comparative progress | MVP 3 |
| **AI Content Pipeline** | Nothing exists | Set generation, definition generation, distractor generation, review queue | MVP 4 |
| **Progress Model** | **Dual & fragmented:** localStorage (`languagebee_progress_v1`, `languagebee_lang_progress_v1`) + backend (`sessions`, `word_mastery`, `word_schedules`) — **not synced** | Unified backend-primary progress, per-concept × per-language tracking | MVP 4 |
| **Backend `isCorrect`** | `languagebeeService.ts:128,154` uses `isCorrect: boolean` — **MODULE_BIBLE violation** | Must migrate to `qualityRank: 0\|1\|2\|3` | MVP 1 (P0) |
| **Session Model** | `LanguageBeeSession` has no `language` or `cefr_level` column | Need columns for per-language analytics | MVP 1 |
| **i18n** | Complete `tUI()` system with 45+ keys in 6 locales | Need new keys for Learn/Play tabs, Teacher UI, Parent dashboard | MVP 2+ |
| **Tests** | 6 test files covering age bands, compliance, engine, modes, pedagogy, integration | Need: tests for Set model, Teacher features, competition engine, data migration | Each phase |

---

## 2. Architecture Decisions

### 2.1 Learn vs Play/Bee Split
```
LanguageBee.tsx (orchestrator)
├── role === 'kid'
│   ├── LanguageBeeHome.tsx (tab container)
│   │   ├── Tab: Learn → LanguageBeeLearnHome.tsx
│   │   └── Tab: Play 🐝 → LanguageBeePlayHome.tsx
│   ├── Game screen (unchanged game components)
│   └── Results screen (unchanged)
├── role === 'parent'
│   └── LanguageBeeParentHome.tsx
└── role === 'teacher'
    └── LanguageBeeTeacherHome.tsx
```

### 2.2 Content Model
```
Concept (1 meaning, 4 languages via concept4())
  └── belongs to Set (curated collection)
       └── belongs to Level Pack (CEFR level)
            └── assigned to Class (teacher context)
```

### 2.3 Progress Ownership
```
Phase 1-3: localStorage primary, backend secondary (fire-and-forget sync)
Phase 4:   Backend primary, localStorage write-through cache
```

---

## 3. Migration Phases

---

### MVP Phase 1 — Backend Alignment + Content Model (Weeks 1–3)

Fix MODULE_BIBLE violations, add missing DB columns, populate `setId`. **No UI breakage.**

#### 1.1 Fix `isCorrect` → `qualityRank` (P0 compliance)

| File | Change |
|------|--------|
| `apps/api/src/services/languagebeeService.ts` | `createSession` input: `isCorrect → qualityRank: 0\|1\|2\|3`; `bumpMastery`: derive correctness as `qualityRank === 0`; add backward-compat shim |
| `apps/api/src/routes/languagebee.ts` | Validate `qualityRank` in request body; deprecation warning if `isCorrect` received |

**Backward compat shim:**
```typescript
// In route handler:
if ('isCorrect' in questionResult && !('qualityRank' in questionResult)) {
  questionResult.qualityRank = questionResult.isCorrect ? 0 : 3;
  // Log deprecation warning
}
```

#### 1.2 Add `language` and `cefr_level` columns to DB

| File | Change |
|------|--------|
| `db/migrations/YYYYMMDD_languagebee_add_language_cefr.sql` | `ALTER TABLE languagebee_sessions ADD COLUMN language VARCHAR(5), ADD COLUMN cefr_level VARCHAR(3)` (nullable); same for `languagebee_word_schedules`, `languagebee_word_mastery` |
| `apps/api/src/models/LanguageBeeSession.ts` | Add `language` and `cefr_level` fields |
| `apps/api/src/models/LanguageBeeWordSchedule.ts` | Add `language` and `cefr_level` fields |
| `apps/api/src/models/LanguageBeeWordMastery.ts` | Add `language` and `cefr_level` fields |
| `apps/api/src/services/languagebeeService.ts` | Accept and store language/cefrLevel on all write operations |

#### 1.3 Retrofit `conceptId` onto all existing word data (Decision D5)

| File | Change |
|------|--------|
| `data/words/a1/helpers.ts` | `concept4()` helper gains `conceptId` param; default = `'concept-' + word.en` |
| `data/words/a1/colours.ts` | Add `conceptId: 'concept-red'` etc. to all `concept4()` calls |
| `data/words/a1/numbers.ts` | Same pattern |
| `data/words/a1/animals.ts` | Same pattern |
| `data/words/a1/family.ts` | Same pattern |
| `data/words/a1/greetings.ts` | Same pattern |
| `data/words/a1/body.ts` | Same pattern |
| `data/words/a1/classroom.ts` | Same pattern |
| `data/words/a1/food-basics.ts` | Same pattern |
| `data/words/a2/` (all 8 files) | Same pattern |

**Shape alignment** — `LangWord → Concept` bridge after retrofitting:
```typescript
// After retrofit, LangWord satisfies Concept contract:
// conceptId:  "concept-water"     ← NEW in Phase 1
// setIds:     ["a1-set-01"]       ← NEW in Phase 1 (§1.4)
// cefrLevel:  "A1"                ← already typed
// languages:  { en: {...}, es: {...}, hi: {...} }  ← already structured
```
No runtime adapter needed in Phase 2 (Decision D5).

#### 1.4 Create `Set` backend model

| File | Status |
|------|--------|
| `apps/api/src/models/LanguageBeeWordSet.ts` | **NEW** |
| `db/migrations/YYYYMMDD_create_languagebee_word_sets.sql` | **NEW** |
| `apps/api/src/services/languagebeeService.ts` | Add `listSets`, `getSet`, `createSet`, `updateSet` |
| `apps/api/src/routes/languagebee.ts` | Add `/sets` endpoints |

**Schema:**
```sql
CREATE TABLE languagebee_word_sets (
  id             SERIAL PRIMARY KEY,
  set_id         VARCHAR(64) NOT NULL UNIQUE,  -- e.g. 'a1-set-01'
  name           VARCHAR(256) NOT NULL,
  description    TEXT,
  cefr_level     VARCHAR(3) NOT NULL,          -- A1..C1
  language       VARCHAR(5),                    -- NULL = multi-language set
  topic_tags     TEXT[],
  word_count     INTEGER DEFAULT 0,
  created_by     VARCHAR(20) DEFAULT 'system',  -- 'system' | 'teacher' | 'ai'
  teacher_id     INTEGER REFERENCES users(id),
  is_published   BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);
```

Seed system sets at creation: `a1-set-01`, `a1-set-02`, `a2-set-01`, `a2-set-02`, `b1-set-01`, `b2-set-01`, `c1-set-01`.

#### 1.5 Populate `setId` + `conceptId` on all existing word data (Decision D5)

| File | Change |
|------|--------|
| `data/words/a1/colours.ts` | Add `setId: 'a1-set-01'`, `conceptId: 'concept-red'` etc. |
| `data/words/a1/numbers.ts` | Same pattern |
| `data/words/a1/animals.ts` | Same pattern |
| `data/words/a1/family.ts` | Same pattern |
| `data/words/a1/greetings.ts` | Same pattern |
| `data/words/a1/body.ts` | Same pattern |
| `data/words/a1/classroom.ts` | Same pattern |
| `data/words/a1/food-basics.ts` | Same pattern |
| `data/words/a2/` (all 8 files) | Add `setId: 'a2-set-01'`, `conceptId` per word |
| `data/words/a1/helpers.ts` | Default `options.setId` and `options.conceptId` when not provided |

> **Note (D5):** `conceptId` is retrofitted here alongside `setId`. This avoids a runtime `LangWord → Concept` adapter in Phase 2. One migration pass, zero adapter debt.

#### 1.6 Wire language/CEFR/setId to session recording

| File | Change |
|------|--------|
| `apps/web/src/components/game/languagebee/LanguageBee.tsx` | `handleGameComplete`: include `language`, `cefrLevel`, `setId` in API session payload |
| `apps/web/src/services/game/UnifiedSessionService.ts` | Accept optional `language`/`cefrLevel` in `createLanguageBeeSession()` |

#### 1.7 Tests

| File | Status |
|------|--------|
| `__tests__/set.compliance.test.ts` | **NEW** — verify all words have non-empty `setId` AND `conceptId` |
| `__tests__/SREngine.test.ts` | **NEW** — SR engine unit tests (612 lines; qualityRank; hi/ar; CEFR gates) |
| `__tests__/content.compliance.test.ts` | **UPDATE** — add `qualityRank` payload assertions |
| `__tests__/languageBeeEngine.test.ts` | **UPDATE** — session recording includes language/CEFR |

**Estimated complexity:** Medium (~22 files touched, 7 new). No UI changes visible to users.

---

### MVP Phase 2 — Learn vs Play Split + Mode Toggle (Weeks 4–6)

Core UX restructure. This is the biggest user-facing change.

> **SR Engine note:** `SREngine.ts` and `SRRepository.ts` (shipped in Phase 1 §1.5) power the Learn tab here.
> `LanguageBeeLearnHome.tsx` calls `srRepository.buildSession()` for its session queue.
> No custom session logic in the component — the engine handles all decisions.

#### 2.1 Split Home into Learn + Play tabs

| File | Status | Description |
|------|--------|-------------|
| `LanguageBeeLearnHome.tsx` | **NEW** | Structured learning path: calls `srRepository.buildSession()` → converts `SRQueueItem[]` to `LanguageGameQuestion[]`. Calm UI, no competitive framing |
| `LanguageBeePlayHome.tsx` | **NEW** | Game catalogue (migrated from existing `LanguageBeeHome`), "Competitions" placeholder section |
| `LanguageBeeHeader.tsx` | **NEW** | Shared header extracted: language badge, CEFR panel, support language switcher |
| `LanguageBeeHome.tsx` | **REFACTOR** | Becomes tab container: `Learn` / `Play 🐝`. Delegates to new sub-components |
| `LanguageBee.tsx` | **UPDATE** | `Screen` union gains `'learn-home' \| 'play-home'`; default route is Learn tab |

**Tab behaviour:**
- Ages 3-7: Learn tab auto-selected on entry (structured path first)
- Ages 8+: Both tabs equally accessible
- Tab state persisted per session (not across app restarts)
- **Play tab MUST NOT call `SRRepository` or pass `SRConceptResult`** (Decision D3)
  Play tab uses `languageBeeProgressRepository.recordGameSession()` only.

#### 2.2 Add Set selector UI

| File | Status |
|------|--------|
| `SetSelector.tsx` | **NEW** — dropdown showing available sets for current language + CEFR level |
| `LanguageBeeLearnHome.tsx` | Integrate SetSelector; pass `setId` to game via `sessionKey` |
| `data/words/index.ts` | `getWordsByTarget()` already supports `setId` param — no change needed |

#### 2.3 Add Learning Mode toggle

| File | Status |
|------|--------|
| `LearningModeSelector.tsx` | **NEW** — radio/toggle for learning/compare/immersion; age-gated via `isLearningModeAllowed()` |
| `LanguageBee.tsx` | Store active mode in state; pass through `sessionKey.mode` |
| `FlashcardGame.tsx` | Read `sessionKey.mode`; hide/show support text accordingly |
| `MeaningToWordGame.tsx` | Same |
| `SentenceToWordGame.tsx` | Same |
| `PronunciationGame.tsx` | Same |
| `EmotionMatchingGame.tsx` | Same |

**Mode display rules (from PRD §5.2):**
| Age Band | Default Mode | Allowed Modes |
|----------|-------------|---------------|
| 3-5 | learning (locked) | learning only |
| 5-7 | learning (locked) | learning only |
| 8-10 | learning | learning, compare |
| 11-13 | learning | learning, compare, immersion |
| 14-17 | immersion | all |

#### 2.4 New i18n keys

Add to `i18n/i18n.ts`:
```
learnTab, playTab, chooseSet, setProgress, modeLabel, 
modeLearning, modeCompare, modeImmersion, 
structuredPath, recommendedForYou, continueSet
```
All in en + hi + es + fr + ar + de.

#### 2.5 Tests

| File | Status |
|------|--------|
| `__tests__/learnPlayNavigation.integration.test.ts` | **NEW** — verify tab routing, screen transitions |
| `__tests__/modeToggle.test.ts` | **NEW** — mode selection per age band |
| `__tests__/stateTransitions.integration.test.ts` | **UPDATE** — add dual-home flow |
| `__tests__/languageMode.test.ts` | **UPDATE** — mode selector assertions |

**Estimated complexity:** High (~12 new files, ~8 modified). Core UX change.

---

### MVP Phase 3 — Teacher Experience + Competitions (Weeks 7–10)

Entirely new feature surface. Largest phase.

#### 3.1 New Backend Entities

| Model File | Description |
|------------|-------------|
| `apps/api/src/models/LanguageBeeClass.ts` | **NEW** — teacher_id, name, student_profile_ids[], settings |
| `apps/api/src/models/LanguageBeeCompetition.ts` | **NEW** — teacher_id, class_id, set_ids[], game_formats[], age_gate, seed, status, rounds[] |
| `db/migrations/YYYYMMDD_create_lb_classes_competitions.sql` | **NEW** |

#### 3.2 Teacher Frontend Components

| File | Status |
|------|--------|
| `LanguageBeeTeacherHome.tsx` | **NEW** — sections: Classes, Set Builder, Assignments, Competitions, Reports |
| `TeacherClassManager.tsx` | **NEW** — create class, invite students, manage roster |
| `TeacherSetBuilder.tsx` | **NEW** — browse word bank, create custom sets, validate per `LANGUAGE_AGE_RULES.md` |
| `TeacherCompetitionRunner.tsx` | **NEW** — create competition: choose sets + game formats + age gate, seed rounds |
| `TeacherReports.tsx` | **NEW** — participation, per-concept accuracy heatmap, struggling concepts, progress delta |

#### 3.3 Competition Game Flow

| File | Status |
|------|--------|
| `CompetitionGame.tsx` | **NEW** — seeded word selection (deterministic shuffle), timed rounds, personal progress delta display |
| `domain/competitionEngine.ts` | **NEW** — seed generation, round scheduling, fairness logic |

**Compliance rules for competitions:**
- ❌ No leaderboards, no rank display, no points comparison
- ✅ Self-comparison: "You improved by 3 words this round!" (per `SELF_COMPARISON_SYSTEM.md`)
- ✅ qualityRank-based, never isCorrect
- ✅ Growth-mindset feedback, never "you lost"

#### 3.4 Update Teacher Assignment Model

| File | Change |
|------|--------|
| `apps/api/src/models/LanguageBeeTeacherAssignment.ts` | Add `set_id` reference, `game_format` constraint, `cefr_level` |
| `apps/api/src/services/languagebeeService.ts` | Update assignment CRUD to use set_id |
| `db/migrations/YYYYMMDD_update_lb_teacher_assignments.sql` | ALTER TABLE |

#### 3.5 API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/languagebee/teacher/classes` | GET/POST | List/create classes |
| `/languagebee/teacher/classes/:id` | PATCH/DELETE | Update/remove class |
| `/languagebee/teacher/competitions` | GET/POST | List/create competitions |
| `/languagebee/teacher/competitions/:id/start` | POST | Activate competition |
| `/languagebee/teacher/reports/class/:classId` | GET | Class report data |
| `/languagebee/teacher/reports/concept-heatmap` | GET | Struggling concepts |

#### 3.6 Tests

| File | Status |
|------|--------|
| `__tests__/teacher.compliance.test.ts` | **NEW** — no leaderboard assertions, qualityRank, age gating |
| `__tests__/competition.engine.test.ts` | **NEW** — seed determinism, fairness, round generation |
| `__tests__/classManagement.test.ts` | **NEW** — class CRUD |
| `__tests__/pedagogyRules.compliance.test.ts` | **UPDATE** — competition-specific rules |

**Estimated complexity:** Very High (~20 new files, ~10 modified).

---

### MVP Phase 4 — Parent Dashboard + Progress Unification + AI (Weeks 11–14)

#### 4.1 Parent Home

| File | Status |
|------|--------|
| `LanguageBeeParentHome.tsx` | **NEW** — weekly summary, per-language progress, per-set mastery, time chart |
| `ParentControls.tsx` | **NEW** — daily time limit, mode controls, competition opt-in |
| `ParentWeeklySummary.tsx` | **NEW** — minutes practiced, improvements, strengths/struggles |

#### 4.2 Progress Unification (localStorage → Backend)

> **Decision D4:** `SRRepository.ts` (shipped in Phase 1 §1.5) already implements this strategy.
> The originally planned `domain/progressSyncService.ts` is **REMOVED** from the file inventory.
> `SRRepository` provides: local-first reads, background server sync, offline mutation queue.

| File | Status |
|------|--------|
| ~~`domain/progressSyncService.ts`~~ | **REMOVED** — replaced by `domain/SRRepository.ts` |
| `apps/api/src/routes/languagebee.ts` | Add `GET /sr-states/:profileId/:language` + `PUT /sr-states/:profileId` |
| `apps/api/src/services/languagebeeService.ts` | Add `getSRStates()`, `upsertSRStates()` |

**Sync strategy (implemented in `SRRepository.ts`):**
```
Read path:
  1. Return local cache immediately (UI never waits)
  2. Background fetch from server — merge + update cache
  3. Merge rule: server wins unless local is 'pending' AND newer

Write path:
  1. Write to local cache immediately
  2. Fire-and-forget POST to server
  3. On failure → enqueueMutation() in sync queue
  4. Sync worker retries on connectivity restore via flushPendingMutations()
```

#### 4.3 B1 / B2 / C1 Content Sets (up to C1 as per PRD §12)

| File | Status | Notes |
|------|--------|-------|
| `data/words/b1/` (8 files) | **NEW** | Teen-focused content; `cefrLevel: 'B1'`; min recommended age 8-10 |
| `data/words/b2/` (8 files) | **NEW** | Richer language; `cefrLevel: 'B2'`; min recommended age 11-13 |
| `data/words/c1/` (8 files) | **NEW** | Advanced; `cefrLevel: 'C1'`; min recommended age 14-17 |
| `db/migrations/.._seed_b1_b2_c1_sets.sql` | **NEW** | Seed `b1-set-01`, `b2-set-01`, `c1-set-01` in `languagebee_word_sets` |

**CEFR age gating** (from `CEFR_RECOMMENDED_MIN_AGE_BAND` in `spacedRepetition.ts`):
| CEFR | Recommended min age band | Notes |
|------|--------------------------|-------|
| A1   | 3-5  | Foundation — all ages |
| A2   | 5-7  | Expanded vocabulary |
| B1   | 8-10 | Teen entry |
| B2   | 11-13 | Functional sentences |
| C1   | 14-17 | Advanced — Formal Ops stage |

SetSelector UI displays CEFR recommendation badge but does NOT hard-block younger learners.
Teacher set builder DOES hard-gate C1 sets to profiles with ageBand ≥ 11-13.

#### 4.4 Expand Backend Progress

| File | Change |
|------|--------|
| `LanguageBeeWordMastery.ts` | Add: `exposure_count`, `recall_accuracy`, `production_attempts`, `pronunciation_score`, `last_exposure_context` |
| `db/migrations/YYYYMMDD_expand_lb_word_mastery.sql` | ALTER TABLE |

#### 4.5 AI Content Pipeline (Stub)

| File | Status |
|------|--------|
| `apps/api/src/services/languagebeeAIService.ts` | **NEW** — `proposeSet()`, `generateDefinitions()`, `generateDistractors()` |
| Feature flag: `languagebee_ai_pipeline` in `@pequemente/config` | **NEW** — disabled by default |

All AI outputs go to a **review queue** — teacher must approve before publishing.

#### 4.6 Role-Based Routing

| File | Change |
|------|--------|
| `LanguageBee.tsx` | Accept `role: 'kid' \| 'parent' \| 'teacher'` prop (default: `'kid'`). Route to appropriate home |
| `routes/LanguageBeeRoute.tsx` | Pass role from app-level auth context |

#### 4.7 Tests

| File | Status |
|------|--------|
| `__tests__/dataMigration.test.ts` | **NEW** — sync idempotency, conflict resolution |
| `__tests__/progressSync.test.ts` | **NEW** — localStorage → backend merge |
| `__tests__/parentControls.test.ts` | **NEW** — boundary enforcement |
| `__tests__/ageBand.test.ts` | **UPDATE** — parent time limit enforcement |

---

## 4. Data Migration Strategy

| Step | What | Phase | Rollback |
|------|------|-------|----------|
| 1 | Add `language`/`cefr_level` columns to DB (nullable) | MVP 1 | Drop columns |
| 2 | Backend accepts both old (no language) and new (with language) payloads | MVP 1 | N/A (backward compat) |
| 3 | Frontend sends `language`/`cefrLevel` on all new sessions | MVP 1 | Revert frontend change |
| 4 | Retrofit `setId` + `conceptId` onto all static word data (Decision D5) | MVP 1 | Revert data files |
| 5 | Create `languagebee_word_sets` table, seed A1/A2 system sets | MVP 1 | Drop table |
| 6 | `SRRepository` syncs localStorage SR state → server on first Learn session | MVP 2 | Skip sync; keep local-first |
| 7 | Set `languagebee_sr_synced:{profileId}:{lang}` flag in localStorage | MVP 2 | Delete flag |
| 8 | Backend becomes primary read source for SR states | MVP 2 | Feature flag to local-first |
| 9 | Seed B1/B2/C1 word sets and data | MVP 4 | Drop B1/B2/C1 data files |

---

## 5. Breaking Changes & Backward Compatibility

| Change | Impact | Mitigation |
|--------|--------|------------|
| `isCorrect` → `qualityRank` in API | API contract change | Backend shim: if `isCorrect` present, convert to `qualityRank`. Log deprecation. Remove shim in MVP 3 |
| `LanguageBeeHome` split into tabs | Internal restructure | Public API from `index.ts` unchanged; `LanguageBeeHome` becomes wrapper |
| `LanguageBee.tsx` gains `role` prop | Additive, default `'kid'` | No breakage for existing callers |
| DB schema additions | New columns nullable | Old rows work; new columns populated on new writes |
| `setId` becoming present on all words | Previously undefined | Populated in MVP 1; queries fallback to ignoring `setId` when not filtered |
| Learning mode in `sessionKey` | Currently always `'learning'` | Games default to `'learning'` if `mode` undefined |

---

## 6. Test Plan Summary

| Phase | New Test Files | Modified Tests |
|-------|---------------|----------------|
| MVP 1 | `set.compliance.test.ts` | `content.compliance.test.ts`, `languageBeeEngine.test.ts` |
| MVP 2 | `learnPlayNavigation.integration.test.ts`, `modeToggle.test.ts` | `stateTransitions.integration.test.ts`, `languageMode.test.ts` |
| MVP 3 | `teacher.compliance.test.ts`, `competition.engine.test.ts`, `classManagement.test.ts` | `pedagogyRules.compliance.test.ts` |
| MVP 4 | `dataMigration.test.ts`, `progressSync.test.ts`, `parentControls.test.ts` | `ageBand.test.ts` |

**Invariant:** All existing 6 test files + time-quest 566 tests must pass at every phase boundary.

---

## 7. File Inventory (All Phases)

### New Files (~56)
```
# MVP 1 (Backend + SR engine foundation)
apps/api/src/models/LanguageBeeWordSet.ts
db/migrations/YYYYMMDD_languagebee_add_language_cefr.sql
db/migrations/YYYYMMDD_create_languagebee_word_sets.sql
types/spacedRepetition.ts                        ← NEW — Decision D1/D2/D3
engine/SREngine.ts                               ← NEW — pure SR logic
domain/SRRepository.ts                          ← NEW — replaces progressSyncService.ts (D4)
__tests__/SREngine.test.ts                      ← NEW — 612+ lines
__tests__/set.compliance.test.ts

# MVP 2 (Learn/Play Split)
LanguageBeeLearnHome.tsx                         ← calls srRepository.buildSession()
LanguageBeePlayHome.tsx                          ← Play NEVER calls SRRepository (D3)
LanguageBeeHeader.tsx
SetSelector.tsx
LearningModeSelector.tsx
__tests__/learnPlayNavigation.integration.test.ts
__tests__/modeToggle.test.ts

# MVP 3 (Teacher)
apps/api/src/models/LanguageBeeClass.ts
apps/api/src/models/LanguageBeeCompetition.ts
db/migrations/YYYYMMDD_create_lb_classes_competitions.sql
db/migrations/YYYYMMDD_update_lb_teacher_assignments.sql
LanguageBeeTeacherHome.tsx
TeacherClassManager.tsx
TeacherSetBuilder.tsx
TeacherCompetitionRunner.tsx
TeacherReports.tsx
CompetitionGame.tsx
domain/competitionEngine.ts
__tests__/teacher.compliance.test.ts
__tests__/competition.engine.test.ts
__tests__/classManagement.test.ts

# MVP 4 (Parent + B1/B2/C1 content + AI)
LanguageBeeParentHome.tsx
ParentControls.tsx
ParentWeeklySummary.tsx
# NOTE: progressSyncService.ts REMOVED — SRRepository.ts covers this (D4)
apps/api/src/services/languagebeeAIService.ts
db/migrations/YYYYMMDD_expand_lb_word_mastery.sql
db/migrations/YYYYMMDD_seed_b1_b2_c1_sets.sql
data/words/b1/                                   ← NEW — 8 files (cefrLevel: 'B1')
data/words/b2/                                   ← NEW — 8 files (cefrLevel: 'B2')
data/words/c1/                                   ← NEW — 8 files (cefrLevel: 'C1', age 14-17)
__tests__/dataMigration.test.ts
__tests__/progressSync.test.ts
__tests__/parentControls.test.ts
```

### Modified Files (~32)
```
# MVP 1
apps/api/src/services/languagebeeService.ts
apps/api/src/routes/languagebee.ts
apps/api/src/models/LanguageBeeSession.ts
apps/api/src/models/LanguageBeeWordSchedule.ts
apps/api/src/models/LanguageBeeWordMastery.ts
data/words/a1/*.ts (8 files — add setId + conceptId)
data/words/a2/*.ts (8 files — add setId + conceptId)
data/words/a1/helpers.ts
engine/index.ts                                  ← add SR exports
types/index.ts                                   ← add SR type exports
LanguageBee.tsx
__tests__/content.compliance.test.ts
__tests__/languageBeeEngine.test.ts

# MVP 2
LanguageBeeHome.tsx (refactor to tab container)
FlashcardGame.tsx (mode support)
MeaningToWordGame.tsx (mode support)
SentenceToWordGame.tsx (mode support)
PronunciationGame.tsx (mode support)
EmotionMatchingGame.tsx (mode support)
i18n/i18n.ts (new keys incl. SR_STAGE_LABEL_KEYS i18n strings)
__tests__/stateTransitions.integration.test.ts
__tests__/languageMode.test.ts

# MVP 3
apps/api/src/models/LanguageBeeTeacherAssignment.ts
apps/api/src/routes/languagebee.ts
__tests__/pedagogyRules.compliance.test.ts

# MVP 4
LanguageBee.tsx (role prop)
routes/LanguageBeeRoute.tsx (role forwarding)
__tests__/ageBand.test.ts
```

---

## 8. Open Questions — Resolved 2026-04-13

All 6 original open questions are resolved. Decisions recorded in §0.

| # | Question | Resolution | Decision |
|---|----------|------------|---------|
| 1 | Should `setId` become required immediately? | **Yes** — AND batch `conceptId` with it in Phase 1 | **D5** |
| 2 | Where does Teacher role come from? | Explicit `roles[]` on User model per `role.md` | MVP 3 start |
| 3 | What "comparative progress" is allowed in competitions without leaderboards? | Self-comparison only: "You improved by X" per `SELF_COMPARISON_SYSTEM.md` | MVP 3 |
| 4 | Time-limited per round or per full competition? | Per round (30–60s by age band) | MVP 3 design |
| 5 | AI pipeline: which LLM provider? | Feature-flagged stub in MVP 4; provider injected via DI port | MVP 4 |
| 6 | Parent time-limits: client or server? | Both: client for UX, server for tamper resistance | MVP 4 |
| 7 *(new)* | qualityRank 1 (near-miss) — promote or demote? | **Promote** (confidence before correctness) | **D1** |
| 8 *(new)* | progressSyncService.ts needed? | **No** — replaced by SRRepository.ts | **D4** |

---

## 9. Success Criteria per Phase

| Phase | Ship Criteria |
|-------|--------------|
| MVP 1 | ✅ No `isCorrect` in any new API payload · ✅ All words have `setId` AND `conceptId` · ✅ DB columns added · ✅ SR engine files in place · ✅ All existing tests pass · ✅ `set.compliance.test.ts` green · ✅ `SREngine.test.ts` green |
| MVP 2 | ✅ Kid sees Learn + Play tabs · ✅ Learn tab uses `srRepository.buildSession()` · ✅ Play tab NEVER calls SRRepository · ✅ Mode toggle works for 8+ · ✅ Set selector filters words · ✅ All 5 games respect mode · ✅ New + existing tests green |
| MVP 3 | ✅ Teacher can create class, assign set, start competition · ✅ No leaderboards anywhere · ✅ Competition uses seeded rounds · ✅ Reports show heatmap · ✅ All tests green |
| MVP 4 | ✅ Parent sees weekly summary · ✅ Time limits enforced · ✅ SR states synced to backend via `SRRepository` · ✅ B1/B2/C1 content sets seeded · ✅ AI pipeline behind flag · ✅ ALL tests green (6 module + 566 time-quest) |

