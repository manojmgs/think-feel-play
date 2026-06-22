import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * TIME QUEST: The Chrono World — Module Manifest
 *
 * Narrative adventure shell over Clock Master engine.
 * Parallel track architecture — same engine, different UX.
 *
 * 5 worlds, ages 3-17, covers all clock/time skills.
 * Self-registers with ModuleRegistry on import.
 */
export const timeQuestManifest: ModuleManifest = {
  id: 'time-quest',
  name: 'TIME QUEST: The Chrono World',
  emoji: '⏳🌍',
  description: 'Become a Time Architect — journey through 5 worlds from the Rhythm Garden to the Chrono Systems Lab!',
  route: 'time-quest',
  skillPillars: ['LOGIC', 'LIFE'],
  ageBands: ['3-5', '5-7', '8-10', '11-13', '14-17'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-violet-600 to-indigo-700',
  component: () =>
    import('./ui/TimeQuestShell').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

// Self-register on import
ModuleRegistry.register(timeQuestManifest);

