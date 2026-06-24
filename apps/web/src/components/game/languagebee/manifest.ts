// @languagebee-mode
import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * LanguageBee — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 *
 * Entry point is LanguageBee which drives the
 * home → game → results flow internally.
 * The cast is safe — the GameShell adapter will bridge props in Phase 9.
 */
export const languageBeeManifest: ModuleManifest = {
  id: 'languagebee',
  name: 'LanguageBee',
  emoji: '🐝',
  description: 'Learn new words through fun language games!',
  route: 'languagebee',
  skillPillars: ['LOGIC', 'EQ'],
  ageBands: ['3-5', '5-7', '8-10', '11-13', '14-17'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-purple-400 to-pink-500',
  companion: {
    name: 'Bee',
    avatar: '🐝',
    persona: 'A warm, encouraging guide who needs the child\'s help',
  },
  component: () =>
    import('./LanguageBee').then((m) => ({
      default: m.LanguageBee as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(languageBeeManifest);

