import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Quest Builder — Hybrid module orchestrating Creative → Logic → Execution.
 * Implements the 3-mode loop from THINKING_OS_BLUEPRINT_V1 §4.
 */
export const questBuilderManifest: ModuleManifest = {
  id: 'quest-builder',
  name: 'Quest Builder',
  emoji: '🗺️',
  description: 'End-to-end challenges that move from idea → choice → ship.',
  route: 'quest-builder',
  skillPillars: ['CREATIVITY', 'LOGIC', 'EXEC'],
  ageBands: ['6-7', '8-10', '11-13', '14-18'],
  tier: 'free',
  available: false,
  color: 'bg-gradient-to-br from-fuchsia-500 to-amber-500',
  component: () =>
    import('./ui/QuestBuilderShell').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(questBuilderManifest);

