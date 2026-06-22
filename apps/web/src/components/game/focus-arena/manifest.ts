import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Focus Arena — Module Manifest.
 * EXEC pillar (THINKING_OS_BLUEPRINT_V1, April 2026).
 * Sub-skills: initiation, planning, focus, inhibition, flexibility, completion, time_mgmt, presentation.
 */
export const focusArenaManifest: ModuleManifest = {
  id: 'focus-arena',
  name: 'Focus Arena',
  emoji: '🎯',
  description: 'Start, focus, finish. Train the brain that gets things done.',
  route: 'focus-arena',
  skillPillars: ['EXEC'],
  ageBands: ['3-5', '5-7', '8-10', '11-13', '14-17'],
  tier: 'free',
  available: false,
  color: 'bg-gradient-to-br from-emerald-400 to-teal-700',
  component: () =>
    import('./ui/FocusArenaShell').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(focusArenaManifest);

