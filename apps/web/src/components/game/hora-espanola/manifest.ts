import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

/**
 * Hora Española — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 * This is the reference implementation for all other modules.
 */
export const horaEspanolaManifest: ModuleManifest = {
  id: 'hora-espanola',
  name: 'Hora Española',
  emoji: '🕐🇪🇸',
  description: 'Learn to tell time in Spanish with an interactive analog clock!',
  route: 'clock-playing',
  skillPillars: ['LOGIC'],
  ageBands: ['3-5', '6-7', '8-10', '11-13', '14-18'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-amber-400 to-orange-600',
  component: () =>
    import('./ui/HoraEspanolaAlias').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

// Self-register on import
ModuleRegistry.register(horaEspanolaManifest);

