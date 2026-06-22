/**
 * Example: Logic Detectives module using the Module SDK.
 *
 * This demonstrates how a module integrates with the platform
 * using ONLY SDK hooks — zero manual wiring of:
 *   - Session engine
 *   - Telemetry
 *   - Reflection triggers
 *   - Offline persistence
 *   - Age adaptation
 *   - TTS
 *   - Mobile governance
 *
 * Compare this to the old pattern (ThinkFeelGameView.tsx: 260+ lines of wiring)
 * vs this: ~100 lines of pure gameplay logic.
 *
 * THIS IS A REFERENCE IMPLEMENTATION — not deployed yet.
 */

import { useEffect, useState } from 'react';
import {
  useModuleSession,
  useModuleTelemetry,
  useModuleReflection,
  useModuleOffline,
  useModuleAge,
  useModuleMobile,
  useModuleTTS,
  useModuleAccessibility,
} from '@/runtime/sdk';
import type { GameModuleProps } from '@/components/game/_platform/registry/ModuleManifest';

const MODULE_ID = 'logic-detectives';

/**
 * LogicDetectivesGame — Module root component.
 *
 * Receives standardized GameModuleProps from the ModuleRenderer.
 * All platform concerns are handled via SDK hooks.
 */
export default function LogicDetectivesGameV2({
  playerName,
  playerAge = 8,
  profileId = '',
  onQuit,
  onComplete,
}: GameModuleProps) {
  // ─── SDK Hooks (platform wiring — zero manual setup) ──────────────
  const session = useModuleSession(MODULE_ID);
  const telemetry = useModuleTelemetry(MODULE_ID, ['logic:hint_used', 'logic:pattern_found']);
  const reflection = useModuleReflection({ afterConsecutiveLow: 3, atSessionEnd: true });
  const offline = useModuleOffline(MODULE_ID);
  const age = useModuleAge(playerAge);
  const mobile = useModuleMobile();
  const tts = useModuleTTS(playerAge);
  const a11y = useModuleAccessibility();

  // ─── Local game state (module-specific) ───────────────────────────
  const [currentScenario, setCurrentScenario] = useState(0);
  const [score, setScore] = useState(0);

  // ─── Start session on mount ───────────────────────────────────────
  useEffect(() => {
    session.start({
      moduleId: MODULE_ID,
      profileId,
      playerAge,
      ageGroup: age.ageGroup,
      language: 'en',
      maxQuestions: 10,
      difficulty: 'medium',
    });
    telemetry.markStart();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Speak question prompt (TTS auto-handled by age) ──────────────
  useEffect(() => {
    if (age.ttsRequired) {
      tts.speak(`Question ${currentScenario + 1}`);
    }
  }, [currentScenario, age.ttsRequired, tts]);

  // ─── Save progress offline ────────────────────────────────────────
  useEffect(() => {
    offline.saveProgress('current', { scenario: currentScenario, score });
  }, [currentScenario, score, offline]);

  // ─── Handle answer ────────────────────────────────────────────────
  const handleAnswer = async (choiceId: string, responseTimeMs: number) => {
    const evaluation = await session.submitAnswer({
      questionId: `scenario-${currentScenario}`,
      choiceId,
      responseTimeMs,
    });

    if (evaluation) {
      // Update reflection tracker
      reflection.recordAnswer(evaluation.qualityRank ?? 0);

      // Update local score
      if ((evaluation.qualityRank ?? 0) >= 2) {
        setScore((s) => s + 1);
      }

      // Announce result for screen readers
      a11y.announce('Answer recorded. Moving to next question.');
    }

    // Check if reflection should trigger
    if (reflection.shouldReflect) {
      // The SessionShell will handle showing the reflection UI
      return;
    }

    // Move to next question
    if (currentScenario < 9) {
      setCurrentScenario((s) => s + 1);
    } else {
      // End session
      await session.end();
      onComplete(score);
    }
  };

  // ─── Render (pure gameplay — no platform concerns) ────────────────
  return (
    <div
      className="min-h-screen p-4 flex flex-col items-center justify-center"
      style={{ maxWidth: mobile.layout.maxContentWidth }}
    >
      {/* TTS blocking overlay */}
      {tts.isBlocking && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6">
            <p className="text-lg">🔊 Listening...</p>
          </div>
        </div>
      )}

      {/* Question content */}
      <div className="w-full">
        <p className="text-center text-gray-500 text-sm mb-2">
          Question {currentScenario + 1} / 10
        </p>

        <h2
          className="text-center font-semibold mb-6"
          style={{ fontSize: age.fontSize, lineHeight: age.lineHeight }}
        >
          {playerName}, look at this pattern...
        </h2>

        {/* Choices (max items governed by age) */}
        <div className="grid gap-3">
          {Array.from({ length: Math.min(4, age.maxChoices) }).map((_, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(`choice-${i}`, 3000)}
              className="w-full p-4 bg-white border-2 border-gray-200 rounded-xl
                         text-left hover:border-blue-400 transition-colors
                         active:scale-98 transform"
              style={{ minHeight: age.minTouchTarget }}
            >
              Choice {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Quit button */}
      <button
        onClick={onQuit}
        className="mt-8 text-gray-400 text-sm underline min-w-[48px] min-h-[48px]"
      >
        Quit
      </button>

      {/* Offline indicator */}
      {!offline.isOnline && (
        <div className="fixed bottom-4 left-4 bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs">
          Playing offline
        </div>
      )}
    </div>
  );
}
