import { useEffect, useMemo, useState } from 'react';
import { INITIAL_REFLECTION_CONTEXT } from '../engine/reflectionGate';
import { updateMastery } from './mastery';
import { loadHoraState, resetHoraState, saveHoraStateDebounced } from './storage';
import type { Attempt, EvaluationResult, HoraLevel, HoraPersistedState, HoraPlayMode, HoraSessionState, HoraUiLanguage } from '../types/core';

function createSessionState(level: HoraLevel, playMode: HoraPlayMode): HoraSessionState {
  return {
    screen: 'home',
    playMode,
    level,
    questionIndex: 0,
    currentQuestion: null,
    pendingTransferQuestion: null,
    reflection: INITIAL_REFLECTION_CONTEXT,
    lastEvaluation: null,
    score: 0,
    sessionStartedAt: Date.now(),
    testAttempts: undefined,
  };
}

export function useHoraStore(profileId: string, initialUiLanguage: HoraUiLanguage = 'en') {
  const [persisted, setPersisted] = useState<HoraPersistedState>(() => loadHoraState(profileId, initialUiLanguage));
  const [session, setSession] = useState<HoraSessionState>(() => createSessionState(persisted.profile.currentLevel, 'learn'));

  useEffect(() => {
    saveHoraStateDebounced(profileId, persisted);
  }, [persisted, profileId]);

  const actions = useMemo(() => ({
    setUiLanguage(language: HoraUiLanguage) {
      setPersisted((current) => ({
        ...current,
        profile: { ...current.profile, uiLang: language },
      }));
    },
    setCurrentLevel(level: HoraLevel) {
      setPersisted((current) => ({
        ...current,
        profile: { ...current.profile, currentLevel: level },
      }));
      setSession((current) => ({ ...current, level }));
    },
    setScreen(screen: HoraSessionState['screen']) {
      setSession((current) => ({ ...current, screen }));
    },
    startSession(playMode: HoraPlayMode, level: HoraLevel) {
      setSession({ ...createSessionState(level, playMode), screen: 'question' });
      setPersisted((current) => ({
        ...current,
        profile: { ...current.profile, currentLevel: level },
      }));
    },
    setQuestion(question: HoraSessionState['currentQuestion']) {
      setSession((current) => ({ ...current, currentQuestion: question }));
    },
    setTransferQuestion(question: HoraSessionState['pendingTransferQuestion']) {
      setSession((current) => ({ ...current, pendingTransferQuestion: question }));
    },
    setReflection(reflection: HoraSessionState['reflection']) {
      setSession((current) => ({ ...current, reflection }));
    },
    setEvaluation(evaluation: EvaluationResult | null) {
      setSession((current) => ({ ...current, lastEvaluation: evaluation }));
    },
    advanceQuestion() {
      setSession((current) => ({ ...current, questionIndex: current.questionIndex + 1 }));
    },
    addScore(points: number) {
      setSession((current) => ({ ...current, score: current.score + points }));
    },
    recordAttempt(attempt: Attempt) {
      setPersisted((current) => ({
        ...current,
        attempts: [...current.attempts, attempt].slice(-120),
        mastery: updateMastery(current.mastery, attempt),
      }));
    },
    addTestAttempt(attempt: Attempt) {
      setSession((current) => ({
        ...current,
        testAttempts: [...(current.testAttempts ?? []), attempt],
      }));
    },
    resetProgress() {
      const fresh = resetHoraState(profileId, initialUiLanguage);
      setPersisted(fresh);
      setSession(createSessionState(fresh.profile.currentLevel, 'learn'));
    },
    completeSession() {
      setSession((current) => ({ ...current, screen: 'progress' }));
    },
    completeTestSession() {
      setSession((current) => ({ ...current, screen: 'test-summary' }));
    },
  }), [initialUiLanguage, profileId]);

  return {
    persisted,
    session,
    actions,
  };
}
