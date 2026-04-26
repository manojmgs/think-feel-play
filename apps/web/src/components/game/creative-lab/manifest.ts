import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Creative Lab — Module Manifest.
 *
 * CREATIVITY pillar (THINKING_OS_BLUEPRINT_V1, April 2026).
 * Sub-skills: divergent, reframing, combination, questioning, narrative, aesthetic.
 * Self-registers with ModuleRegistry on import.
 */
export const creativeLabManifest: ModuleManifest = {
  id: 'creative-lab',
  name: 'Creative Lab',
  emoji: '💡',
  description: 'Generate ideas, flip perspectives, and build new things from old parts.',
  route: 'creative-lab',
  skillPillars: ['CREATIVITY'],
  ageBands: ['3-5', '5-7', '8-10', '11-13', '14-17'],
  tier: 'free',
  available: false, // Coming soon — content authoring in progress (see data/index.ts)
  color: 'bg-gradient-to-br from-amber-400 to-orange-600',
  component: () =>
    import('./ui/CreativeLabShell').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(creativeLabManifest);

