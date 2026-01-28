# ThinkFeelGame Modularization Checklist

Status: **In progress**

This checklist tracks the ongoing refactor of `src/components/game/ThinkFeelGame.tsx` into smaller, testable modules.

## Goals
- Reduce file size and coupling.
- Make UI routing declarative and easy to reason about.
- Extract stateful logic into focused hooks (`useXxx`), with tests.
- Keep UX stable (Blueprint v3.1 / UX v2).

## Completed
- [x] **Shell extraction**: `ThinkFeelGameShell` created, `ThinkFeelGame` is now controller-style.
- [x] **Route helpers** created under `src/components/game/routes/`:
  - [x] `SudokuRoutes` (sudoku-playing, sudoku-results)
  - [x] `MiniGameRoutes` (yoga-playing, clock-playing, hanoi, santa-delivery)
  - [x] `ProfileRoutes` (profile, mode-select, welcome, difficulty)
  - [x] `ThinkFeelRoutes` (playing, consequence-playing, review, results, scenario-playing)
- [x] Verified: `npm run build` and `npm run test` pass after each extraction.

## Current structure
- Controller: `src/components/game/ThinkFeelGame.tsx`
- View router: `src/components/game/ThinkFeelGameShell.tsx`
- Phase nodes:
  - `src/components/game/routes/ProfileRoutes.tsx`
  - `src/components/game/routes/ThinkFeelRoutes.tsx`
  - `src/components/game/routes/SudokuRoutes.tsx`
  - `src/components/game/routes/MiniGameRoutes.tsx`

## Next (recommended)
### Step 1 — Extract gameplay answer logic
- [ ] Create `src/components/game/hooks/useAnswerHandler.ts`
  - Inputs: `questions`, `currentQuestionIndex`, `currentPlayer`, `difficulty`, `gameSettings`, `currentGameMode`, `player1Stats`, `player2Stats`, `logicStreak`, reflection gate state, and setters.
  - Outputs:
    - `handleAnswer(correct, timeLeft, selectedIndex)`
    - Reflection gate toggles and pending-advance handling (or return `shouldShowGate`, `onGateContinue`).
  - Must keep:
    - reflection gate trigger threshold
    - streak logic
    - stats updates
    - question advance/switch player logic
- [ ] Add unit tests for the extracted logic
  - streak bonus behavior
  - reflection gate triggers at correct attempt threshold
  - single-player advance to review

### Step 2 — Extract game setup / difficulty selection logic
- [ ] Create `src/components/game/hooks/useGameSetup.ts`
  - `handleSelectDifficulty(diff)`
  - question selection + fallback
  - A/B test session start
  - mode branching (scenario vs sudoku vs think & feel)
  - daily limit check integration

### Step 3 — Extract admin + access gates
- [ ] Create `src/components/game/hooks/usePreflightGates.ts`
  - language gate
  - contact wall gate
  - admin-login/admin isolation

### Step 4 — Remove dead imports + reduce lint warnings
- [ ] Remove unused `loginWithEmailOrPhone`, `clearFeedback`, etc.
- [ ] Address `react-hooks/exhaustive-deps` warnings in extracted hooks.

## QA gates (run after each step)
- [ ] `npm run build`
- [ ] `npm run test`
- [ ] Quick smoke test (manual):
  - profile → mode-select → welcome → difficulty → playing
  - wrong answers trigger gate
  - finish round → review → results
  - sudoku mode
  - logic detectives mode

