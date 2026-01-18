/**
 * ConsequenceCard Component - Per MASTER_DESIGN_FRAMEWORK Phase 3
 *
 * Displays consequence-based questions where children:
 * 1. See the scenario
 * 2. Choose an ACTION (not answer)
 * 3. Watch the consequence play out
 * 4. See character reaction (no right/wrong label)
 *
 * Framework Quote: "Decisions must have visible consequences, not right/wrong labels"
 */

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
} from '@/types/consequence';
import { Volume2, ArrowRight, RotateCcw } from 'lucide-react';
import { speakText } from '@/lib/tts';

// Phase of the card display
type CardPhase = 'setup' | 'challenge' | 'choices' | 'consequence' | 'reflection';

interface ConsequenceCardProps {
  question: ConsequenceQuestion;
  onComplete: (result: {
    questionId: string;
    choiceId: string;
    helpfulness: number;
    thinkingPattern: string;
    decisionTimeMs: number;
    helpful: boolean; // For compatibility with existing flow
  }) => void;
  onQuit?: () => void;
  showReflection?: boolean; // Whether to show reflection step (ages 8+)
}

const ConsequenceCard = ({
  question,
  onComplete,
  onQuit,
  showReflection = true,
}: ConsequenceCardProps) => {
  const { t, language } = useLanguage();
  const { playClick, playCorrect } = useSoundEffects();

  const [phase, setPhase] = useState<CardPhase>('setup');
  const [selectedChoice, setSelectedChoice] = useState<ConsequenceChoice | null>(null);
  const [decisionStartTime, setDecisionStartTime] = useState<number>(Date.now());
  const [isAnimating, setIsAnimating] = useState(false);

  // Reset when question changes
  useEffect(() => {
    setPhase('setup');
    setSelectedChoice(null);
    setDecisionStartTime(Date.now());
    setIsAnimating(false);

    // Auto-advance from setup to challenge after delay
    const timer = setTimeout(() => {
      setPhase('challenge');
      // Then to choices after reading the challenge
      setTimeout(() => setPhase('choices'), 2000);
    }, 3000);

    return () => clearTimeout(timer);
  }, [question.id]);

  // Handle choice selection
  const handleChoiceSelect = useCallback((choice: ConsequenceChoice) => {
    if (isAnimating) return;

    playClick();
    setSelectedChoice(choice);
    setIsAnimating(true);

    // Calculate decision time
    const decisionTimeMs = Date.now() - decisionStartTime;

    // Show consequence with animation
    setTimeout(() => {
      setPhase('consequence');

      // Play appropriate sound based on outcome
      if (choice.helpfulness >= 4) {
        playCorrect();
      }

      // Move to reflection or complete
      setTimeout(() => {
        if (showReflection && question.reflection) {
          setPhase('reflection');
        } else {
          // Complete directly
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
      }, 4000);
    }, 500);
  }, [isAnimating, decisionStartTime, playClick, playCorrect, showReflection, question, onComplete]);

  // Handle reflection complete
  const handleReflectionComplete = useCallback(() => {
    if (!selectedChoice) return;

    playClick();
    const decisionTimeMs = Date.now() - decisionStartTime;

    onComplete({
      questionId: question.id,
      choiceId: selectedChoice.id,
      helpfulness: selectedChoice.helpfulness,
      thinkingPattern: selectedChoice.thinkingPattern,
      decisionTimeMs,
      helpful: isHelpfulChoice(selectedChoice.helpfulness),
    });
  }, [selectedChoice, decisionStartTime, playClick, question, onComplete]);

  // Text-to-speech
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
        {/* ============================================ */}
        {/* PHASE 1: SETUP - Show the scenario */}
        {/* ============================================ */}
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8 text-center"
            >
              {/* Character emotion */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="text-7xl mb-4"
              >
                {EMOTION_EMOJIS[question.scenario.emotion]}
              </motion.div>

              {/* Character name */}
              <h2 className="text-2xl font-black text-primary mb-4">
                {question.scenario.character}
              </h2>

              {/* Scenario setup */}
              <p className="text-lg text-gray-700 leading-relaxed">
                {question.scenario.setup}
              </p>

              {/* Audio button */}
              <Button
                variant="ghost"
                size="icon"
                className="mt-4"
                onClick={() => speak(question.scenario.setup)}
              >
                <Volume2 className="h-5 w-5" />
              </Button>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* PHASE 2: CHALLENGE - Show the decision point */}
          {/* ============================================ */}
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
                {question.challenge}
              </p>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* PHASE 3: CHOICES - Show action options */}
          {/* ============================================ */}
          {phase === 'choices' && (
            <motion.div
              key="choices"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              {/* Character reminder */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                <span className="text-3xl">{EMOTION_EMOJIS[question.scenario.emotion]}</span>
                <div>
                  <p className="font-bold text-gray-800">{question.scenario.character}</p>
                  <p className="text-sm text-gray-500">{question.challenge}</p>
                </div>
              </div>

              {/* Choice buttons */}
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
                      {choice.action}
                    </span>
                  </motion.button>
                ))}
              </div>

              {/* Encouragement */}
              <p className="text-center text-sm text-gray-400 mt-4">
                {t('game.consequence.takeYourTime') || 'Take your time to think about what might happen'}
              </p>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* PHASE 4: CONSEQUENCE - Show what happened */}
          {/* ============================================ */}
          {phase === 'consequence' && selectedChoice && (
            <motion.div
              key="consequence"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8"
            >
              {/* Character reaction - large and central */}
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

              {/* What happened */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gray-50 rounded-2xl p-6 mb-4"
              >
                <p className="text-lg text-gray-700 leading-relaxed text-center">
                  {selectedChoice.consequence.immediate}
                </p>
              </motion.div>

              {/* Situation change indicator - NOT right/wrong, just what happened */}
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

              {/* Long-term hint if available */}
              {selectedChoice.consequence.longTermHint && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  className="text-center text-sm text-gray-500 mt-4 italic"
                >
                  💭 {selectedChoice.consequence.longTermHint}
                </motion.p>
              )}
            </motion.div>
          )}

          {/* ============================================ */}
          {/* PHASE 5: REFLECTION - What did you notice? */}
          {/* ============================================ */}
          {phase === 'reflection' && question.reflection && selectedChoice && (
            <motion.div
              key="reflection"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8"
            >
              {/* Thinking emoji */}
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

              {/* Reflection prompt */}
              <div className="bg-amber-50 rounded-2xl p-6 mb-6 border-2 border-amber-100">
                <p className="text-lg text-gray-700 text-center font-medium">
                  {question.reflection.prompt}
                </p>
              </div>

              {/* Insight reveal */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                className="bg-emerald-50 rounded-2xl p-6 mb-6 border-2 border-emerald-100"
              >
                <p className="text-center text-emerald-700 font-medium">
                  ✨ {question.reflection.insightToReveal}
                </p>
              </motion.div>

              {/* Thinking pattern learned */}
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

              {/* Continue button */}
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
