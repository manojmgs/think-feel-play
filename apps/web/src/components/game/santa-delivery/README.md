# 🎅 Santa's Delivery — Module

Route-planning game teaching strategic thinking through consequence-based learning.

## Folder Structure

```
santa-delivery/
├── types/
│   ├── core.ts           # All module-owned type definitions
│   └── index.ts          # Barrel export
├── engine/
│   ├── constants.ts      # VEHICLES, SANTA_THEME, PATH_INFO
│   ├── levels.ts         # Level data (all age bands)
│   ├── santaEngine.ts    # State factory, edge finders, completion check
│   ├── santaSounds.ts    # Howler.js sound system (no React)
│   ├── efficiencyCalculator.ts  # Pure functions for scoring
│   └── index.ts          # Barrel export
├── ui/ (screens still at root — Phase 9 will nest)
│   SantaDeliveryRoute.tsx
│   SantaGame.tsx
│   SantaStartScreen.tsx
│   SantaWinScreen.tsx
│   SantaMap.tsx
│   SantaCharacter.tsx
│   AnimatedSanta.tsx
│   SantaAnimations.tsx
│   SantaMobileSystem.tsx
│   SantaPathAnimation.tsx
│   WeatherOverlay.tsx
│   HowToPlayModal.tsx
├── __tests__/
│   └── santaEngine.test.ts
├── manifest.ts           # ModuleRegistry self-registration
├── index.ts              # Public barrel export
├── README.md
├── types.ts              # ⚠️ Shim (deprecated)
├── levels.ts             # ⚠️ Shim (deprecated)
└── SantaSoundSystem.ts   # ⚠️ Shim (deprecated)
```

## Design Patterns

| Pattern | Where |
|---------|-------|
| **Factory** | `manifest.ts` → `ModuleRegistry.register()` |
| **Strategy** | `efficiencyCalculator.ts` — pluggable scoring |
| **State** | `SantaGameState` explicit phase machine |
| **Template Method** | `IGameModule` lifecycle via manifest |
| **Adapter** | Sound system wraps Howler.js behind module API |
| **SRP** | `engine/` = pure logic, `ui/` = React components |
| **OCP** | New levels added to `engine/levels.ts` without touching engine |
| **DIP** | Components depend on types/core interfaces, not on engine internals |

## Age Bands

| Tier | Ages | Levels | Constraints |
|------|------|--------|-------------|
| Explorer | 3-5 | 3 | No timer, no cost |
| Planner | 5-7 | 3 | Path comparison |
| Strategist | 8-10 | 4 | Time pressure, blocked paths |
| Optimizer | 11-13 | 3 | Budget + vehicles |
| Master | 14-17 | 2 | Multi-objective, TSP-like |

## Shim Files

The following files are **deprecated shims** kept for backward compatibility.
They re-export from the new canonical locations and will be deleted in Phase 9:

- `types.ts` → `types/core.ts` + `engine/constants.ts`
- `levels.ts` → `engine/levels.ts`
- `SantaSoundSystem.ts` → `engine/santaSounds.ts`

