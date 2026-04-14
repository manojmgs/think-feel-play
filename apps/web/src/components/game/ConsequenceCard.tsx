// TypeScript
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import {
  ConsequenceQuestion,
  ConsequenceChoice,
  EMOTION_EMOJIS,
  SITUATION_INDICATORS,
  isHelpfulChoice
} from '@pequemente/shared/types/consequence';
import { Volume2, ArrowRight } from 'lucide-react';
import { speakText } from '@/lib/tts';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

// Helper: Extract text from LocalizedString or plain string
const getText = (text: LocalizedString | string, lang: string): string => {
  if (typeof text === 'string') {
    return text;
  }
  // text is LocalizedString
  return (text as Record<string, string>)[lang] || (text as Record<string, string>)['en'] || '';
};

// CENTRALIZED TIMING CONFIG - change these values here or pass `timings` prop to the component
export interface TimingConfig {
  setupToChallengeMs: number; // delay from setup -> challenge
  challengeToChoicesMs: number; // delay from challenge -> choices
  choiceToConsequenceMs: number; // delay after selecting choice -> show consequence
  consequenceToReflectionMs: number; // delay after consequence -> reflection/complete
}

export const DEFAULT_TIMINGS: TimingConfig = {
  setupToChallengeMs: 8000, // previously 3000
  challengeToChoicesMs: 5000, // previously 5000
  choiceToConsequenceMs: 800, // previously 500
  consequenceToReflectionMs: 6000, // previously 4000
};

/**
 * Calculate adaptive timings based on text length and child age.
 * Younger kids + longer texts → more reading time.
 * MODULE_BIBLE §4 — cognitive limits per age band.
 */
function computeAdaptiveTimings(
  setupText: string,
  challengeText: string,
  consequenceText: string,
  playerAge: number,
): TimingConfig {
  // Words-per-minute reading speed by age (approximate)
  // Ages 3-5: ~60 wpm (text is read aloud / TTS), ages 5-7: ~80 wpm,
  // ages 8-10: ~120 wpm, ages 11-13: ~160 wpm, ages 14+: ~200 wpm
  const wpm = playerAge <= 5 ? 60 : playerAge <= 7 ? 80 : playerAge <= 10 ? 120 : playerAge <= 13 ? 160 : 200;
  const msPerWord = (60 / wpm) * 1000;

  // Extra buffer: 2s for younger, 1s for older (attention + processing)
  const bufferMs = playerAge <= 7 ? 3000 : playerAge <= 10 ? 2000 : 1000;

  const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

  const setupWords = wordCount(setupText);
  const challengeWords = wordCount(challengeText);
  const consequenceWords = wordCount(consequenceText);

  // Minimum thresholds so screens don't flash by
  const setupMs = Math.max(4000, Math.round(setupWords * msPerWord) + bufferMs);
  const challengeMs = Math.max(3000, Math.round(challengeWords * msPerWord) + bufferMs);
  const consequenceMs = Math.max(4000, Math.round(consequenceWords * msPerWord) + bufferMs);

  return {
    setupToChallengeMs: Math.min(setupMs, 15000),      // cap at 15s
    challengeToChoicesMs: Math.min(challengeMs, 12000), // cap at 12s
    choiceToConsequenceMs: 800,                          // fixed — user just clicked
    consequenceToReflectionMs: Math.min(consequenceMs, 12000),
  };
}

type CardPhase = 'setup' | 'challenge' | 'choices' | 'consequence' | 'reflection';

interface ConsequenceCardProps {
  question: ConsequenceQuestion;
  onComplete: (result: {
    questionId: string;
    choiceId: string;
    helpfulness: number;
    thinkingPattern: string;
    decisionTimeMs: number;
    helpful: boolean;
  }) => void;
  onQuit?: () => void;
  showReflection?: boolean;
  // Optional per-instance override for timings
  timings?: Partial<TimingConfig>;
  /** Child age — used for adaptive timing. Falls back to 8 if not provided. */
  playerAge?: number;
}

