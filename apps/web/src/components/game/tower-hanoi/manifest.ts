import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Tower of Hanoi — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 *
 * Note: TowerHanoiRoute currently uses its own props shape.
 * The cast here is safe — the GameShell adapter will bridge props in Phase 9.
 */
export const towerHanoiManifest: ModuleManifest = {
  id: 'tower-hanoi',
  name: 'LEGO Hanoi',
  emoji: '🗼🧱',
  description: "Move bricks to build the tower — big can't go on small!",
  route: 'hanoi',
  skillPillars: ['EQ', 'LOGIC'],
  ageBands: ['3-5', '5-7', '8-10', '11-13', '14-17'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-rose-400 to-fuchsia-600',
  component: () =>
    import('./TowerHanoiRoute').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(towerHanoiManifest);

