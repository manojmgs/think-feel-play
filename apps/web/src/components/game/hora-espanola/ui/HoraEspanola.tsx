import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Home, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { CelebrationBurst } from './components/CelebrationBurst';
import { ConfidenceCheck } from './components/ConfidenceCheck';
import { FatigueBreakPrompt } from './components/FatigueBreakPrompt';
import { FeedbackToast } from './components/FeedbackToast';
import { HoraReflectionPanel } from './components/HoraReflectionPanel';
import { StreakFlame } from './components/StreakFlame';
import { ConceptIntroScreen } from './screens/ConceptIntroScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { ProgressUnlockedScreen } from './screens/ProgressUnlockedScreen';
import { QuestionScreen } from './screens/QuestionScreen';
import { ReinforceScreen } from './screens/ReinforceScreen';
import { TestSummaryScreen } from './screens/TestSummaryScreen';
import {
  buildEvaluateSet,
  buildQuestionSet,
  buildReinforceSet,
  buildTestQuestionSet,
  buildTransferQuestion,
} from '../engine/questionEngine';
import { answerToStorageValue, evaluateAnswer, expectedAnswerToStorageValue } from '../engine/evaluator';
import { createIncorrectAnswerEvent, INITIAL_REFLECTION_CONTEXT, reduceReflectionGate } from '../engine/reflectionGate';
import { resolveHoraMode } from '../engine/difficulty';
import { getConceptCardsForLevel } from '../engine/conceptIntro';
import {
  createLearningCycleContext,
  reduceLearningCycle,
} from '../engine/learningCycle';
import { getHoraUiText } from '../i18n/uiStrings';
import { formatTime12 } from '../clock/timeMath';
import { useHoraStore } from '../state/store';
import { shouldShowConfidenceCheck } from '../state/selectors';
import { detectFatigue } from '../engine/scheduler';
import { UnifiedSessionService, getCurrentProfileId } from '@/services/game/UnifiedSessionService';
import type {
  Attempt,
  ConceptCard,
  ErrorSubType,
  HoraAnswer,
  HoraLevel,
  HoraQuestion,
  LearningCycleContext,
  TimeModel,
} from '../types/core';

const LEVEL_9 = 9 as HoraLevel;

/** Levels that use the full concept→evaluate→reflect→reinforce→progress cycle. */
function levelHasConceptCycle(level: HoraLevel): boolean {
  return getConceptCardsForLevel(level).length > 0;
}

interface HoraEspanolaProps {
  playerName: string;
  playerAge?: number;
  profileId?: string;
  onQuit: () => void;
  onComplete: (score: number) => void;
}

function createAttempt(
  question: HoraQuestion,
  answer: HoraAnswer,
  responseTimeMs: number,
  reflectionTriggered: boolean,
  playMode: 'learn' | 'practice' | 'test',
  result = evaluateAnswer(question, answer),
): Attempt {
  return {
    id: `${question.id}-${Date.now()}`,
    questionId: question.id,
    timestamp: Date.now(),
    promptShown: question.localizedPrompt.en,
    expectedAnswer: expectedAnswerToStorageValue(question),
    childAnswer: answerToStorageValue(answer),
    hourCorrect: result.hourCorrect,
    minuteCorrect: result.minuteCorrect,
    secondCorrect: result.secondCorrect,
    formatCorrect: result.formatCorrect,
    skillTag: result.skillTag,
    errorSubType: result.errorSubType,
    responseTimeMs,
    reflectionTriggered,
    level: question.level,
    mode: playMode,
    difficultyBand: question.difficultyBand,
    correct: result.correct,
  };
}

