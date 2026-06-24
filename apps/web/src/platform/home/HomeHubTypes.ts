import type { ComponentType } from 'react';
import type { AgeGroup } from '@/components/game/_platform/types/ageBands';

/**
 * Home Hub contract — the STABLE data shape every hub layout consumes.
 *
 * This contract is intentionally decoupled from `ModuleManifest` so the visual
 * layout (V1 card hub today, V2 living-map later) can be swapped without
 * changing any data wiring. Layouts are pure presentation: they receive this
 * normalized shape and never touch the registry directly.
 */
export interface HubModule {
  readonly id: string;
  readonly name: string;
  readonly emoji: string;
  readonly description: string;
  /** Tailwind gradient classes from the module manifest. */
  readonly color: string;
  /** Optional per-module companion name (e.g. 'Bee'). */
  readonly companionName?: string;
}

/** Props passed to every hub layout strategy. Stable across V1 → V2. */
export interface HomeHubLayoutProps {
  readonly modules: readonly HubModule[];
  readonly childName: string;
  readonly childAge: number;
  readonly ageGroup: AgeGroup;
  readonly onSelect: (moduleId: string) => void;
}

/**
 * A hub layout strategy is just a React component over the stable contract.
 * Swap the strategy to change the look (grid → living-map) with zero data churn.
 */
export type HomeHubLayout = ComponentType<HomeHubLayoutProps>;
