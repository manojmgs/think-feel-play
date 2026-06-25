import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Logic Detectives — Module Manifest
 *
 * LOGIC pillar game. Ages 3-17, all bands.
 * Two question families: LogicPuzzle (3-7) + ScenarioQuestion (8-17).
 * Self-registers with ModuleRegistry on import.
 */
export const logicDetectivesManifest: ModuleManifest = {
  id: 'logic-detectives',
  name: 'Logic Detectives',
  emoji: '🧩🔍',
  description: 'Build critical thinking and reasoning skills through real-world detective challenges!',
  route: 'logic-detectives',
  skillPillars: ['LOGIC'],
  ageBands: ['3-5', '6-7', '8-10', '11-13', '14-18'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-blue-500 to-indigo-700',
  component: () =>
    import('./ui/LogicDetectivesShell').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

// Self-register on import
ModuleRegistry.register(logicDetectivesManifest);

