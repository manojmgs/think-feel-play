import type { GameModuleProps } from '../../_platform/registry/ModuleManifest';

/** Quest Builder — Shell (placeholder). */
export default function QuestBuilderShell(_: GameModuleProps): JSX.Element {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-bold">Quest Builder 🗺️</h1>
      <p className="text-lg opacity-70">Idea → Choice → Ship.</p>
      <p className="text-sm opacity-50">Coming soon.</p>
    </div>
  );
}

