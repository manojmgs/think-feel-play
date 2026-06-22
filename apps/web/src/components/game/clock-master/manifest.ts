import type { ComponentType } from 'react';
import type { GameModuleProps, ModuleManifest } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

export const clockMasterManifest: ModuleManifest = {
  id: 'clock-master',
  name: 'Clock Master',
  emoji: '🕐🌍',
  description: 'Learn to tell time across analog, digital, Roman, and world-clock challenges.',
  route: 'clock-playing',
  skillPillars: ['LOGIC'],
  ageBands: ['3-5', '5-7', '8-10', '11-13', '14-17'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-amber-400 to-orange-600',
  component: () =>
    import('./ui/ClockMaster').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(clockMasterManifest);
