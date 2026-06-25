/**
 * Santa's Delivery — Module Manifest
 *
 * Self-registers with the platform's ModuleRegistry on import.
 */

import type { ComponentType } from 'react';
import type { ModuleManifest, GameModuleProps } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

export const santaDeliveryManifest: ModuleManifest = {
  id: 'santa-delivery',
  name: "Santa's Delivery",
  emoji: '🎅🎁',
  description: 'Plan the best route to deliver gifts to every house!',
  route: 'santa-delivery',
  // LOGIC only — graph path-planning is a pure LOGIC pillar exercise.
  // EQ was removed: nothing in the module currently maps to an EQ_*
  // sub-skill. Add back only when an explicit resilience/persistence
  // mechanic ships and is mapped (e.g., EQ_RESILIENCE).
  skillPillars: ['LOGIC'],
  ageBands: ['3-5', '6-7', '8-10', '11-13', '14-18'],
  tier: 'free',
  available: true,
  color: 'bg-gradient-to-br from-red-400 to-green-600',
  component: () =>
    import('./SantaDeliveryRoute').then((m) => ({
      default: m.default as unknown as ComponentType<GameModuleProps>,
    })),
};

ModuleRegistry.register(santaDeliveryManifest);