export default function HoraEspanola({ playerName, playerAge = 9, profileId, onQuit, onComplete }: HoraEspanolaProps) {
  const resolvedProfileId = getCurrentProfileId(profileId);
  const { language: globalLanguage } = useLanguage();
  const { persisted, session, actions } = useHoraStore(resolvedProfileId, globalLanguage);

  // ── base session state ──────────────────────────────────────────────────────
  const [questions, setQuestions] = useState<HoraQuestion[]>([]);
  const [choiceAnswer, setChoiceAnswer] = useState<HoraAnswer | null>(null);
  const [answerStartedAt, setAnswerStartedAt] = useState<number>(Date.now());
  const [toast, setToast] = useState<{ message: string | null; positive: boolean }>({ message: null, positive: false });
  const [screenBeforeSettings, setScreenBeforeSettings] = useState<'home' | 'progress'>('home');
  const [showConfidence, setShowConfidence] = useState(false);
  const [pendingDragTime, setPendingDragTime] = useState<TimeModel | null>(null);
  const [fatigueBreak, setFatigueBreak] = useState<{ message: { en: string; hi: string } } | null>(null);

  // ── Phase 5: Level 9 learning cycle state ──────────────────────────────────
  const [cycleCtx, setCycleCtx] = useState<LearningCycleContext | null>(null);
  const [conceptCards, setConceptCards] = useState<ConceptCard[]>([]);
  const [activeConceptIdx, setActiveConceptIdx] = useState(0); // 0-based
  const [evaluateQuestions, setEvaluateQuestions] = useState<HoraQuestion[]>([]);
  const [reinforceQuestions, setReinforceQuestions] = useState<HoraQuestion[]>([]);
  const [reinforceIdx, setReinforceIdx] = useState(0);
  const [reinforceLastCorrect, setReinforceLastCorrect] = useState<boolean | null>(null);
  const [lastErrorSubType, setLastErrorSubType] = useState<ErrorSubType | undefined>(undefined);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationText, setCelebrationText] = useState('');
  const [showProgressUnlocked, setShowProgressUnlocked] = useState(false);

  const celebrationQueueRef = useRef<Array<() => void>>([]);

  const uiLanguage = globalLanguage; // Always follow global language switcher
  const activeMode = resolveHoraMode(playerAge, persisted.profile.mode);

  // Sync global language into Hora store so persisted state stays in sync
  useEffect(() => {
    if (persisted.profile.uiLang !== globalLanguage) {
      actions.setUiLanguage(globalLanguage);
    }
  }, [globalLanguage, persisted.profile.uiLang, actions]);
  const isTestMode = session.playMode === 'test';
  const isLevel9 = persisted.profile.currentLevel === LEVEL_9;
  const hasCycle = levelHasConceptCycle(persisted.profile.currentLevel);
  const totalQuestions = questions.length;
  const currentBaseQuestion = questions[session.questionIndex] ?? null;
  const displayedQuestion = session.reflection.state === 'transfer' && session.pendingTransferQuestion
    ? session.pendingTransferQuestion
    : currentBaseQuestion;
  const canSubmit = displayedQuestion
    ? displayedQuestion.interactionType === 'DRAG_CLOCK' || choiceAnswer?.type === 'choice'
    : false;

  // ── toast auto-dismiss ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!toast.message) return undefined;
    const timer = window.setTimeout(() => setToast({ message: null, positive: false }), 1600);
    return () => window.clearTimeout(timer);
  }, [toast.message]);

  // ── sync displayed question into store ──────────────────────────────────────
  useEffect(() => {
    if (!displayedQuestion) return;
    actions.setQuestion(displayedQuestion);
    setChoiceAnswer(null);
    setAnswerStartedAt(Date.now());
    setShowConfidence(false);
    setPendingDragTime(null);
  }, [actions, displayedQuestion]);

  // ── celebration helpers ──────────────────────────────────────────────────────
  const fireCelebration = (text: string, afterMs = 0) => {
    window.setTimeout(() => {
      setCelebrationText(text);
      setShowCelebration(true);
    }, afterMs);
  };

  const completeAndPersistSession = () => {
    const completedAt = new Date().toISOString();
    const startedAt = new Date(session.sessionStartedAt).toISOString();
    const sessionAttempts = persisted.attempts.filter((a) => a.timestamp >= session.sessionStartedAt);
    const sessionCorrect = sessionAttempts.filter((a) => a.correct).length;
    const normalizedScore = Math.min(100, Math.round((session.score / Math.max(1, totalQuestions * 10)) * 100));

    try {
      UnifiedSessionService.saveSession({
        profileId: resolvedProfileId,
        gameId: 'hora-espanola',
        gameName: 'Hora Española — Clock Master',
        gameCategory: 'life-skills',
        startedAt,
        completedAt,
        durationSeconds: Math.max(1, Math.round((Date.now() - session.sessionStartedAt) / 1000)),
        score: normalizedScore,
        scoreType: 'percentage',
        correctAnswers: sessionCorrect,
        totalQuestions,
        skillsPracticed: ['problem-solving', 'sequencing'],
        subSkillIdsPracticed: ['LIFE_TIME_MANAGEMENT', 'LOGIC_PATTERNS'],
        difficulty: activeMode === 'challenge' ? 'hard' : 'easy',
        level: session.level,
        metadata: { phase: hasCycle ? 5 : 3, horaMode: activeMode, uiLanguage, playMode: session.playMode },
      });
    } catch (error) {
      console.warn('[HoraEspanola] Failed to save unified session', error);
    }

    if (isTestMode) {
      actions.completeTestSession();
    } else {
      actions.completeSession();
    }
    setToast({ message: getHoraUiText(uiLanguage, 'sessionSaved'), positive: true });
    if (!isTestMode) onComplete(normalizedScore);
  };

  const moveToNextBaseQuestion = () => {
    if (session.questionIndex >= questions.length - 1) {
      completeAndPersistSession();
      return;
    }
    actions.advanceQuestion();
    actions.setTransferQuestion(null);
    actions.setReflection(INITIAL_REFLECTION_CONTEXT);
    actions.setEvaluation(null);
  };

  // ─── LEVEL 9: start a concept ─────────────────────────────────────────────
  const startConceptAtIndex = (idx: number, cards: ConceptCard[], playMode: 'learn' | 'practice') => {
    const card = cards[idx];
    if (!card) { completeAndPersistSession(); return; }

    const newCtx = createLearningCycleContext(card.id, card.skillTag);
    setCycleCtx(newCtx);
    setActiveConceptIdx(idx);

    // Pre-build evaluate questions from this concept pool
    const eqs = buildEvaluateSet(card.id);
    setEvaluateQuestions(eqs);
    setQuestions(eqs);

    actions.startSession(playMode, card.level as HoraLevel);
    actions.setReflection(INITIAL_REFLECTION_CONTEXT);
    actions.setEvaluation(null);
    actions.setScreen('concept-intro');
  };

  // ─── LEVEL 9: after "I'm Ready" on concept intro ─────────────────────────
  const onConceptReady = () => {
    if (!cycleCtx) return;
    const { context } = reduceLearningCycle(cycleCtx, { type: 'CONCEPT_SEEN' });
    setCycleCtx(context);
    actions.setScreen('question');
  };

  // ─── LEVEL 9: handle evaluate answer ─────────────────────────────────────
  const handleLevel9EvaluateResult = (correct: boolean, errorSubType?: ErrorSubType) => {
    if (!cycleCtx) return;

    if (correct) {
      const { context, sideEffects } = reduceLearningCycle(cycleCtx, { type: 'EVALUATE_CORRECT' });
      setCycleCtx(context);
      actions.addScore(10);

      if (context.phase === 'progress') {
        // Mastery streak! Fire celebration → show progress unlocked
        const masteryText = getHoraUiText(uiLanguage, 'clockMasterCelebration');
        fireCelebration(masteryText, 200);
        // After celebration dismisses, show progress unlocked screen
        celebrationQueueRef.current = [() => setShowProgressUnlocked(true)];
      } else {
        // Advance to next evaluate question
        window.setTimeout(() => moveToNextBaseQuestion(), 400);
      }

      const hasEffect = sideEffects.some((e) => e.type === 'PLAY_SOUND');
      if (hasEffect) {/* future: play sound */}
    } else {
      setLastErrorSubType(errorSubType);
      const { context } = reduceLearningCycle(cycleCtx, { type: 'EVALUATE_INCORRECT', errorSubType });
      setCycleCtx(context);
      // Let existing reflection gate fire — it will eventually call onReflectionComplete
    }
  };

  // ─── LEVEL 9: reflection complete → go to reinforce ──────────────────────
  const onReflectionComplete = () => {
    if (!cycleCtx || !conceptCards[activeConceptIdx]) return;
    const { context } = reduceLearningCycle(cycleCtx, { type: 'REFLECTION_COMPLETE' });
    setCycleCtx(context);

    // Build reinforce questions from the concept pool (exclude last evaluated Q)
    const rqs = buildReinforceSet(conceptCards[activeConceptIdx].id, displayedQuestion?.id);
    setReinforceQuestions(rqs);
    setReinforceIdx(0);
    setReinforceLastCorrect(null);
    actions.setReflection(INITIAL_REFLECTION_CONTEXT);
    actions.setScreen('reinforce');
  };

  // ─── LEVEL 9: reinforce answer ────────────────────────────────────────────
  const onReinforceAnswer = (optionId: string) => {
    if (!cycleCtx) return;
    const q = reinforceQuestions[reinforceIdx];
    if (!q) return;

    const answer: HoraAnswer = { type: 'choice', optionId };
    const eval_ = evaluateAnswer(q, answer);
    const attempt = createAttempt(q, answer, Date.now() - answerStartedAt, false, session.playMode, eval_);
    actions.recordAttempt(attempt);
    setReinforceLastCorrect(eval_.correct);

    if (eval_.correct) {
      const { context, sideEffects } = reduceLearningCycle(cycleCtx, { type: 'REINFORCE_CORRECT' });
      setCycleCtx(context);

      if (context.phase === 'progress') {
        const progressText = getHoraUiText(uiLanguage, 'wellDoneCelebration');
        fireCelebration(progressText, 600);
        celebrationQueueRef.current = [() => setShowProgressUnlocked(true)];
      }

      const _ = sideEffects; // future: play sound
    } else {
      const { context } = reduceLearningCycle(cycleCtx, { type: 'REINFORCE_INCORRECT' });
      setCycleCtx(context);
      // After "Next" → loop back to reflect then reinforce
    }
  };

  const onReinforceNext = () => {
    if (!cycleCtx || !conceptCards[activeConceptIdx]) return;

    if (reinforceLastCorrect === false && cycleCtx.phase === 'reflect') {
      // Loop: back to reinforce with new questions
      const rqs = buildReinforceSet(conceptCards[activeConceptIdx].id);
      setReinforceQuestions(rqs);
      setReinforceIdx(0);
      setReinforceLastCorrect(null);
      actions.setScreen('reinforce');
      return;
    }

    if (reinforceLastCorrect === true && reinforceIdx < reinforceQuestions.length - 1) {
      setReinforceIdx((i) => i + 1);
      setReinforceLastCorrect(null);
      return;
    }

    // Phase became progress — handled by onReinforceAnswer via fireCelebration
    setReinforceLastCorrect(null);
  };

  // ─── LEVEL 9: progress unlocked → next concept ───────────────────────────
  const onProgressNext = (playMode: 'learn' | 'practice') => {
    setShowProgressUnlocked(false);
    const nextIdx = activeConceptIdx + 1;
    if (nextIdx < conceptCards.length) {
      startConceptAtIndex(nextIdx, conceptCards, playMode);
    } else {
      // All concepts done — complete session
      completeAndPersistSession();
      actions.setScreen('home');
    }
  };

  // ─── session starter ──────────────────────────────────────────────────────
  const startSession = (playMode: 'learn' | 'practice' | 'test') => {
    const level: HoraLevel = persisted.profile.currentLevel;

    if (level === LEVEL_9 && playMode !== 'test') {
      const cards = getConceptCardsForLevel(9);
      setConceptCards(cards);
      startConceptAtIndex(0, cards, playMode as 'learn' | 'practice');
      return;
    }

    const nextQuestions = playMode === 'test'
      ? buildTestQuestionSet(level, playerAge, persisted.profile.mode)
      : buildQuestionSet(level, playerAge, persisted.profile.mode);
    setQuestions(nextQuestions);
    setCycleCtx(null);
    actions.startSession(playMode, level);
    actions.setReflection(INITIAL_REFLECTION_CONTEXT);
    actions.setEvaluation(null);
    setToast({ message: null, positive: false });
    setShowConfidence(false);
    setPendingDragTime(null);
  };

  const doSubmitAnswer = (dragTimeArg?: TimeModel) => {
    if (!displayedQuestion) return;

    const answer: HoraAnswer = displayedQuestion.interactionType === 'DRAG_CLOCK'
      ? { type: 'time', value: dragTimeArg ?? { hours: 0, minutes: 0, seconds: 0 } }
      : choiceAnswer ?? { type: 'choice', optionId: '' };

    const responseTimeMs = Date.now() - answerStartedAt;
    const evaluation = evaluateAnswer(displayedQuestion, answer);
    const attempt = createAttempt(displayedQuestion, answer, responseTimeMs, !evaluation.correct && !isTestMode, session.playMode, evaluation);

    if (isTestMode) {
      actions.addTestAttempt(attempt);
      actions.recordAttempt(attempt);
      setToast({ message: evaluation.supportMessage[uiLanguage] ?? evaluation.supportMessage.en, positive: evaluation.correct });
      if (evaluation.correct) actions.addScore(10);
      window.setTimeout(() => moveToNextBaseQuestion(), 450);
      return;
    }

    actions.recordAttempt(attempt);
    actions.setEvaluation(evaluation);
    setToast({ message: evaluation.supportMessage[uiLanguage] ?? evaluation.supportMessage.en, positive: evaluation.correct });

    // Fatigue check
    const updatedAttempts = [...persisted.attempts, attempt];
    const fatigue = detectFatigue(updatedAttempts, session.sessionStartedAt, playerAge);
    if (fatigue.detected && fatigue.level !== 'none' && fatigue.recommendedAction.type === 'SUGGEST_BREAK' && !fatigueBreak) {
      setFatigueBreak({ message: (fatigue.recommendedAction as { type: 'SUGGEST_BREAK'; message: { en: string; hi: string } }).message });
      return;
    }

    // ── Level 9 evaluate result handling ───────────────────────────────────
    if (hasCycle && cycleCtx) {
      if (session.reflection.state === 'idle' || session.reflection.state === 'complete') {
        handleLevel9EvaluateResult(evaluation.correct, evaluation.errorSubType);
        if (!evaluation.correct) {
          // Fire reflection gate as usual — it will pause the cycle
          actions.setReflection(reduceReflectionGate(session.reflection, createIncorrectAnswerEvent(evaluation.errorSubType, evaluation.skillTag)));
        }
        return;
      }
    }

    // ── Standard reflection gate flow (levels 0–8 + L9 fix_attempt/transfer) ─
    if (session.reflection.state === 'fix_attempt') {
      if (evaluation.correct) {
        const transferQuestion = buildTransferQuestion(displayedQuestion, playerAge, persisted.profile.mode);
        actions.setTransferQuestion(transferQuestion);
        const nextReflection = reduceReflectionGate(session.reflection, { type: 'RETRY_CORRECT' });
        actions.setReflection(reduceReflectionGate(nextReflection, { type: 'TRANSFER_READY', questionId: transferQuestion.id }));
        return;
      }
      const nextReflection = reduceReflectionGate(session.reflection, { type: 'RETRY_INCORRECT' });
      if (nextReflection.state === 'transfer') {
        const transferQuestion = buildTransferQuestion(displayedQuestion, playerAge, persisted.profile.mode);
        actions.setTransferQuestion(transferQuestion);
        actions.setReflection(reduceReflectionGate(nextReflection, { type: 'TRANSFER_READY', questionId: transferQuestion.id }));
        const guidedMessage = displayedQuestion.canonicalTime
          ? `${evaluation.supportMessage[uiLanguage] ?? evaluation.supportMessage.en} ${getHoraUiText(uiLanguage, 'correctTimeWas')} ${formatTime12(displayedQuestion.canonicalTime)}.`
          : (evaluation.supportMessage[uiLanguage] ?? evaluation.supportMessage.en);
        setToast({ message: guidedMessage, positive: false });

        // Level 9: after guided solution, transition to reinforce
        if (hasCycle && cycleCtx) onReflectionComplete();
        return;
      }
      actions.setReflection(nextReflection);
      return;
    }

    if (session.reflection.state === 'transfer') {
      actions.setReflection(reduceReflectionGate(session.reflection, { type: 'TRANSFER_COMPLETE' }));
      if (hasCycle && cycleCtx) {
        onReflectionComplete();
      } else {
        moveToNextBaseQuestion();
      }
      return;
    }

    if (!evaluation.correct) {
      actions.setReflection(reduceReflectionGate(session.reflection, createIncorrectAnswerEvent(evaluation.errorSubType, evaluation.skillTag)));
      return;
    }

    if (evaluation.correct) actions.addScore(10);
    window.setTimeout(() => moveToNextBaseQuestion(), 450);
  };

  const submitAnswer = (dragTimeArg?: TimeModel) => {
    if (!displayedQuestion) return;
    if (session.playMode === 'practice' && !showConfidence) {
      const recentAttempts = persisted.attempts.slice(-5);
      if (shouldShowConfidenceCheck(recentAttempts)) {
        setPendingDragTime(dragTimeArg ?? null);
        setShowConfidence(true);
        return;
      }
    }
    doSubmitAnswer(dragTimeArg ?? pendingDragTime ?? undefined);
    setShowConfidence(false);
    setPendingDragTime(null);
  };

  const currentQuestionTitle = displayedQuestion?.canonicalTime ? formatTime12(displayedQuestion.canonicalTime) : null;

  // ── Active concept card ───────────────────────────────────────────────────
  const activeCard = conceptCards[activeConceptIdx] ?? null;
  const evalStreak = cycleCtx?.evaluateStreak ?? 0;

  // ── celebration dismiss ───────────────────────────────────────────────────
  const handleCelebrationDismiss = () => {
    setShowCelebration(false);
    const next = celebrationQueueRef.current.shift();
    if (next) next();
  };

  return (
    <div className="fixed inset-0 overflow-y-auto bg-slate-50">
      {/* ── Global overlay: celebration burst ──────────────────────────────── */}
      <CelebrationBurst
        show={showCelebration}
        headline={celebrationText}
        subLabel={getHoraUiText(uiLanguage, 'discoveredLabel')}
        onDismiss={handleCelebrationDismiss}
      />

      <FeedbackToast message={toast.message} positive={toast.positive} />

      {!isTestMode && session.screen === 'question' && (
        <HoraReflectionPanel
          context={session.reflection}
          language={uiLanguage}
          onObserve={() => actions.setReflection(reduceReflectionGate(session.reflection, { type: 'OBSERVATION_SELECTED' }))}
          onAcknowledge={() => {
            const next = reduceReflectionGate(session.reflection, { type: 'EXPLANATION_ACKNOWLEDGED' });
            actions.setReflection(next);
            // When reflection reaches complete/transfer in Level 9 → trigger reinforce
            if (isLevel9 && cycleCtx && next.state === 'transfer') onReflectionComplete();
          }}
          onClose={() => actions.setReflection(reduceReflectionGate(session.reflection, { type: 'OBSERVATION_SELECTED' }))}
        />
      )}

      <AnimatePresence mode="wait">
        {/* ── HOME ─────────────────────────────────────────────────────────── */}
        {session.screen === 'home' && (
          <motion.div key="hora-home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mx-auto w-full max-w-md">
              <div className="flex items-center justify-between px-4 pt-4">
                <Button variant="ghost" className="rounded-full" onClick={onQuit}>
                  <Home className="h-4 w-4" /> {getHoraUiText(uiLanguage, 'exit')}
                </Button>
                <div className="rounded-full bg-white px-3 py-2 text-xs font-black text-slate-700 shadow-sm">
                  {currentQuestionTitle ?? `L${persisted.profile.currentLevel}`}
                </div>
              </div>
              <HomeScreen
                playerName={playerName}
                uiLanguage={uiLanguage}
                selectedLevel={persisted.profile.currentLevel}
                onSelectLevel={actions.setCurrentLevel}
                onStartLearn={() => startSession('learn')}
                onStartPractice={() => startSession('practice')}
                onStartTest={() => startSession('test')}
                onOpenProgress={() => actions.setScreen('progress')}
                onOpenSettings={() => { setScreenBeforeSettings('home'); actions.setScreen('settings'); }}
                modeLabel={activeMode === 'kids' ? getHoraUiText(uiLanguage, 'kids') : getHoraUiText(uiLanguage, 'challenge')}
              />
            </div>
          </motion.div>
        )}

        {/* ── CONCEPT INTRO (Level 9) ───────────────────────────────────────── */}
        {session.screen === 'concept-intro' && activeCard && (
          <motion.div key={`hora-concept-${activeCard.id}`}
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="mx-auto w-full max-w-md"
          >
            <div className="flex items-center justify-between px-4 pt-4">
              <Button variant="ghost" className="rounded-full text-xs" onClick={() => actions.setScreen('home')}>
                <Home className="h-3.5 w-3.5" /> {getHoraUiText(uiLanguage, 'back')}
              </Button>
            </div>
            <ConceptIntroScreen
              card={activeCard}
              uiLanguage={uiLanguage}
              currentPhase="concept"
              totalConcepts={conceptCards.length}
              conceptIndex={activeConceptIdx + 1}
              onReady={onConceptReady}
            />
          </motion.div>
        )}

        {/* ── QUESTION (evaluate) ───────────────────────────────────────────── */}
        {session.screen === 'question' && displayedQuestion && (
          <motion.div key={`hora-question-${displayedQuestion.id}`}
            initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
          >
            {/* Streak flame for Level 9 */}
            {hasCycle && evalStreak > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-4 right-4 z-30"
              >
                <StreakFlame streak={evalStreak} />
              </motion.div>
            )}

            <QuestionScreen
              language={uiLanguage}
              question={displayedQuestion}
              questionIndex={session.questionIndex}
              totalQuestions={Math.max(1, hasCycle ? evaluateQuestions.length : totalQuestions)}
              playMode={session.playMode}
              answer={choiceAnswer}
              reflection={session.reflection}
              onBack={() => actions.setScreen(hasCycle && !!cycleCtx ? 'concept-intro' : 'home')}
              onSelectChoice={(optionId) => setChoiceAnswer({ type: 'choice', optionId })}
              onSubmit={submitAnswer}
              canSubmit={canSubmit}
            />

            {showConfidence && (
              <div className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-md">
                <ConfidenceCheck
                  language={uiLanguage}
                  onConfirm={() => { setShowConfidence(false); doSubmitAnswer(pendingDragTime ?? undefined); setPendingDragTime(null); }}
                  onRecheck={() => setShowConfidence(false)}
                />
              </div>
            )}
            {fatigueBreak && (
              <div className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-md">
                <FatigueBreakPrompt
                  language={uiLanguage}
                  message={fatigueBreak.message}
                  onTakeBreak={() => { setFatigueBreak(null); actions.setScreen('home'); }}
                  onKeepGoing={() => setFatigueBreak(null)}
                />
              </div>
            )}
          </motion.div>
        )}

        {/* ── REINFORCE (Level 9) ───────────────────────────────────────────── */}
        {session.screen === 'reinforce' && reinforceQuestions[reinforceIdx] && cycleCtx && (
          <motion.div key={`hora-reinforce-${reinforceIdx}`}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="mx-auto w-full max-w-md min-h-full"
          >
            <ReinforceScreen
              question={reinforceQuestions[reinforceIdx]}
              uiLanguage={uiLanguage}
              errorSubType={lastErrorSubType}
              reinforceCorrect={cycleCtx.reinforceCorrect}
              reinforceTarget={cycleCtx.reinforceTarget}
              onAnswer={onReinforceAnswer}
              lastCorrect={reinforceLastCorrect}
              onNext={onReinforceNext}
            />
          </motion.div>
        )}

        {/* ── PROGRESS UNLOCKED (Level 9) ───────────────────────────────────── */}
        {showProgressUnlocked && activeCard && (
          <motion.div key="hora-progress-unlocked"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] mx-auto w-full max-w-md overflow-y-auto"
          >
            <ProgressUnlockedScreen
              card={activeCard}
              uiLanguage={uiLanguage}
              isLevelComplete={activeConceptIdx >= conceptCards.length - 1}
              conceptIndex={activeConceptIdx + 1}
              totalConcepts={conceptCards.length}
              onNext={() => onProgressNext(session.playMode as 'learn' | 'practice')}
            />
          </motion.div>
        )}

        {/* ── PROGRESS ──────────────────────────────────────────────────────── */}
        {session.screen === 'progress' && (
          <motion.div key="hora-progress" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <ProgressScreen
              mastery={persisted.mastery}
              totalAttempts={persisted.attempts.length}
              uiLanguage={uiLanguage}
              onBack={() => actions.setScreen('home')}
              onReset={actions.resetProgress}
            />
          </motion.div>
        )}

        {/* ── TEST SUMMARY ──────────────────────────────────────────────────── */}
        {session.screen === 'test-summary' && (
          <motion.div key="hora-test-summary" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <TestSummaryScreen
              testAttempts={session.testAttempts ?? []}
              uiLanguage={uiLanguage}
              level={session.level}
              onDone={() => {
                onComplete(Math.min(100, Math.round(((session.testAttempts ?? []).filter(a => a.correct).length / Math.max(1, (session.testAttempts ?? []).length)) * 100)));
                actions.setScreen('home');
              }}
            />
          </motion.div>
        )}

        {/* ── SETTINGS ──────────────────────────────────────────────────────── */}
        {session.screen === 'settings' && (
          <motion.div key="hora-settings" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="px-4 py-5">
            <div className="mx-auto max-w-md space-y-4">
              <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => actions.setScreen(screenBeforeSettings)}>
                  <RotateCcw className="h-4 w-4" /> {getHoraUiText(uiLanguage, 'back')}
                </Button>
              </div>
              <Card className="rounded-[28px] border-0 shadow-lg">
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center gap-2 text-lg font-black text-slate-900">
                    <Globe className="h-5 w-5 text-indigo-500" />
                    {getHoraUiText(uiLanguage, 'language')}
                  </div>
                  <p className="text-sm font-medium text-slate-600">{getHoraUiText(uiLanguage, 'settingsHint')}</p>
                  <p className="text-xs text-slate-500 italic">
                    {/* Language is now controlled by the global 🌐 button (bottom-right). */}
                    ↗ Use the 🌐 globe button to change language.
                  </p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

