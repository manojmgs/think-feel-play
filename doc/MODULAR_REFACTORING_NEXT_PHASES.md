# 📋 Modular Refactoring — Next Phases Plan

**Date:** April 9, 2026  
**Completed:** Phases 0–4 (Platform Kernel, Tower Hanoi, Santa Delivery, Clock Quest, Lego)  
**Test suite:** 47 files / 575 tests passing across all migrated modules  

---

## Current State Summary

| Location | Files | Status |
|----------|-------|--------|
| `_platform/` | 34 | ✅ Done (Phase 0) |
| `tower-hanoi/` | 29 | ✅ Done (Phase 1) — types/ + engine/ + manifest |
| `santa-delivery/` | 26 | ✅ Done (Phase 2) — types/ + engine/ + manifest |
| `clock-quest/` | 19 | ✅ Done (Phase 3) — types/ + engine/ + manifest |
| `hora-espanola/` | 61 | ✅ Already modular (reference module) |
| `lego/` | 12 | ✅ Done (Phase 4) — types/ + engine/ + manifest |
| `languagebee/` | 12 | ⬜ Phase 5 |
| `domain/` (think-feel logic) | 14 | ⬜ Phase 6 |
| `ThinkFeel*.tsx` (root) | 3 | ⬜ Phase 6 |
| `SudokuGame.tsx` (root) | 2 | ⬜ Phase 7 |
| `YogaGame.tsx` (root) | 1 | ⬜ Phase 7 |
| Shared UI at `game/` root | ~25 | ⬜ Phase 9 — triage into `_platform/` or leave |

---

## Phase 4 — `lego` (Est. 0.5d, Risk: Low)

**Current files (7):**
```
lego/
  LegoBuilder.tsx           # Main game component (~large)
  LegoCategorySelect.tsx    # Category picker
  LegoGameList.tsx           # Game list
  HintButton.tsx             # Hint UI
  RevisitModal.tsx           # Revisit modal
  UnderwaterBubbles.tsx      # Visual effect
  LegoBuilder.test.tsx       # Existing test
```

**What to do:**
- Create `types/core.ts` — extract interfaces from LegoBuilder
- Create `engine/` — move any pure logic (category data, level configs)
- Create `manifest.ts` — register with ModuleRegistry
- Create `index.ts` barrel + `README.md`
- Move existing test into `__tests__/`
- No shims needed (no external consumers of flat files)

**Complexity:** Very small module, straightforward.

---

## Phase 5 — `languagebee` (Est. 1–2d, Risk: Medium)

**Current files (12):**
```
languagebee/
  LanguageBee.tsx          # Main entry
  LanguageBeeHome.tsx      # Home screen
  LanguageBeeResults.tsx   # Results screen
  FlashcardGame.tsx        # Flashcard mode
  FlashcardGame.example.tsx
  MeaningToWordGame.tsx    # Meaning→word game
  SentenceToWordGame.tsx   # Sentence→word game
  PronunciationGame.tsx    # Pronunciation game
  EmotionMatchingGame.tsx  # Emotion matching
  index.ts
  domain/
    languageBeeProgressRepository.ts
    languageBeeUnlockRepository.ts
```

**What to do:**
- Create `types/core.ts` — extract all word/game/progress types
- Create `engine/` — move `domain/` repos + any pure logic
- Create `manifest.ts` — register with ModuleRegistry
- Create `__tests__/` — test progress/unlock logic
- Align with `copilot-instructions-languagebee.md` rules
- Shim `domain/` paths

**Risk:** Medium — has separate copilot instructions file + domain repo pattern.

---

## Phase 6 — `think-feel` (Est. 2–3d, Risk: High)

**This is the most scattered module.** Code lives in 3+ places:

```
game/                              # Root-level loose files
  ThinkFeelGame.tsx                # Main game
  ThinkFeelGameChrome.tsx          # Chrome/shell
  ThinkFeelGameShell.tsx           # Shell wrapper
game/domain/                       # Shared domain logic
  thinkFeelTypes.ts                # Types
  thinkFeelDefaults.ts             # Defaults
  gamePhaseMachine.ts              # Phase state machine
  gameModeMapping.ts               # Mode→game mapping
  unlockedLevelsRepository.ts      # Persistence
  ports/                           # Port interfaces
  __tests__/                       # Domain tests
game/reflection/
  reflectAfterPersist.ts           # Post-game reflection
```

**What to do:**
1. Create `think-feel/` folder
2. Create `types/core.ts` — consolidate from `domain/thinkFeelTypes.ts`
3. Create `engine/` — move `gamePhaseMachine.ts`, `thinkFeelDefaults.ts`, `gameModeMapping.ts`, `unlockedLevelsRepository.ts`
4. Move `ThinkFeelGame.tsx`, `ThinkFeelGameChrome.tsx`, `ThinkFeelGameShell.tsx` into the folder
5. Create `manifest.ts`, `index.ts`, `__tests__/`, `README.md`
6. Leave shims at old paths (`game/ThinkFeelGame.tsx`, `game/domain/thinkFeelTypes.ts`, etc.)
7. Move `game/domain/ports/` into either `_platform/ports/` or `think-feel/engine/ports/`

