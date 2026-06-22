# 🧱 LEGO Builder Module

Self-contained game module following the Hora Española pattern.

## Folder Layout

| Folder / File | Contents |
|---------------|----------|
| `types/core.ts` | Module-owned types (`PlacedBlock`, `LegoBuilderProps`, etc.) + re-exports from `@/data/legoContent` |
| `types/index.ts` | Barrel re-export |
| `engine/index.ts` | Re-exports pure logic from `@/data/legoContent` — placement rules, persistence, queries |
| `manifest.ts` | Self-registers with `ModuleRegistry` for plug-and-play |
| `index.ts` | Barrel export: default `LegoCategorySelect` + `LegoBuilder` + public types |
| `__tests__/` | Co-located unit tests (23 engine + 2 render) |

## UI Components

| Component | Purpose |
|-----------|---------|
| `LegoCategorySelect` | Entry screen — pick a category (Disney, etc.) |
| `LegoGameList` | Pick a specific game within a category |
| `LegoBuilder` | Main game — tap-to-place block building (1046 lines) |
| `HintButton` | Multi-mode hint overlay (highlight / auto-place / nudge) |
| `RevisitModal` | View/edit modal for completed levels |
| `UnderwaterBubbles` | Ambient visual effect for underwater theme |

## Data Source

All game content lives in `@/data/legoContent.ts` (703 lines). The `engine/`
barrel re-exports those functions so consumers only need one import path.

## Migration History (Phase 4)

- Types extracted → `types/core.ts` + `types/index.ts`
- Engine re-exports from `@/data/legoContent` → `engine/index.ts`
- Test moved from `LegoBuilder.test.tsx` → `__tests__/LegoBuilder.test.tsx`
- Engine unit tests added → `__tests__/legoEngine.test.ts` (23 tests)
- Root `LegoBuilder.test.tsx` → deprecated shim

## Running Tests

```powershell
cd apps/web
npx vitest run --reporter=verbose src/components/game/lego/__tests__/
```

