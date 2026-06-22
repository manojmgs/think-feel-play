# 🧠❤️ Think-Feel Module

Root orchestrator module following the Hora Española pattern.

## Architecture Note

Think-Feel is the **root game orchestrator** — it manages ALL game phases
(profile selection, mode selection, playing, results, etc.). Unlike other
modules that are fully self-contained in their folder, Think-Feel's core
files remain at `game/` root level:

- `game/ThinkFeelGame.tsx` — Main controller (898 lines)
- `game/ThinkFeelGameShell.tsx` — Presentational shell
- `game/ThinkFeelGameChrome.tsx` — Chrome/toolbar
- `game/domain/` — Pure domain logic

This `think-feel/` folder provides the modular wrapper (types, engine barrel,
manifest, tests) while the actual code stays in place.

## Folder Layout

| Folder / File | Contents |
|---------------|----------|
| `types/core.ts` | Re-exports from `game/domain/` types |
| `types/index.ts` | Barrel re-export |
| `engine/index.ts` | Barrel re-exporting from `game/domain/` (state machine, defaults, mapping, persistence, reflection) |
| `manifest.ts` | Self-registers with `ModuleRegistry` |
| `index.ts` | Barrel export: ThinkFeelGame + types + manifest |
| `__tests__/` | Co-located engine unit tests |

## Domain Logic (at `game/domain/`)

| File | Lines | Purpose |
|------|-------|---------|
| `thinkFeelTypes.ts` | 48 | GamePhase, SkillTotals, PlayerStats, PlayerAnswer |
| `thinkFeelDefaults.ts` | 18 | Initial state factories |
| `gamePhaseMachine.ts` | 108 | Pure state machine — all allowed phase transitions |
| `gameModeMapping.ts` | 23 | GameModeId → phase machine event mode |
| `unlockedLevelsRepository.ts` | 75 | Level unlock persistence with storage port |
| `ports/` | 4 files | Port interfaces (storage, analytics, clock, cloud sync) |

## Existing Tests (at `game/domain/__tests__/`)

| File | Tests |
|------|-------|
| `gamePhaseMachine.test.ts` | 7 tests — phase transitions |
| `gameModeMapping.test.ts` | 1 test — mode mapping |
| `unlockedLevelsRepository.test.ts` | 4 tests — parse, persist, unlock |

## Running Tests

```powershell
cd apps/web
npx vitest run --reporter=verbose src/components/game/think-feel/__tests__/
npx vitest run --reporter=verbose src/components/game/domain/__tests__/
```

