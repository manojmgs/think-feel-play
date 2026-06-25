import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Yoga — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 * Actual component lives at game/YogaGame.tsx (root-level).
 */
export const yogaManifest: ModuleManifest = {
  id: 'yoga',
  name: 'Yoga Kids',
  emoji: '🧘',
  description: 'Breathe, stretch, and learn with yoga poses!',
  route: 'yoga',
  skillPillars: ['EQ'],
  ageBands: ['3-5', '6-7', '8-10'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-green-300 to-emerald-500',
  component: () =>
    import('../YogaGame').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(yogaManifest);

