# ThinkFeelGame Modularization — Implementation Checklist

**Purpose:** Convert `src/components/game/ThinkFeelGame.tsx` from a monolith into modular, testable units while staying compliant with **DESIGN_SYSTEM v2.0** and **Master Design Framework v3.1**, and setting up a clean path to **production-ready Teacher Login + Dashboard**.

**Scope:**
- Phase 1: Modularize ThinkFeelGame
- Phase 2: Production-ready Teacher Login + Dashboard (A → B → C)

---

## Quality Gates (Run Every Time)

- [ ] Typecheck passes
- [ ] Unit tests pass (Vitest)
- [ ] Lint passes (ESLint)
- [ ] Manual smoke test: child flow can start a game and finish results
- [ ] **DESIGN_SYSTEM compliance**: no raw hex colors, no default Tailwind colors for core UI, touch targets ≥ 48px

> Recommended command sequence (adjust to your package manager if needed):
> - `npm run lint`
> - `npm run test`
> - `npm run build`

---

## Non-Negotiable Design/System Constraints

### UI/UX
- [ ] **Feedback language** is informational, not evaluative (DESIGN_SYSTEM §10)
- [ ] No harsh red error flashes; reflection uses warm/amber tones (DESIGN_SYSTEM §10.3)
- [ ] Touch targets ≥ 48×48px (DESIGN_SYSTEM §4.1)
- [ ] Respect `prefers-reduced-motion` (DESIGN_SYSTEM §5.5)

### Architecture
- [ ] No new global state without a context or clearly scoped hook
- [ ] Keep routing decisions predictable (Teacher users must not hit child game routes)
- [ ] Minimize cross-module imports; prefer `contexts/*` + `hooks/*`

---

# Phase 1 — Modularize `ThinkFeelGame.tsx`

## 1. Baseline Snapshot (Before Refactor)
- [ ] Record current behavior (manual):
  - [ ] Language selection appears first
  - [ ] ContactWall gate triggers if no contact info
  - [ ] Admin flow works via `?admin=true`
  - [ ] Think & Feel mode: can play a round and reach Results
  - [ ] Logic Detectives: scenario questions load by difficulty
  - [ ] Sudoku: can complete and see results
  - [ ] Mini-games: Yoga/Clock/Hanoi/Santa routes open

## 2. Create the Orchestrator Hook (Merge `useGameState`)
**Goal:** replace scattered state in `ThinkFeelGame.tsx` with one canonical hook.

Deliverables:
- [ ] Create `src/hooks/useGameOrchestrator.ts`
- [ ] Merge persistence logic from `src/hooks/useGameState.ts`
- [ ] Define stable types:
  - [ ] `GamePhase`
  - [ ] `PlayerStats`, `PlayerAnswer`
  - [ ] `OrchestratorState` and `OrchestratorActions`

Acceptance checks:
- [ ] State can be saved/restored without crashing
- [ ] Resumable game logic: only resume if <24h and mid-game

## 3. Backwards Compat Wrapper for `useGameState`
- [ ] Keep `src/hooks/useGameState.ts` but change it to a **thin re-export** wrapper
- [ ] Add a `/** @deprecated */` jsdoc comment

## 4. Add `GameOrchestratorContext`
Deliverables:
- [ ] Add `src/contexts/GameOrchestratorContext.tsx`
- [ ] Provider wires:
  - [ ] orchestrator state/actions
  - [ ] `useAuth()` user
  - [ ] `usePlayerProfile()`
  - [ ] `useCloudSyncOptional()`
  - [ ] `useSuccessFeedback()`

Acceptance checks:
- [ ] `ThinkFeelGame.tsx` reduces direct hook usage substantially

## 5. Extract `TeacherEntryGuard`
Deliverables:
- [ ] Create `src/components/auth/TeacherEntryGuard.tsx`

Rules:
- [ ] If `user.role === 'teacher'`, route to `/teacher`
- [ ] If unauthenticated, do nothing (don’t break child flow)

Acceptance checks:
- [ ] Confirm that teacher accounts cannot see child game UI

## 6. Extract Route Components
Create folder:
- [ ] `src/components/game/routes/`

Deliverables:
- [ ] `GameRouter.tsx` (switch on `gamePhase`)
- [ ] `AdminRoutes.tsx` (admin-login/admin)
- [ ] `ProfileRoutes.tsx` (profile/mode-select/welcome/difficulty)
- [ ] `ThinkFeelRoutes.tsx` (playing/review/results)
- [ ] `ConsequenceRoutes.tsx` (consequence-playing)
- [ ] `ScenarioRoutes.tsx` (scenario-playing)
- [ ] `SudokuRoutes.tsx` (sudoku-playing/sudoku-results)
- [ ] `MiniGameRoutes.tsx` (yoga/clock/hanoi/santa)

Acceptance checks:
- [ ] `ThinkFeelGame.tsx` becomes a thin shell rendering router + chrome

## 7. Extract Logic Hooks
Deliverables:
- [ ] `src/hooks/useAnswerHandler.ts`:
  - [ ] MCQ scoring
  - [ ] streak logic
  - [ ] reflection gate threshold logic
  - [ ] advances question/phase
- [ ] `src/hooks/useGameAnalytics.ts`:
  - [ ] wraps `AnalyticsService.trackEvent`
  - [ ] wraps A/B session lifecycle
  - [ ] wraps ThinkingPatternService recording

Acceptance checks:
- [ ] No analytics events lost (same events fire as before)

## 8. Design System Compliance Pass
- [ ] Replace legacy sound-only usage with `useDeviceFeedback()` in newly created modules
- [ ] Ensure any new buttons use `Button` variants and meet touch target minimums
- [ ] Confirm no new raw colors introduced

## 9. Tests (Vitest)
Deliverables:
- [ ] `src/hooks/__tests__/useGameOrchestrator.test.ts`
- [ ] `src/hooks/__tests__/useAnswerHandler.test.ts`

Test coverage (minimum):
- [ ] Orchestrator persists state to localStorage
- [ ] Difficulty unlocks correctly on completion
- [ ] Reflection gate triggers after correct threshold
- [ ] End-of-round transitions land on `review` and then `results`

---

# Phase 2 — Production-Ready Teacher Login + Dashboard (A → B → C)

> This phase is intentionally sequenced; do not start B until A is enforced.

## A) Firebase Auth Role Enforcement (Required)
Deliverables:
- [ ] Add protected route wrapper for `/teacher`
- [ ] Enforce role via server-side claims / Firestore role doc
- [ ] Ensure teacher cannot access admin or child-only content without privilege

Acceptance checks:
- [ ] Teacher route requires auth
- [ ] Non-teacher user cannot access `/teacher`

## B) Real Student Data Integration
Deliverables:
- [ ] Replace mock data in `TeacherDashboard.tsx` with Firestore queries
- [ ] Use a single unified metrics source (avoid inconsistent data)
- [ ] Pagination+search for 100+ students

Acceptance checks:
- [ ] TeacherDashboard loads real students
- [ ] Filters/sort work with real data

## C) Assignment Push to Devices
Deliverables:
- [ ] Firestore `assignments` schema (teacher → class → student)
- [ ] Student device polling/subscription
- [ ] Notifications (FCM or in-app)

Acceptance checks:
- [ ] Teacher creates assignment
- [ ] Student receives it and can open deep link into the right game

---

## Implementation Notes / Decisions Log

Use this section to capture decisions during refactor:

- Decision 1:
- Decision 2:
- Decision 3:
