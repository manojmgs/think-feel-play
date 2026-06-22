import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Think-Feel — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 *
 * Entry point is ThinkFeelGame — the root orchestrator that manages
 * all game phases (profile, mode-select, playing, results, etc.).
 * The cast is safe — the GameShell adapter will bridge props in Phase 9.
 */
export const thinkFeelManifest: ModuleManifest = {
  id: 'think-feel',
  name: 'Think & Feel',
  emoji: '🧠❤️',
  description: 'Build emotional intelligence and logic skills!',
  route: 'think-feel',
  skillPillars: ['LOGIC', 'EQ'],
  ageBands: ['3-5', '5-7', '8-10', '11-13', '14-17'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-blue-400 to-purple-500',
  component: () =>
    import('../ThinkFeelGame').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(thinkFeelManifest);

