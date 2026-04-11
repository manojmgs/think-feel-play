/**
 * Logic Detectives — Root Game Component (stub)
 *
 * Full UI implementation follows module scaffold in Phase 2.
 * This stub satisfies module registration and routing.
 */
import React from 'react';
import type { GameModuleProps } from '../_platform/registry/ModuleManifest';

export default function LogicDetectivesGame({ playerName, playerAge, onQuit }: GameModuleProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-700 text-white p-8">
      <div className="text-6xl mb-4">🧩🔍</div>
      <h1 className="text-3xl font-bold mb-2">Logic Detectives</h1>
      <p className="text-lg opacity-80 mb-6">
        Welcome, Detective {playerName}!{playerAge ? ` (Age ${playerAge})` : ''}
      </p>
      <p className="text-sm opacity-60 mb-8 text-center max-w-md">
        Build critical thinking and reasoning skills through real-world detective challenges.
        Full game UI coming in Phase 2.
      </p>
      <button
        onClick={onQuit}
        className="bg-white text-indigo-700 font-semibold px-6 py-3 rounded-full hover:bg-indigo-50 transition-colors"
      >
        Back to Games
      </button>
    </div>
  );
}

