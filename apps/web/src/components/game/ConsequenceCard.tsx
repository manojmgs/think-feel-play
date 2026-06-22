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
import { ArrowRight } from 'lucide-react';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import { useAgeDesign } from '@/hooks/useAgeDesign';
import { AudioNarrator } from '@/components/ui/AudioNarrator';

// Helper: Extract text from LocalizedString or plain string
const getText = (text: LocalizedString | string | undefined | null, lang: string): string => {
  if (!text) return '';
  if (typeof text === 'string') return text;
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
                           onQuit: _onQuit,
                           showReflection = true,
                           timings: timingsProp,
                           playerAge = 8,
                         }: ConsequenceCardProps) => {
  const { t, language } = useLanguage();
  const { playClick, playCorrect } = useSoundEffects();
  const design = useAgeDesign(playerAge);

  /**
   * Safe translation helper.
   * t() returns the key itself when a translation is missing (i18next behaviour).
   * This helper falls back to the English default in that case.
   */
  const tSafe = useCallback((key: string, fallback: string): string => {
    const val = t(key);
    return (!val || val === key) ? fallback : val;
  }, [t]);

  // Compute adaptive timings based on question text + age, then merge overrides
  const adaptiveBase = computeAdaptiveTimings(
    getText(question.scenario.setup, language),
    getText(question.challenge, language),
    getText(question.scenario.setup, language),
    playerAge,
  );
  const timings: TimingConfig = { ...adaptiveBase, ...(timingsProp || {}) };

  const [phase, setPhase] = useState<CardPhase>('setup');
  const [selectedChoice, setSelectedChoice] = useState<ConsequenceChoice | null>(null);
  const [decisionStartTime, setDecisionStartTime] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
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


  const situationIndicator = selectedChoice
      ? SITUATION_INDICATORS[selectedChoice.consequence.situationChange]
      : null;

  // ── Derived template vars ────────────────────────────────────
  const setupText     = getText(question.scenario.setup, language);
  const challengeText = getText(question.challenge, language);

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-4">
      <motion.div
        className="theme-card-bg rounded-3xl shadow-2xl overflow-hidden border-2 theme-border"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <AnimatePresence mode="wait">

          {/* ── SETUP (Story Time) ─────────────────────────────── */}
          {phase === 'setup' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`${design.cardPadding} text-center`}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className={`${design.heroEmojiClass} mb-4`}
              >
                {EMOTION_EMOJIS[question.scenario.emotion]}
              </motion.div>

              <h2 className={`${design.titleClass} theme-heading mb-3`}>
                {question.scenario.character}
              </h2>

              <p className={`${design.bodyClass} theme-text leading-relaxed mb-4`}>
                {setupText}
              </p>

              {/* Audio narration button — visible for all ages; auto-plays ages ≤ 7 */}
              <div className="flex items-center justify-center gap-3 mb-5">
                <AudioNarrator
                  text={`${question.scenario.character}. ${setupText}`}
                  autoPlay={design.useVoiceFirst}
                  size={playerAge <= 7 ? 'lg' : 'md'}
                  label={playerAge <= 7 ? 'Hear the story' : undefined}
                />
              </div>

              <Button
                variant="outline"
                size="sm"
                className={`${design.buttonRadius} px-6 theme-border theme-text`}
                onClick={() => setPhase('challenge')}
              >
                <ArrowRight className="mr-1 h-4 w-4" />
                {tSafe('game.consequence.ready', 'Ready!')}
              </Button>
            </motion.div>
          )}

          {/* ── CHALLENGE (Decision Time intro) ─────────────────── */}
          {phase === 'challenge' && (
            <motion.div
              key="challenge"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`${design.cardPadding} text-center theme-surface-story`}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={`${design.heroEmojiClass} mb-4`}
              >
                🤔
              </motion.div>

              <h3 className={`${design.subtitleClass} theme-heading mb-4`}>
                {tSafe('game.consequence.decisionTime', 'Decision Time')}
              </h3>

              <p className={`${design.bodyClass} theme-text leading-relaxed font-medium mb-5`}>
                {challengeText}
              </p>

              <div className="flex items-center justify-center gap-3 mb-5">
                <AudioNarrator
                  text={challengeText}
                  autoPlay={design.useVoiceFirst}
                  size={playerAge <= 7 ? 'lg' : 'md'}
                  label={playerAge <= 7 ? 'What happens?' : undefined}
                />
              </div>

              <Button
                variant="outline"
                size="sm"
                className={`${design.buttonRadius} px-6 theme-border theme-text`}
                onClick={() => setPhase('choices')}
              >
                <ArrowRight className="mr-1 h-4 w-4" />
                {tSafe('game.consequence.showChoices', 'Show choices')}
              </Button>
            </motion.div>
          )}

          {/* ── CHOICES ──────────────────────────────────────────── */}
          {phase === 'choices' && (
            <motion.div
              key="choices"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={design.cardPadding}
            >
              {/* Story context recap */}
              <div className={`mb-4 pb-4 border-b theme-border-subtle`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={design.inlineEmojiClass}>📖</span>
                  <h3 className={`${design.labelClass} text-primary`}>
                    {tSafe('game.consequence.storyTime', 'Story Time')}
                  </h3>
                </div>
                <div className="flex items-start gap-3">
                  <span className={`${design.inlineEmojiClass} flex-shrink-0`}>
                    {EMOTION_EMOJIS[question.scenario.emotion]}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-bold theme-heading`}>{question.scenario.character}</p>
                    <p className={`${design.bodyClass} theme-text leading-relaxed mt-1`}>
                      {setupText}
                    </p>
                  </div>
                  <AudioNarrator
                    text={`${question.scenario.character}. ${setupText}`}
                    size="sm"
                    className="flex-shrink-0 mt-1"
                  />
                </div>
              </div>

              {/* Decision prompt */}
              <div className="flex items-center gap-2 mb-3">
                <span className={design.inlineEmojiClass}>🤔</span>
                <h3 className={`${design.labelClass} text-amber-600 dark:text-amber-400`}>
                  {tSafe('game.consequence.decisionTime', 'Decision Time!')}
                </h3>
                <AudioNarrator text={challengeText} size="sm" className="ml-auto" />
              </div>

              <p className={`${design.bodyClass} theme-text font-medium mb-4 pl-7`}>
                {challengeText}
              </p>

              {/* Choices — limited by age-band maxChoices */}
              <div className="space-y-3">
                {question.choices.slice(0, design.maxChoices).map((choice, index) => (
                  <motion.button
                    key={choice.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    onClick={() => handleChoiceSelect(choice)}
                    disabled={isAnimating}
                    /* pm-choice-btn: themed card-face button — works in all 5 themes.
                       No Tailwind color classes here; all colors come from CSS vars. */
                    className={[
                      'pm-choice-btn',
                      design.buttonRadius,
                      design.showEmoji ? '' : 'items-center',
                    ].filter(Boolean).join(' ')}
                  >
                    {design.showEmoji && (
                      <span className={`${design.inlineEmojiClass} flex-shrink-0`}>
                        {choice.emoji || '👆'}
                      </span>
                    )}
                    <span className={`${design.bodyClass} font-medium leading-relaxed`}>
                      {getText(choice.action, language)}
                    </span>
                  </motion.button>
                ))}
              </div>

              <p className={`text-center ${design.captionClass} theme-text-secondary mt-4 italic`}>
                💭 {tSafe('game.consequence.takeYourTime', 'Take your time to think about what might happen')}
              </p>
            </motion.div>
          )}

          {/* ── CONSEQUENCE ───────────────────────────────────────── */}
          {phase === 'consequence' && selectedChoice && (
            <motion.div
              key="consequence"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={design.cardPadding}
            >
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className={`${design.heroEmojiClass} mb-2`}
                >
                  {EMOTION_EMOJIS[selectedChoice.consequence.characterReaction]}
                </motion.div>

                <p className={`${design.subtitleClass} theme-heading font-bold`}>
                  {question.scenario.character}
                </p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className={`theme-surface-neutral rounded-2xl ${design.cardPadding} mb-4 border theme-border-subtle`}
              >
                <p className={`${design.bodyClass} theme-text leading-relaxed text-center`}>
                  {getText(selectedChoice.consequence.immediate, language)}
                </p>
                <div className="flex justify-center mt-3">
                  <AudioNarrator
                    text={getText(selectedChoice.consequence.immediate, language)}
                    autoPlay={design.useVoiceFirst}
                    size={playerAge <= 7 ? 'md' : 'sm'}
                  />
                </div>
              </motion.div>

              {situationIndicator && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="flex items-center justify-center gap-2 mb-3"
                >
                  <span className={design.inlineEmojiClass}>{situationIndicator.emoji}</span>
                  <span className={`${design.bodyClass} font-bold ${situationIndicator.color}`}>
                    {tSafe(
                      `game.consequence.situation.${selectedChoice.consequence.situationChange}`,
                      `The situation ${situationIndicator.label.toLowerCase()}`
                    )}
                  </span>
                </motion.div>
              )}

              {selectedChoice.consequence.longTermHint && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  className={`text-center ${design.captionClass} theme-text-secondary mt-3 italic`}
                >
                  💭 {getText(selectedChoice.consequence.longTermHint, language)}
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="mt-6"
              >
                <Button
                  onClick={handleManualAdvance}
                  className={`w-full ${design.buttonMinHeight} ${design.buttonRadius} ${design.bodyClass} font-semibold`}
                >
                  {tSafe('game.consequence.continue', 'Continue')}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            </motion.div>
          )}

          {/* ── REFLECTION ────────────────────────────────────────── */}
          {phase === 'reflection' && question.reflection && selectedChoice && (
            <motion.div
              key="reflection"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={design.cardPadding}
            >
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={`${design.heroEmojiClass} mb-2`}
                >
                  💡
                </motion.div>
                <h3 className={`${design.titleClass} theme-heading`}>
                  {tSafe('game.consequence.reflection', 'Time to Reflect')}
                </h3>
              </div>

              <div className={`theme-surface-story rounded-2xl ${design.cardPadding} mb-6 border-2 theme-border`}>
                <div className="flex items-start gap-3">
                  <p className={`${design.bodyClass} theme-text text-center font-medium flex-1`}>
                    {getText(question.reflection.prompt, language)}
                  </p>
                  <AudioNarrator
                    text={getText(question.reflection.prompt, language)}
                    autoPlay={design.useVoiceFirst}
                    size="sm"
                    className="flex-shrink-0"
                  />
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                className={`theme-surface-success rounded-2xl ${design.cardPadding} mb-6 border-2 theme-border-subtle`}
              >
                <p className={`text-center theme-text font-medium ${design.bodyClass}`}>
                  ✨ {getText(question.reflection.insightToReveal, language)}
                </p>
              </motion.div>

              <div className="text-center mb-6">
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
                  <span className={`${design.captionClass} font-bold text-primary`}>
                    🧠 {tSafe('game.consequence.patternLearned', 'Pattern Learned')}:
                  </span>
                  <span className={`${design.captionClass} text-primary`}>
                    {selectedChoice.thinkingPattern}
                  </span>
                </span>
              </div>

              <Button
                onClick={handleReflectionComplete}
                className={`w-full ${design.buttonMinHeight} ${design.bodyClass} ${design.buttonRadius} bg-gradient-to-r from-primary to-primary/80`}
              >
                {tSafe('game.consequence.continue', 'Continue')}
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
