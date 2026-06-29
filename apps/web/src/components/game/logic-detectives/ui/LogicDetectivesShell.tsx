/**
 * Logic Detectives — Game Shell
 *
 * Routes between all screens based on session state FSM.
 * Follows clock-master reference pattern (MODULE_BIBLE §17).
 *
 * Screen flow:
 *   home → puzzle (3-7) | scenario (8-17) → reflection? → complete → home
 */
/* eslint-disable complexity */
import React, { useState, useCallback, useMemo, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { speakText } from '@/lib/tts';
import { getReflectionService } from '@/services/reflection/reflectionService';
import { captureReflectionNote, resolveLocalProfileId } from '@/services/reflection/captureReflectionNote';
import { getDeviceId } from '@/hooks/profile/utils';
import type { GameModuleProps } from '../../_platform/registry/ModuleManifest';
import { LogicDetectivesErrorBoundary } from './LogicDetectivesErrorBoundary';
import { HomeScreen } from './screens/HomeScreen';
import { PuzzleQuestionScreen } from './screens/PuzzleQuestionScreen';
import { ScenarioQuestionScreen } from './screens/ScenarioQuestionScreen';
import { ReflectionScreen } from './screens/ReflectionScreen';
import { SessionCompleteScreen } from './screens/SessionCompleteScreen';
import { GameTopBar } from '../../_platform/chrome/GameTopBar';
import { tUI } from '../i18n/i18n';
import {
  createInitialSessionState,
  startSession,
  submitAnswer,
  advanceToNextQuestion,
  advanceReflection,
  returnToHome,
  currentQuestion,
  isPuzzleQuestion,
  isScenarioQuestion,
  type LogicSessionState,
} from './state/sessionState';
import type { QualityRank, ReflectionGateState } from '../types/core';

/** Languages Logic Detectives i18n supports */
const LD_SUPPORTED_LANGS = new Set(['en', 'hi', 'es', 'ar', 'de']);

function LogicDetectivesShellInner({
  playerName,
  playerAge = 8,
  profileId,
  onQuit,
  onComplete,
}: GameModuleProps) {
  // Reactive language from app-level LanguageContext — updates when user switches language
  const { language } = useLanguage();
  const lang = LD_SUPPORTED_LANGS.has(language) ? language : 'en';

  const [session, setSession] = useState<LogicSessionState>(() =>
    createInitialSessionState(playerAge, lang),
  );

  // Reflection capture: UI talks only to the facade — no IndexedDB/consent here.
  // profileId = learner identity; when absent we file under an explicitly
  // local/demo-scoped id (never the raw deviceId, never an authenticated child).
  const reflectionService = useMemo(() => getReflectionService(), []);
  const sessionIdRef = useRef<string>(`ld_${Date.now()}_${Math.random().toString(36).slice(2)}`);
  const childProfileId = resolveLocalProfileId(profileId, getDeviceId());

  // Single source of truth: lib/tts handles voice quality + iOS quirks.
  const speak = useCallback((text: string) => {
    speakText(text, lang);
  }, [lang]);

  const q = currentQuestion(session);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleStart = () => setSession(s => startSession(s));

  const handleSubmit = (choiceId: string, qualityRank: QualityRank) => {
    setSession(s => submitAnswer(s, choiceId, qualityRank));
  };

  const handleNext = () => setSession(s => advanceToNextQuestion(s));

  const handleReflectionAdvance = (next: ReflectionGateState) => {
    setSession(s => advanceReflection(s, next));
  };

  // Fire-and-forget: never blocks the child; failures are intentionally ignored.
  const handleCaptureNote = useCallback((note: string) => {
    const qid = currentQuestion(session)?.id;
    if (!qid) return;
    void captureReflectionNote(reflectionService, {
      childProfileId,
      sessionId: sessionIdRef.current,
      questionId: qid,
      deviceId: getDeviceId(),
      ageBand: session.ageBand,
      moduleId: 'logic-detectives',
    }, note);
  }, [reflectionService, childProfileId, session]);

  const handlePlayAgain = () => setSession(s => {
    const fresh = returnToHome(s);
    return startSession(fresh);
  });

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="relative w-full">
      {/* Universal top-right Quit + Sound controls — always visible across all themes */}
      <GameTopBar onQuit={onQuit} quitLabel={tUI('goBackButton', lang)} />
      {/*
        initial={false}: skip the enter-animation on first mount so the
        HomeScreen is visible immediately (opacity 1) — prevents the
        "blank white screen" UX bug when opening Logic Detectives.
        Transitions BETWEEN screens (home→puzzle, home→scenario) still animate.
        See: shellRender.integration.test.tsx – "HomeScreen renders for all age bands"
      */}
      <AnimatePresence mode="wait" initial={false}>
        {session.screen === 'home' && (
          <HomeScreen
            key="home"
            playerName={playerName}
            playerAge={session.playerAge}
            ageBand={session.ageBand}
            lang={lang}
            onStart={handleStart}
            onQuit={onQuit}
          />
        )}

        {(session.screen === 'puzzle') && q && isPuzzleQuestion(q) && (
          <PuzzleQuestionScreen
            key={`puzzle-${q.id}`}
            question={q}
            questionIndex={session.currentIndex}
            totalQuestions={session.questions.length}
            lang={lang}
            onSubmit={handleSubmit}
            onNext={handleNext}
            onBack={() => setSession(s => ({ ...s, screen: 'home' }))}
            onSpeak={speak}
          />
        )}

        {session.screen === 'scenario' && q && isScenarioQuestion(q) && (
          <ScenarioQuestionScreen
            key={`scenario-${q.id}`}
            question={q}
            questionIndex={session.currentIndex}
            totalQuestions={session.questions.length}
            ageBand={session.ageBand}
            lang={lang}
            attemptCount={session.attemptCount}
            onSubmit={handleSubmit}
            onNext={handleNext}
            onBack={() => setSession(s => ({ ...s, screen: 'home' }))}
            onSpeak={session.config.ttsMode === 'on-demand' ? speak : undefined}
          />
        )}

        {session.screen === 'reflection' && q && (
          <ReflectionScreen
            key={`reflect-${session.reflectionState}`}
            state={session.reflectionState}
            playerAge={session.playerAge}
            subSkill={
              isPuzzleQuestion(q)
                ? q.subSkill
                : (q as { subSkill?: string }).subSkill ?? 'LOGIC_PROBLEM_SOLVING'
            }
            lang={lang}
            onAdvance={handleReflectionAdvance}
            onCaptureNote={handleCaptureNote}
          />
        )}

        {session.screen === 'complete' && (
          <SessionCompleteScreen
            key="complete"
            playerName={playerName}
            ageBand={session.ageBand}
            lang={lang}
            answered={session.answered}
            onPlayAgain={handlePlayAgain}
            onQuit={() => { onComplete(0); onQuit(); }}
          />
        )}

        {/* Fallback: if we're on a question screen but q is null (no questions loaded) */}
        {(session.screen === 'puzzle' || session.screen === 'scenario') && !q && (
          <div key="no-questions" className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-xl font-bold text-slate-700 mb-2">
              {tUI('noQuestionsAvailable', lang)}
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              {tUI('noQuestionsSubtitle', lang)}
            </p>
            <button
              onClick={onQuit}
              className="rounded-2xl bg-indigo-600 px-8 py-3 text-white font-bold shadow-lg"
            >
              {tUI('goBackButton', lang)}
            </button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Exported shell wrapped in error boundary — prevents blank screen on any crash. */
export default function LogicDetectivesShell(props: GameModuleProps) {
  return (
    <LogicDetectivesErrorBoundary onQuit={props.onQuit}>
      <LogicDetectivesShellInner {...props} />
    </LogicDetectivesErrorBoundary>
  );
}