const ConsequenceCard = ({
                           question,
                           onComplete,
                           onQuit,
                           showReflection = true,
                           timings: timingsProp,
                           playerAge = 8,
                         }: ConsequenceCardProps) => {
  const { t, language } = useLanguage();
  const { playClick, playCorrect } = useSoundEffects();

  // Compute adaptive timings based on question text + age, then merge overrides
  const adaptiveBase = computeAdaptiveTimings(
    getText(question.scenario.setup, language),
    getText(question.challenge, language),
    // consequence text isn't known until choice is made — use setup as proxy
    getText(question.scenario.setup, language),
    playerAge,
  );
  const timings: TimingConfig = { ...adaptiveBase, ...(timingsProp || {}) };

  const [phase, setPhase] = useState<CardPhase>('setup');
  const [selectedChoice, setSelectedChoice] = useState<ConsequenceChoice | null>(null);
  const [decisionStartTime, setDecisionStartTime] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  /** Ref to the consequence→reflection auto-advance timer — cancelable via Next button */
  const consequenceAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPhase('setup');
    setSelectedChoice(null);
    setDecisionStartTime(null);
    setIsAnimating(false);

    const timer = setTimeout(() => {
      setPhase('challenge');
      const inner = setTimeout(() => setPhase('choices'), timings.challengeToChoicesMs);
      // clear inner when outer cleaned up
      return () => clearTimeout(inner);
    }, timings.setupToChallengeMs);

    return () => clearTimeout(timer);
  }, [question.id, timings.setupToChallengeMs, timings.challengeToChoicesMs]);

  // Start measuring decision time when choices are displayed
  useEffect(() => {
    if (phase === 'choices') {
      setDecisionStartTime(Date.now());
    }
  }, [phase]);

  const handleChoiceSelect = useCallback((choice: ConsequenceChoice) => {
    if (isAnimating) return;

    playClick();
    setSelectedChoice(choice);
    setIsAnimating(true);

    const decisionTimeMs = decisionStartTime ? (Date.now() - decisionStartTime) : 0;

    setTimeout(() => {
      setPhase('consequence');

      if (choice.helpfulness >= 4) {
        playCorrect();
      }

      consequenceAdvanceRef.current = setTimeout(() => {
        if (showReflection && question.reflection) {
          setPhase('reflection');
        } else {
          onComplete({
            questionId: question.id,
            choiceId: choice.id,
            helpfulness: choice.helpfulness,
            thinkingPattern: choice.thinkingPattern,
            decisionTimeMs,
            helpful: isHelpfulChoice(choice.helpfulness),
          });
        }
        setIsAnimating(false);
        consequenceAdvanceRef.current = null;
      }, timings.consequenceToReflectionMs);
    }, timings.choiceToConsequenceMs);
  }, [isAnimating, decisionStartTime, playClick, playCorrect, showReflection, question, onComplete, timings.choiceToConsequenceMs, timings.consequenceToReflectionMs]);

  const handleReflectionComplete = useCallback(() => {
    if (!selectedChoice) return;

    playClick();
    const decisionTimeMs = decisionStartTime ? (Date.now() - decisionStartTime) : 0;

    onComplete({
      questionId: question.id,
      choiceId: selectedChoice.id,
      helpfulness: selectedChoice.helpfulness,
      thinkingPattern: selectedChoice.thinkingPattern,
      decisionTimeMs,
      helpful: isHelpfulChoice(selectedChoice.helpfulness),
    });
  }, [selectedChoice, decisionStartTime, playClick, question, onComplete]);

  /**
   * Manual advance — triggered by the "Next" button in consequence phase.
   * Cancels the auto-advance timer and immediately moves to reflection or complete.
   */
  const handleManualAdvance = useCallback(() => {
    if (consequenceAdvanceRef.current) {
      clearTimeout(consequenceAdvanceRef.current);
      consequenceAdvanceRef.current = null;
    }
    if (!selectedChoice) return;
    playClick();
    const decisionTimeMs = decisionStartTime ? (Date.now() - decisionStartTime) : 0;
    if (showReflection && question.reflection) {
      setPhase('reflection');
      setIsAnimating(false);
    } else {
      onComplete({
        questionId: question.id,
        choiceId: selectedChoice.id,
        helpfulness: selectedChoice.helpfulness,
        thinkingPattern: selectedChoice.thinkingPattern,
        decisionTimeMs,
        helpful: isHelpfulChoice(selectedChoice.helpfulness),
      });
      setIsAnimating(false);
    }
  }, [selectedChoice, decisionStartTime, playClick, showReflection, question, onComplete]);

  // Clear advance timer on unmount to prevent state updates after unmount
  useEffect(() => {
    return () => {
      if (consequenceAdvanceRef.current) clearTimeout(consequenceAdvanceRef.current);
    };
  }, []);

  const speak = useCallback((text: string) => {
    speakText(text, language);
  }, [language]);

  const situationIndicator = selectedChoice
      ? SITUATION_INDICATORS[selectedChoice.consequence.situationChange]
      : null;

  return (
      <div className="w-full max-w-2xl mx-auto px-4">
        <motion.div
            className="bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-primary/20"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
        >
          <AnimatePresence mode="wait">
            {phase === 'setup' && (
                <motion.div
                    key="setup"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-8 text-center"
                >
                  <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring" }}
                      className="text-7xl mb-4"
                  >
                    {EMOTION_EMOJIS[question.scenario.emotion]}
                  </motion.div>

                  <h2 className="text-2xl font-black text-primary mb-4">
                    {question.scenario.character}
                  </h2>

                  <p className="text-lg text-gray-700 leading-relaxed">
                    {getText(question.scenario.setup, language)}
                  </p>

                  <Button
                      variant="ghost"
                      size="icon"
                      className="mt-4"
                      onClick={() => speak(getText(question.scenario.setup, language))}
                  >
                    <Volume2 className="h-5 w-5" />
                  </Button>

                  {/* Skip / Next button — lets the child advance when ready */}
                  <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 rounded-full px-6"
                      onClick={() => setPhase('challenge')}
                  >
                    <ArrowRight className="mr-1 h-4 w-4" />
                    {t('game.consequence.ready') || 'Ready!'}
                  </Button>
                </motion.div>
            )}

            {phase === 'challenge' && (
                <motion.div
                    key="challenge"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-8 text-center bg-gradient-to-b from-amber-50 to-white"
                >
                  <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-6xl mb-4"
                  >
                    🤔
                  </motion.div>

                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    {t('game.consequence.decisionTime') || 'Decision Time'}
                  </h3>

                  <p className="text-lg text-gray-700 leading-relaxed font-medium">
                    {getText(question.challenge, language)}
                  </p>

                  {/* Skip to choices — lets the child advance when ready */}
                  <Button
                      variant="outline"
                      size="sm"
                      className="mt-4 rounded-full px-6"
                      onClick={() => setPhase('choices')}
                  >
                    <ArrowRight className="mr-1 h-4 w-4" />
                    {t('game.consequence.showChoices') || 'Show choices'}
                  </Button>
                </motion.div>
            )}

            {phase === 'choices' && (
                <motion.div
                    key="choices"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-6"
                >
                  {/* Scenario Setup - Story Context */}
                  <div className="mb-4 pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">📖</span>
                      <h3 className="text-sm font-bold text-primary">Story Time</h3>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-3xl flex-shrink-0">{EMOTION_EMOJIS[question.scenario.emotion]}</span>
                      <div>
                        <p className="font-bold text-gray-800">{question.scenario.character}</p>
                        <p className="text-base text-gray-700 leading-relaxed mt-1">
                          {getText(question.scenario.setup, language)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Decision Time Header */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">🤔</span>
                    <h3 className="text-sm font-bold text-amber-600">
                      {t('game.consequence.decisionTime') || 'Decision Time!'}
                    </h3>
                  </div>

                  <p className="text-base text-gray-700 font-medium mb-4 pl-7">
                    {getText(question.challenge, language)}
                  </p>

                  <div className="space-y-3">
                    {question.choices.map((choice, index) => (
                        <motion.button
                            key={choice.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            onClick={() => handleChoiceSelect(choice)}
                            disabled={isAnimating}
                            className={`
                      w-full p-4 rounded-2xl border-2 text-left transition-all
                      flex items-start gap-3 group
                      ${isAnimating
                                ? 'opacity-50 cursor-not-allowed'
                                : 'hover:border-primary hover:bg-primary/5 hover:shadow-md cursor-pointer'
                            }
                      border-gray-200
                    `}
                        >
                    <span className="text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">
                      {choice.emoji || '👆'}
                    </span>
                          <span className="font-medium text-gray-700 leading-relaxed">
                      {getText(choice.action, language)}
                    </span>
                        </motion.button>
                    ))}
                  </div>

                  <p className="text-center text-sm text-gray-400 mt-4 italic">
                    💭 {t('game.consequence.takeYourTime') || 'Take your time to think about what might happen'}
                  </p>
                </motion.div>
            )}

            {phase === 'consequence' && selectedChoice && (
                <motion.div
                    key="consequence"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-8"
                >
                  <div className="text-center mb-6">
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="text-8xl mb-2"
                    >
                      {EMOTION_EMOJIS[selectedChoice.consequence.characterReaction]}
                    </motion.div>

                    <p className="text-lg font-bold text-gray-800">
                      {question.scenario.character}
                    </p>
                  </div>

                  <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="bg-gray-50 rounded-2xl p-6 mb-4"
                  >
                    <p className="text-lg text-gray-700 leading-relaxed text-center">
                      {getText(selectedChoice.consequence.immediate, language)}
                    </p>
                  </motion.div>

                  {situationIndicator && (
                      <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.6 }}
                          className="flex items-center justify-center gap-2"
                      >
                        <span className="text-2xl">{situationIndicator.emoji}</span>
                        <span className={`font-bold ${situationIndicator.color}`}>
                    {t(`game.consequence.situation.${selectedChoice.consequence.situationChange}`) ||
                        `The situation ${situationIndicator.label.toLowerCase()}`}
                  </span>
                      </motion.div>
                  )}

                  {selectedChoice.consequence.longTermHint && (
                      <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.9 }}
                          className="text-center text-sm text-gray-500 mt-4 italic"
                      >
                        💭 {getText(selectedChoice.consequence.longTermHint, language)}
                      </motion.p>
                  )}

                  {/* Next / Continue button — lets child advance without waiting for auto-timer */}
                  <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.5 }}
                      className="mt-6"
                  >
                    <Button
                        onClick={handleManualAdvance}
                        className="w-full h-12 rounded-2xl text-base font-semibold"
                    >
                      {t('game.consequence.continue') || 'Continue'}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.div>
                </motion.div>
            )}

            {phase === 'reflection' && question.reflection && selectedChoice && (
                <motion.div
                    key="reflection"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-8"
                >
                  <div className="text-center mb-6">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-6xl mb-2"
                    >
                      💡
                    </motion.div>
                    <h3 className="text-xl font-bold text-gray-800">
                      {t('game.consequence.reflection') || 'Time to Reflect'}
                    </h3>
                  </div>

                  <div className="bg-amber-50 rounded-2xl p-6 mb-6 border-2 border-amber-100">
                    <p className="text-lg text-gray-700 text-center font-medium">
                      {getText(question.reflection.prompt, language)}
                    </p>
                  </div>

                  <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1 }}
                      className="bg-emerald-50 rounded-2xl p-6 mb-6 border-2 border-emerald-100"
                  >
                    <p className="text-center text-emerald-700 font-medium">
                      ✨ {getText(question.reflection.insightToReveal, language)}
                    </p>
                  </motion.div>

                  <div className="text-center mb-6">
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
                  <span className="text-sm font-bold text-primary">
                    🧠 {t('game.consequence.patternLearned') || 'Pattern Learned'}:
                  </span>
                  <span className="text-sm text-primary">
                    {selectedChoice.thinkingPattern}
                  </span>
                </span>
                  </div>

                  <Button
                      onClick={handleReflectionComplete}
                      className="w-full h-14 text-lg rounded-2xl bg-gradient-to-r from-primary to-primary/80"
                  >
                    {t('game.consequence.continue') || 'Continue'}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
  );
};

export default ConsequenceCard;
