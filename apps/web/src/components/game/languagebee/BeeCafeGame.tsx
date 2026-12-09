// @languagebee-mode
/**
 * Bee Café Roleplay — LanguageBee (PRD Phase 2).
 *
 * The child helps Bee through a short café scene, choosing what to *say* in the
 * target language. Choices vary by warmth, never by "right/wrong": every choice
 * advances with a kind, in-fiction reaction (no dead-ends, no "game over").
 *
 *   - Pure engine (`engine/beeCafe.ts`) owns the scene logic + SRS signals.
 *   - Content (`content/beeCafeContent.ts`) provides the localized scene.
 *   - Working-memory choice cap + APPLY age gate come from the engine.
 *   - Prompt TTS follows the age policy (auto/blocking 3–7, tap 8+).
 *
 * @see doc/languagebee/Language_Games_Final_PRD.md (AC2.1–2.5)
 */
import { useCallback, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, Home, Volume2, VolumeX, Sparkles, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

import type {
  AgeBand,
  LanguageGameResults,
  QuestionResult,
} from '@pequemente/shared/types/languagebee';
import type { LanguageSessionKey } from './types/languageBeeLanguage';
import { tUI } from './i18n/i18n';
import { resolveLanguageBeeUiLanguage } from './i18n/sessionLanguage';
import { usePromptTts } from './hooks/usePromptTts';
import { singleLangSegments } from './engine/promptSpeech';
import { BeeCharacter } from './BeeCharacter';
import { CafeScene } from './CafeScene';
import { SparkleBurst } from './SparkleBurst';
import { playWarmthFeedback } from './feedback';
import {
  type BeeCafeConsequence,
  type BeeCafeState,
  startScenario,
  currentBeat,
  chooseOption,
} from './engine/beeCafe';
import { buildBeeCafeScenario, SCENARIO_CONTEXT } from './content/beeCafeContent';
import type { PilotStoryId } from './domain/pilotConfig';

interface BeeCafeGameProps {
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
  sessionKey?: LanguageSessionKey;
  uiLang?: string;
  pilotStoryId?: PilotStoryId;
}

/** Sub-skill key for session/skill tracking (speaking / interaction). */
const SPEAKING_SUBSKILL = 'language-speaking';
/** How long Bee's reaction stays on screen before the scene advances. */
const REACTION_MS = 2400;

export function BeeCafeGame({
  profileId,
  ageBand = '6-7',
  onComplete,
  onExit,
  sessionKey,
  uiLang = 'en',
  pilotStoryId = 'SCHOOL_PENCIL_A1',
}: BeeCafeGameProps) {
  const normalizedUiLang = resolveLanguageBeeUiLanguage(uiLang);
  const targetLanguage = sessionKey?.language ?? 'en';
  const supportLanguage = sessionKey?.supportLanguage ?? normalizedUiLang;
  const storyContext = pilotStoryId === 'SCHOOL_PENCIL_A1'
    ? SCENARIO_CONTEXT.school
    : SCENARIO_CONTEXT.cafe;

  const scenario = useMemo(
    () =>
      buildBeeCafeScenario(targetLanguage, supportLanguage, {
        cefrLevel: 'A1',
        ageBand,
        context: storyContext,
      }),
    [targetLanguage, supportLanguage, ageBand, storyContext],
  );

  const [state, setState] = useState<BeeCafeState | null>(() =>
    scenario ? startScenario(scenario, ageBand) : null,
  );
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [reaction, setReaction] = useState<BeeCafeConsequence | null>(null);
  /** Tone of the current reaction: a kind success, or a gentle off-target repair. */
  const [reactionKind, setReactionKind] = useState<'success' | 'repair'>('success');
  /** True while the child is invited to try the beat again (off-target, retry left). */
  const [offeringRetry, setOfferingRetry] = useState(false);
  const [beatStartTime, setBeatStartTime] = useState(Date.now());
  const [sessionStartTime] = useState(Date.now());
  const [soundOn, setSoundOn] = useState(true);

  const beat = state ? currentBeat(state) : null;

  // Prompt TTS in the SUPPORT (comfort) language — narration, not the phrases.
  const { isBlocking, isSpeaking, replay } = usePromptTts(
    ageBand,
    singleLangSegments(beat?.prompt ?? '', supportLanguage),
  );

  const finishGame = useCallback(
    (finalResults: QuestionResult[]) => {
      const totalTimeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
      const warmCount = finalResults.filter((r) => r.qualityRank === 0).length;
      const accuracy = finalResults.length
        ? Math.round((warmCount / finalResults.length) * 100)
        : 0;
      const skillProgress: Record<string, { correct: number; total: number }> = {
        [SPEAKING_SUBSKILL]: {
          correct: warmCount,
          total: finalResults.length,
        },
      };
      const gameResults: LanguageGameResults = {
        sessionId: `bee-cafe-${Date.now()}`,
        profileId,
        gameType: 'bee-cafe',
        totalQuestions: finalResults.length,
        correctAnswers: warmCount,
        accuracyPercent: accuracy,
        totalTimeSpent,
        wordsLearned: finalResults.filter((r) => r.qualityRank === 0).map((r) => r.wordId),
        skillProgress,
        questionResults: finalResults,
        completedAt: new Date(),
      };
      onComplete(gameResults);
    },
    [onComplete, profileId, sessionStartTime],
  );

  const handleChoose = useCallback(
    (choiceId: string) => {
      if (!state || reaction) return;
      const chosen = (currentBeat(state)?.choices ?? []).find((c) => c.id === choiceId);
      if (!chosen) return;

      const turn = chooseOption(state, choiceId);
      // The engine records the canonical attempt (warmth → rank, and the goal-fit
      // outcome). Plant a Mistake-Garden signal ONLY for an off-target miss — a
      // gentle, shy but on-target line is never an error (Commandment #4).
      const recorded = turn.state.transcript[turn.state.transcript.length - 1];
      const qualityRank = recorded.qualityRank;
      const mistakeType =
        recorded.outcome.kind === 'off-target' ? recorded.outcome.mistakeType : null;
      playWarmthFeedback(chosen.warmth, { sound: soundOn, haptics: soundOn });
      const timeSpent = Math.floor((Date.now() - beatStartTime) / 1000);
      const result: QuestionResult = {
        questionId: `bee-cafe-${chosen.conceptId}-${turn.state.beatIndex}`,
        wordId: chosen.conceptId,
        isCorrect: qualityRank === 0,
        qualityRank,
        timeSpent,
        learningStage: 'usage',
        primarySubSkill: SPEAKING_SUBSKILL,
        mistakeType,
      };
      const updated = [...results, result];
      setResults(updated);
      setReaction(turn.consequence);
      setReactionKind(recorded.outcome.kind === 'off-target' ? 'repair' : 'success');
      setOfferingRetry(turn.retry);

      window.setTimeout(() => {
        setReaction(null);
        setState(turn.state);
        if (turn.done) finishGame(updated);
        else setBeatStartTime(Date.now());
      }, REACTION_MS);
    },
    [state, reaction, beatStartTime, results, finishGame, soundOn],
  );

  // ── No content for this target language → friendly "coming soon" ───────────
  if (!scenario || !state || !beat) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-4">
        <div className="text-center">
          <Coffee className="w-16 h-16 text-amber-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">{tUI('worldBeeCafe', normalizedUiLang)} ☕</h2>
          <p className="text-gray-600 mb-4">{tUI('beeCafeLangComingSoon', normalizedUiLang)}</p>
          <button
            onClick={onExit}
            className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
          >
            {tUI('backToMenu', normalizedUiLang)}
          </button>
        </div>
      </div>
    );
  }

  const progress = (state.beatIndex / scenario.beats.length) * 100;

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-4 pb-8">
      <CafeScene speaking={isSpeaking || !!reaction} />
      {/* Header */}
      <div className="relative z-10 max-w-2xl mx-auto mb-6 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Coffee className="w-7 h-7 text-amber-600" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              {tUI('worldBeeCafe', normalizedUiLang)}
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSoundOn((on) => !on)}
              aria-pressed={soundOn}
              aria-label={soundOn ? 'Mute sound and vibration' : 'Unmute sound and vibration'}
              className="text-amber-600 hover:text-amber-700"
            >
              {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </Button>
            <Button variant="ghost" onClick={onExit} className="flex items-center gap-2">
              <Home className="w-5 h-5" />
              <span className="hidden md:inline">{tUI('exit', normalizedUiLang)}</span>
            </Button>
          </div>
        </div>
        <Progress value={progress} className="h-3" />
      </div>

      {/* Scene */}
      <div className="relative z-10 max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={beat.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-6 md:p-8 mb-6 bg-white shadow-xl border-2 border-amber-100">
              {/* Bee — alive while idle, reacts by warmth after a choice */}
              <div className="relative flex justify-center mb-2">
                <BeeCharacter mood={reaction ? reaction.warmth : 'idle'} />
                {reaction?.warmth === 'warm' && reactionKind === 'success' && <SparkleBurst />}
              </div>
              {/* Situation prompt (support-language narration) */}
              <div className="mb-6 text-center">
                <p
                  data-testid="lb-prompt"
                  className="text-xl md:text-2xl font-semibold text-gray-900 leading-relaxed"
                >
                  {beat.prompt}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  data-testid="lb-hear-prompt"
                  onClick={replay}
                  aria-label={tUI('hearAgain', normalizedUiLang)}
                  className="mt-3 inline-flex items-center gap-2 text-amber-600 hover:text-amber-700"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>{tUI('hearAgain', normalizedUiLang)}</span>
                </Button>
              </div>

              {/* Bee's reaction, shown after a choice (no dead-ends). An off-target
                  line gets a gentle, curious repair — never a red "wrong" (Commandment #4). */}
              {reaction ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.85, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  data-testid="lb-reaction"
                  data-reaction-kind={reactionKind}
                  className={cn(
                    'rounded-xl border-2 p-5 text-center',
                    reactionKind === 'repair'
                      ? 'border-sky-200 bg-sky-50'
                      : 'border-amber-200 bg-amber-50',
                  )}
                >
                  {reactionKind === 'repair' ? (
                    <Lightbulb className="w-6 h-6 text-sky-500 mx-auto mb-2" />
                  ) : (
                    <Sparkles className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                  )}
                  <p
                    className={cn(
                      'text-lg md:text-xl font-medium leading-snug',
                      reactionKind === 'repair' ? 'text-sky-900' : 'text-amber-900',
                    )}
                  >
                    {reaction.reaction}
                  </p>
                  {offeringRetry && (
                    <p
                      data-testid="lb-try-again"
                      className="mt-2 text-sm font-semibold text-sky-700"
                    >
                      {tUI('beeCafeTryAgain', normalizedUiLang)}
                    </p>
                  )}
                </motion.div>
              ) : (
                <>
                  <p className="mb-3 text-center text-sm font-semibold uppercase tracking-wide text-amber-700">
                    {tUI('beeCafeReplyPrompt', normalizedUiLang)}
                  </p>
                  <motion.div
                    className="space-y-3 md:space-y-4"
                    initial="hidden"
                    animate="shown"
                    variants={{ shown: { transition: { staggerChildren: 0.08 } } }}
                  >
                    {beat.choices.map((choice) => (
                      <motion.div
                        key={choice.id}
                        variants={{
                          hidden: { opacity: 0, y: 12 },
                          shown: { opacity: 1, y: 0 },
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          variant="outline"
                          size="lg"
                          data-testid="lb-choice"
                          className="w-full h-auto min-h-[3.5rem] whitespace-normal break-words px-4 md:px-8 py-4 md:py-6 text-base sm:text-xl md:text-2xl font-bold leading-snug transition-all bg-white text-gray-800 border-2 border-gray-200 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
                          onClick={() => handleChoose(choice.id)}
                          disabled={isBlocking}
                        >
                          <span className="flex w-full items-center justify-center gap-3 text-center">
                            {choice.phrase}
                          </span>
                        </Button>
                      </motion.div>
                    ))}
                  </motion.div>
                </>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