**Risk:** High — most spread-out module, touches `domain/` shared folder, has existing tests.

---

## Phase 7 — `sudoku` + `yoga` (Est. 0.5d, Risk: Low)

**Currently:** Single loose files at `game/` root.

```
game/SudokuGame.tsx
game/SudokuResults.tsx
game/YogaGame.tsx
```

**What to do:**
- Create `sudoku/` → move files, add `types/core.ts`, `manifest.ts`, `index.ts`, `README.md`
- Create `yoga/` → move file, add `manifest.ts`, `index.ts`, `README.md`
- Leave shim re-exports at old paths
- These are tiny modules, minimal engine logic

---

## Phase 8 — `hora-espanola` alignment (Est. 0.5d, Risk: Low)

**Currently:** Already the gold standard modular structure! 61 files across `types/`, `engine/`, `ui/`, `state/`, `i18n/`, `__tests__/`, `manifest.ts`.

**What to do:**
- Verify manifest is registered with ModuleRegistry
- Verify barrel export matches the pattern
- Minor alignment tweaks if needed
- Basically a rubber-stamp phase

---

## Phase 9 — Cleanup + Final Wiring (Est. 1d, Risk: Medium)

**What to do:**
1. **Delete all shim files** — `types.ts`, `data.ts`, `levels.ts`, `SantaSoundSystem.ts`, etc.
2. **Triage root-level shared components:**

   | File | Decision |
   |------|----------|
   | `Confetti.tsx` | → `_platform/ui/` (shared) |
   | `FeedbackOverlay.tsx` | → `_platform/ui/` (shared) |
   | `SoundOnboardingDialog.tsx` | → `_platform/ui/` (shared) |
   | `GameControls.tsx` | → `_platform/ui/` (shared) |
   | `GameLoadingScreen.tsx` | → `_platform/ui/` (shared) |
   | `GameModeSelect.tsx` | → `_platform/ui/` (wired to ModuleRegistry) |
   | `ReflectionGate.tsx` | → `_platform/ui/` (cross-module) |
   | `ScenarioCard.tsx` | → `_platform/ui/` |
   | `ConsequenceCard.tsx` | → `_platform/ui/` |
   | `QuestionCard.tsx` | → `_platform/ui/` |
   | `Sparkles.tsx` | → `_platform/ui/` |
   | `SuccessAnimation.tsx` | → `_platform/ui/` |
   | `WelcomeScreen.tsx` | → `_platform/ui/` |
   | `DifficultySelect.tsx` | → `_platform/ui/` |
   | `UnifiedDifficultySelect.tsx` | → `_platform/ui/` |
   | `FloatingElements.tsx` | → `_platform/ui/` |
   | `ComingSoonCard.tsx` | → `_platform/ui/` |
   | `ContactWall.tsx` | → Evaluate: keep or remove |
   | `Leaderboard.tsx` | → Evaluate: keep or remove |
   | `GameResults.tsx` | → `_platform/ui/` |
   | `RoundReview.tsx` | → `_platform/ui/` |
   | `ScoreBoard.tsx` | → `_platform/ui/` |
   | `SkillAnalysis.tsx` | → `_platform/ui/` |
   | `SkillTree.tsx` | → `_platform/ui/` |
   | `PlayerProfile.tsx` | → `_platform/ui/` |
   | `VoiceButton.tsx` | → `_platform/ui/` |
   | `LanguageSelector.tsx` | → `_platform/ui/` or parent folder |
   | `LanguageSwitcherFloat.tsx` | → `_platform/ui/` |

3. **Wire GameModeSelect to ModuleRegistry** — replace hardcoded game list
4. **Remove `game/domain/`** — should be empty after Phase 6
5. **Final `tsc --noEmit` + full test suite**
6. **Add ESLint rules**: `complexity: ['error', 10]`, `sonarjs/cognitive-complexity: ['error', 15]`

---

## Recommended Execution Order

```
Phase 4: lego          → ✅ Done
Phase 7: sudoku + yoga → 0.5d  (quick win, loose files → folders)
Phase 5: languagebee   → 1–2d  (medium, has domain/)
Phase 6: think-feel    → 2–3d  (hardest, most scattered)
Phase 8: hora-espanola → 0.5d  (alignment only)
Phase 9: cleanup       → 1d    (delete shims, move shared UI)
```

**Total remaining:** ~5–7 days

---

## Decision Points (Need Your Input)

1. **Phase 6 — `domain/` folder:** Some files (`gamePhaseMachine.ts`, `ports/`) are used by think-feel AND possibly other games. Should they go to `_platform/` or stay in `think-feel/engine/`?

2. **Phase 9 — Shared UI components:** 25+ files at `game/` root. Move ALL to `_platform/ui/`? Or create a `_shared/` parallel folder?

3. **ESLint enforcement:** Add complexity rules now (risk: may flag existing code) or defer to Phase 9?

---

## Summary: What's Next?

**Immediate next action:** Phase 7 (`sudoku` + `yoga`) — two tiny loose files at `game/` root, ~30 min.

Say **"go ahead"** to start Phase 7.

