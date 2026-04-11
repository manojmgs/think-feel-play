import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * LEGO Builder — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 *
 * Entry point is LegoCategorySelect which drives the
 * category → game-list → builder flow.
 * The cast is safe — the GameShell adapter will bridge props in Phase 9.
 */
export const legoManifest: ModuleManifest = {
  id: 'lego',
  name: 'LEGO Builder',
  emoji: '🧱',
  description: 'Build magical worlds block by block!',
  route: 'lego',
  skillPillars: ['LOGIC', 'EQ'],
  ageBands: ['3-5', '5-7', '8-10'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-yellow-400 to-orange-500',
  component: () =>
    import('./LegoCategorySelect').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(legoManifest);

