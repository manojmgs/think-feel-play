// @languagebee-mode
import type { ModuleManifest } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * LanguageBee — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 *
 * Entry point is LanguageBee which drives the
 * home → game → results flow internally.
 * The host adapter maps the platform props into LanguageBee's domain props.
 */
export const languageBeeManifest: ModuleManifest = {
  id: 'languagebee',
  name: 'LanguageBee',
  emoji: '🐝',
  description: 'Learn new words through fun language games!',
  route: 'languagebee',
  skillPillars: ['LOGIC', 'EQ'],
  ageBands: ['3-5', '6-7', '8-10', '11-13', '14-18'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-purple-400 to-pink-500',
  companion: {
    name: 'Bee',
    avatar: '🐝',
    persona: 'A warm, encouraging guide who needs the child\'s help',
  },
  component: () =>
    import('./LanguageBeeHostAdapter').then((m) => ({
      default: m.LanguageBeeHostAdapter,
    })),
};

ModuleRegistry.register(languageBeeManifest);

