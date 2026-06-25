import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Sudoku — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 * Actual component lives at game/SudokuGame.tsx (root-level).
 */
export const sudokuManifest: ModuleManifest = {
  id: 'sudoku',
  name: 'Spanish Sudoku',
  emoji: '🧩',
  description: 'Learn Spanish words with sudoku puzzles!',
  route: 'sudoku',
  skillPillars: ['LOGIC'],
  ageBands: ['6-7', '8-10', '11-13', '14-18'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-green-400 to-teal-500',
  component: () =>
    import('../SudokuGame').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(sudokuManifest);

