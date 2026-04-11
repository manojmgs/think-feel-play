// TypeScript
import { useState, useEffect, useCallback } from 'react';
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
import { Volume2, ArrowRight, RotateCcw } from 'lucide-react';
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
}

const ConsequenceCard = ({
                           question,
                           onComplete,
                           onQuit,
                           showReflection = true,
                           timings: timingsProp,
                         }: ConsequenceCardProps) => {
  const { t, language } = useLanguage();
  const { playClick, playCorrect } = useSoundEffects();

  const timings: TimingConfig = { ...DEFAULT_TIMINGS, ...(timingsProp || {}) };

  const [phase, setPhase] = useState<CardPhase>('setup');
  const [selectedChoice, setSelectedChoice] = useState<ConsequenceChoice | null>(null);
  const [decisionStartTime, setDecisionStartTime] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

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

      setTimeout(() => {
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
