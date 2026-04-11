# 🧘 Yoga Kids Module

Self-contained module wrapper for the Yoga Kids game.

## Architecture Note

YogaGame.tsx lives at `game/` root level.
This folder provides the modular wrapper (types, manifest, index).

## Files

| File | Purpose |
|------|---------|
| `game/YogaGame.tsx` | 520-line game component (poses + logic quiz) |
| `types/core.ts` | Module-owned prop types |
| `manifest.ts` | Self-registers with ModuleRegistry |
| `index.ts` | Barrel export |

