/**
 * ModuleRenderer — Universal module rendering component.
 *
 * Replaces the hardcoded phase-switch in ThinkFeelGameShell.
 * Given a module ID, it:
 *   1. Resolves the manifest from ModuleRegistry
 *   2. Lazy-loads the module component
 *   3. Wraps it in SessionShell (regulation → playing → reflection → results)
 *   4. Provides Module SDK context
 *
 * @example
 * // In the main game router:
 * <ModuleRenderer
 *   moduleId="logic-detectives"
 *   profileId={profile.id}
 *   playerName={profile.name}
 *   playerAge={profile.age}
 *   onComplete={handleGoHome}
 * />
 */

import React, { Suspense, useMemo } from 'react';
import { ModuleRegistry } from '@/components/game/_platform/registry/ModuleRegistry';
import type { GameModuleProps } from '@/components/game/_platform/registry/ModuleManifest';
import type { AgeGroup } from '@/components/game/_platform/types/ageBands';
import { resolveAgeGroup } from '@/components/game/_platform/types/ageBands';

// ─── PROPS ────────────────────────────────────────────────────────────────────

export interface ModuleRendererProps {
  /** The module to render (must be registered in ModuleRegistry). */
  moduleId: string;
  /** Player profile ID. */
  profileId: string;
  /** Player display name. */
  playerName: string;
  /** Player age (numeric). */
  playerAge: number;
  /** UI language code. */
  language?: string;
  /** Difficulty level. */
  difficulty?: 'easy' | 'medium' | 'hard' | 'expert';
  /** Called when the module session ends. */
  onComplete: (score: number) => void;
  /** Called when user quits mid-session. */
  onQuit: () => void;
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export function ModuleRenderer({
  moduleId,
  profileId,
  playerName,
  playerAge,
  onComplete,
  onQuit,
}: ModuleRendererProps) {
  const manifest = useMemo(() => ModuleRegistry.getById(moduleId), [moduleId]);

  if (!manifest) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6">
        <div className="text-center">
          <p className="text-lg text-gray-600">Module not found: {moduleId}</p>
          <button
            onClick={onQuit}
            className="mt-4 px-4 py-2 bg-gray-200 rounded-lg min-w-[48px] min-h-[48px]"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Verify age band compatibility
  const ageGroup: AgeGroup = resolveAgeGroup(playerAge);
  if (!manifest.ageBands.includes(ageGroup)) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6">
        <div className="text-center">
          <p className="text-lg text-gray-600">
            This activity isn&apos;t available for your age group yet.
          </p>
          <button
            onClick={onQuit}
            className="mt-4 px-4 py-2 bg-gray-200 rounded-lg min-w-[48px] min-h-[48px]"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Lazy-load the module component from manifest
  const LazyModule = React.lazy(manifest.component);

  const moduleProps: GameModuleProps = {
    playerName,
    playerAge,
    profileId,
    onQuit,
    onComplete,
  };

  return (
    <Suspense fallback={<ModuleLoadingState />}>
      <LazyModule key={profileId} {...moduleProps} />
    </Suspense>
  );
}

function ModuleLoadingState() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-pulse text-gray-400 text-lg">Loading module...</div>
    </div>
  );
}
