import { useMemo } from 'react';
import type { AgeGroup } from '@/components/game/_platform/types/ageBands';
import type { ModuleManifest } from '@/components/game/_platform/registry/ModuleManifest';
import { ModuleRegistry } from '@/components/game/_platform/registry/ModuleRegistry';
import type { HomeHubLayout, HubModule } from './HomeHubTypes';
import { WorldHubLayout } from './layouts/WorldHubLayout';

/**
 * HomeHub — platform-wide, registry-driven kid home.
 *
 * Lists the modules available for the child's age band (from the ModuleRegistry,
 * never hardcoded) and renders them through a swappable {@link HomeHubLayout}
 * strategy. V1 ships {@link WorldHubLayout}; a V2 living-map can be passed in
 * later without touching this container or any data wiring.
 *
 * Kid-only surface. It performs NO role checks — it is rendered inside the
 * already role-gated kid play view, so it must not be mounted on teacher/parent
 * routes.
 */
export interface HomeHubProps {
  readonly childName: string;
  readonly childAge: number;
  readonly ageGroup: AgeGroup;
  readonly onSelect: (moduleId: string) => void;
  /** Override the presentation strategy (defaults to the V1 card hub). */
  readonly layout?: HomeHubLayout;
}

function toHubModule(manifest: ModuleManifest): HubModule {
  return {
    id: manifest.id,
    name: manifest.name,
    emoji: manifest.emoji,
    description: manifest.description,
    color: manifest.color,
    companionName: manifest.companion?.name,
  };
}

export function HomeHub({
  childName,
  childAge,
  ageGroup,
  onSelect,
  layout: Layout = WorldHubLayout,
}: HomeHubProps): JSX.Element {
  const modules = useMemo<HubModule[]>(
    () =>
      ModuleRegistry.getAvailable()
        .filter((manifest) => manifest.ageBands.includes(ageGroup))
        .map(toHubModule),
    [ageGroup],
  );

  return (
    <Layout
      modules={modules}
      childName={childName}
      childAge={childAge}
      ageGroup={ageGroup}
      onSelect={onSelect}
    />
  );
}
