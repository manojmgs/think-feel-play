# 🧩 Sudoku Module

Self-contained module wrapper for the Spanish Sudoku game.

## Architecture Note

SudokuGame.tsx and SudokuResults.tsx live at `game/` root level.
This folder provides the modular wrapper (types, manifest, index).

## Files

| File | Purpose |
|------|---------|
| `game/SudokuGame.tsx` | 393-line game component |
| `game/SudokuResults.tsx` | 109-line results screen |
| `types/core.ts` | Module-owned prop types |
| `manifest.ts` | Self-registers with ModuleRegistry |
| `index.ts` | Barrel export |

