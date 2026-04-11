# Phase 9 — Remaining Cleanup Checklist

**Status:** Wiring complete. Shim deletion + shared UI moves deferred to separate PRs.

## ✅ Completed in Phase 9

- [x] Created `_platform/registry/loadAllModules.ts` — central manifest loader
- [x] All 9 modules self-register via `loadAllModules` import
- [x] Integration test: `loadAllModules.test.ts` — 14 tests verifying all modules
- [x] Final TypeScript check: 0 errors
- [x] Final test suite: 178+ tests passing across all modules

## ⬜ Deferred to Separate PRs

### PR 1: Delete Deprecated Shim Files

These re-export shims were left at old paths for backward compatibility.
Delete once all consumers are confirmed to use canonical imports.

| Module | Shim File | Canonical Location |
|--------|-----------|-------------------|
| `santa-delivery` | `types.ts` | `types/core.ts` |
| `santa-delivery` | `levels.ts` | `engine/levels.ts` |
| `santa-delivery` | `SantaSoundSystem.ts` | `engine/santaSounds.ts` |
| `clock-quest` | `types.ts` | `types/core.ts` |
| `clock-quest` | `data.ts` | `engine/` |
| `clock-quest` | `curriculum.ts` | `engine/curriculum.ts` |
| `lego` | `LegoBuilder.test.tsx` (root) | `__tests__/LegoBuilder.test.tsx` |

### PR 2: Move Shared UI Components to `_platform/ui/`

~25 components at `game/` root that are used by multiple modules.

| Component | Used By |
|-----------|---------|
| `Confetti.tsx` | lego, think-feel |
| `FeedbackOverlay.tsx` | lego, think-feel, yoga |
| `SuccessAnimation.tsx` | lego, sudoku |
| `FloatingElements.tsx` | lego |
| `ReflectionGate.tsx` | think-feel, languagebee |
| `GameControls.tsx` | think-feel |
| `GameLoadingScreen.tsx` | think-feel |
| `GameModeSelect.tsx` | think-feel (→ wire to ModuleRegistry) |
| `ScenarioCard.tsx` | think-feel |
| `ConsequenceCard.tsx` | think-feel |
| `QuestionCard.tsx` | think-feel |
| `WelcomeScreen.tsx` | think-feel |
| `DifficultySelect.tsx` | think-feel |
| `UnifiedDifficultySelect.tsx` | think-feel, sudoku |
| `ComingSoonCard.tsx` | think-feel |
| `GameResults.tsx` | think-feel |
| `RoundReview.tsx` | think-feel |
| `ScoreBoard.tsx` | think-feel |
| `SkillAnalysis.tsx` | think-feel |
| `SkillTree.tsx` | think-feel |
| `PlayerProfile.tsx` | think-feel |
| `VoiceButton.tsx` | think-feel |
| `LanguageSelector.tsx` | think-feel |
| `LanguageSwitcherFloat.tsx` | think-feel |

### PR 3: Wire GameModeSelect to ModuleRegistry

Replace hardcoded game list in `GameModeSelect.tsx` with:
```tsx
import { ModuleRegistry } from './_platform';
const modules = ModuleRegistry.getAvailable();
```

### PR 4: Add ESLint Complexity Rules

```json
{
  "complexity": ["error", 10],
  "sonarjs/cognitive-complexity": ["error", 15]
}
```

Note: May flag existing code. Run audit first before enabling as errors.

