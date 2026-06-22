# 🗼 Tower of Hanoi Module

Self-contained game module following the Hora Española pattern.

## Folder Layout

| Folder | Contents |
|--------|----------|
| `types/` | Module-owned TypeScript types (`HanoiState`, `HanoiTier`, `HanoiGameResult`, etc.) |
| `engine/` | Pure game logic — `hanoiEngine`, `hanoiSounds`, `personalBestTracker`, `hintGate` |
| `ui/` | React components (currently at root level; will be moved in a future cleanup pass) |
| `__tests__/` | Co-located unit tests |

## Key Files

- `manifest.ts` — Registers with `ModuleRegistry` for plug-and-play
- `index.ts` — Barrel export: default `TowerHanoiRoute` + public types

## Migration History

- Engine moved from `lib/hanoiEngine.ts` → `engine/hanoiEngine.ts`
- Sounds moved from `lib/hanoiSounds.ts` → `engine/hanoiSounds.ts`
- Personal best service moved from `services/game/HanoiPersonalBestService.ts` → `engine/personalBestTracker.ts`
- Hint gate moved from `hanoiHintGate.ts` → `engine/hintGate.ts`
- Shim re-exports left at old paths for backward compatibility

## Running Tests

```powershell
npm --prefix apps/web run test -- --run src/components/game/tower-hanoi/__tests__/
```

