/**
 * ThinkFeelGameView (Refactored) — Thin Orchestration Shell
 *
 * BEFORE: 260+ lines, wiring 11 hooks, managing 30+ state variables,
 *         handling regulation, reflection, telemetry, offline, and
 *         rendering decisions all in one component.
 *
 * AFTER: ~80 lines. A thin shell that:
 *   1. Reads current profile
 *   2. Delegates to ModuleRenderer (which handles lifecycle)
 *   3. Handles top-level routing (mode select vs playing)
 *
 * All cross-cutting concerns (regulation, reflection, offline, telemetry)
 * are handled by the runtime layer automatically.
 *
 * MIGRATION NOTE: This is a TARGET state. The actual migration happens
 * incrementally — see PLATFORM_RUNTIME_ARCHITECTURE.md for the plan.
 *
 * @module ThinkFeelGameView (v2 — runtime-driven)
 */

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { useLanguage } from '@/contexts/LanguageContext';
import { ModuleRenderer } from '@/runtime/ModuleRenderer';
import { resolveAgeGroup } from '@/components/game/_platform/types/ageBands';
import { HomeHub } from '@/platform/home/HomeHub';
// Side-effect import: self-registers every module manifest into ModuleRegistry.
import '@/components/game/_platform/registry/loadAllModules';
import { LanguageSwitcherFloat } from './LanguageSwitcherFloat';

// ─── TYPES ────────────────────────────────────────────────────────────────────

type ViewPhase = 'module-select' | 'playing';

// ─── COMPONENT ────────────────────────────────────────────────────────────────

/**
 * ThinkFeelGameView v2 — thin orchestration shell.
 *
 * Responsibilities:
 *   1. Profile context (who is playing)
 *   2. Module selection (which module to play)
 *   3. Delegates to ModuleRenderer (which handles everything else)
 *
 * NO regulation logic. NO reflection logic. NO telemetry wiring.
 * NO offline handling. NO age adaptation. The runtime handles all of it.
 */
export function ThinkFeelGameViewV2() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { language } = useLanguage();
  const playerProfile = usePlayerProfile();
  const { currentProfile } = playerProfile;

  const [phase, setPhase] = useState<ViewPhase>('module-select');
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);

  const childAge = currentProfile?.age ?? 8;
  const childName = currentProfile?.name ?? 'Player';
  const ageGroup = resolveAgeGroup(childAge);

  const handleSelectModule = useCallback((moduleId: string) => {
    setActiveModuleId(moduleId);
    setPhase('playing');
  }, []);

  const handleModuleComplete = useCallback((_score: number) => {
    setPhase('module-select');
    setActiveModuleId(null);
  }, []);

  const handleQuit = useCallback(() => {
    setPhase('module-select');
    setActiveModuleId(null);
  }, []);

  const handleGoHome = useCallback(() => {
    navigate('/');
  }, [navigate]);

  // ─── RENDER ───────────────────────────────────────────────────────────────

  if (phase === 'playing' && activeModuleId) {
    return (
      <>
        <LanguageSwitcherFloat />
        <ModuleRenderer
          moduleId={activeModuleId}
          profileId={currentProfile?.id ?? ''}
          playerName={childName}
          playerAge={childAge}
          language={language}
          onComplete={handleModuleComplete}
          onQuit={handleQuit}
        />
      </>
    );
  }

  // Module selection — registry-driven Home Hub (swappable layout strategy)
  return (
    <>
      <LanguageSwitcherFloat />
      <HomeHub
        childName={childName}
        childAge={childAge}
        ageGroup={ageGroup}
        onSelect={handleSelectModule}
      />
      <div className="text-center pb-6">
        <button
          onClick={handleGoHome}
          className="text-gray-500 underline text-sm min-w-[48px] min-h-[48px]"
        >
          Back to home
        </button>
      </div>
    </>
  );
}
