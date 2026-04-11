import type { ComponentType } from 'react';
import type { AgeGroup } from '../types/ageBands';
import type { SkillPillar } from '../types/skillPillar';

/**
 * Props that the GameShell passes to every module's root component.
 */
export interface GameModuleProps {
  readonly playerName: string;
  readonly playerAge?: number;
  readonly profileId?: string;
  readonly onQuit: () => void;
  readonly onComplete: (score: number) => void;
}

/**
 * Module Manifest — the registration entry every module exports.
 *
 * Factory pattern: the registry holds manifests and lazily creates components.
 *
 * Every new module provides one of these in its `manifest.ts` file
 * and calls `ModuleRegistry.register(manifest)` at import time.
 */
export interface ModuleManifest {
  /** Unique identifier — matches the folder name (e.g. 'hora-espanola'). */
  readonly id: string;

  /** Display name shown in the game picker. */
  readonly name: string;

  /** Emoji icon. */
  readonly emoji: string;

  /** Short description. */
  readonly description: string;

  /** Phase key used by GameShell to route to this module. */
  readonly route: string;

  /** Which skill pillars this module serves. */
  readonly skillPillars: readonly SkillPillar[];

  /** Which age groups this module supports. */
  readonly ageBands: readonly AgeGroup[];

  /** Free or premium tier. */
  readonly tier: 'free' | 'premium';

  /** Is this module available or coming soon? */
  readonly available: boolean;

  /** Tailwind gradient class for the card. */
  readonly color: string;

  /** Lazy-load the module's root component. */
  readonly component: () => Promise<{ default: ComponentType<GameModuleProps> }>;
}

