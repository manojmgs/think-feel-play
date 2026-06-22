import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowRight, RotateCcw, Volume2 } from 'lucide-react';
import Confetti from './Confetti';
import Sparkles from './Sparkles';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { speakText } from '@/lib/tts';
import { useEffect, useState } from 'react';
import type { SkillLiteral } from '@pequemente/shared/types/skillType';

/**
 * FeedbackOverlay Component - UPDATED per MASTER_DESIGN_FRAMEWORK
 *
 * CHANGED from evaluative to informational feedback:
 * - BEFORE: "Great Job!" / "Try Again!" (evaluative)
 * - AFTER: "You noticed the pattern!" / "Let's explore what happened" (informational)
 *
 * Framework Quote: "Information over Evaluation: 'You used 30% less fuel' not 'Great job!'"
 * Framework Quote: "'Great job!' after every click → Empty praise is meaningless"
 */

/**
 * Props for the FeedbackOverlay component
 */
export interface FeedbackOverlayProps {
  /** 'success' for helpful choices, 'error' for less helpful ones */
  type: 'success' | 'error';
  /** Main title - should be INFORMATIONAL not evaluative */
  title?: string;
  /** Main feedback message or explanation - should explain WHAT happened */
  message: string;
  /** Optional secondary message (e.g., "This choice helped because...") */
  subMessage?: string;
  /** Emoji to display (character reaction, not celebration) */
  emoji?: string;
  /** Callback when user clicks main action button */
  onNext: () => void;
  /** Optional callback for reflection/explore action */
  onRetry?: () => void;
  /** Label for the next button */
  nextLabel?: string;
  /** Whether to show confetti (use sparingly per framework) */
  showConfetti?: boolean;
  /** Whether to auto-play TTS for the feedback */
  autoSpeak?: boolean;
  /** Skill that was demonstrated (for informational feedback) */
  skillDemonstrated?: SkillLiteral;
}

// Informational titles based on skill (per MASTER_DESIGN_FRAMEWORK)
const INFORMATIONAL_SUCCESS_TITLES: Record<string, string> = {
  'emotion': 'You recognized the feeling!',
  'logic': 'You found the pattern!',
  'empathy': 'You understood their perspective!',
  'problem-solving': 'You found a helpful path!',
  'default': 'You noticed something important!'
};

const INFORMATIONAL_ERROR_TITLES: Record<string, string> = {
  'emotion': "Let's explore this feeling more",
  'logic': "Let's look at the pattern again",
  'empathy': "Let's think about their view",
  'problem-solving': "Let's explore other options",
  'default': "Let's see what happened"
};

/**
 * A consequence-based feedback overlay for kids.
 * Shows WHAT happened, not whether it was "right" or "wrong".
 */
const FeedbackOverlay = ({
  type,
  title,
  message,
  subMessage,
  emoji,
  onNext,
  onRetry,
  nextLabel,
  showConfetti = false, // Default to false - use sparingly per framework
  autoSpeak = true,
  skillDemonstrated,
}: FeedbackOverlayProps) => {
  const { t, language } = useLanguage();
  const { playCorrect, playWrong, playClick } = useSoundEffects();
  const { enabled: soundEnabled } = useSoundEffects();
  const [isPlaying, setIsPlaying] = useState(false);

  // Determine styles based on feedback type
  const isSuccess = type === 'success';
  // Use softer, less judgmental colors
  const bgColor = isSuccess ? 'bg-emerald-50' : 'bg-amber-50';
  const borderColor = isSuccess ? 'border-emerald-200' : 'border-amber-200';
  const textColor = isSuccess ? 'text-emerald-700' : 'text-amber-700';
  const buttonVariant = isSuccess ? 'default' : 'secondary';

  // CHANGED: Use INFORMATIONAL titles instead of evaluative ones
  const getInformationalTitle = () => {
    if (title) return title; // Use provided title if explicit

    const skill = skillDemonstrated || 'default';
    if (isSuccess) {
      return t(`game.feedback.success.${skill}`) || INFORMATIONAL_SUCCESS_TITLES[skill] || INFORMATIONAL_SUCCESS_TITLES['default'];
    } else {
      return t(`game.feedback.explore.${skill}`) || INFORMATIONAL_ERROR_TITLES[skill] || INFORMATIONAL_ERROR_TITLES['default'];
    }
  };

  const displayTitle = getInformationalTitle();

  // CHANGED: Use character reaction emojis instead of celebration emojis
  const displayEmoji = emoji || (isSuccess ? '😊' : '🤔'); // Thinking face, not sad/wrong
  const actionLabel = nextLabel || (isSuccess ? t('game.feedback.continue') || 'Continue' : t('game.feedback.exploreLabel') || 'Explore');

  // Trigger sound effects on mount (keep sounds but make them gentler)
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => playCorrect(), 100);
      return () => clearTimeout(timer);
    } else {
      // DON'T play "wrong" sound - per framework, failure isn't judgment
      // Instead, just a gentle neutral sound or nothing
      // const timer = setTimeout(() => playWrong(), 100);
      // return () => clearTimeout(timer);
    }
  }, [type, isSuccess, playCorrect]);

  // Auto-speak feedback if enabled
  useEffect(() => {
    if (autoSpeak && soundEnabled && message) {
        const timer = setTimeout(() => {
            speakText(message, language);
        }, 500);
        return () => clearTimeout(timer);
    }
  }, [autoSpeak, message, soundEnabled, language]);

  const handleManualSpeak = () => {
    speakText(`${displayTitle}. ${message}`, language);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">

      {/* Celebration Effects */}
      {isSuccess && showConfetti && <Confetti active={true} duration={3000} />}
      {isSuccess && <Sparkles active={true} count={30} />}

      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className={`
          w-full max-w-md mx-auto
          rounded-3xl shadow-2xl overflow-hidden
          bg-white border-4 ${borderColor}
          flex flex-col
        `}
      >
        {/* Header Section */}
        <div className={`p-6 text-center ${bgColor} relative`}>
            {/* TTS Button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 rounded-full hover:bg-white/50"
              onClick={handleManualSpeak}
            >
              <Volume2 className="h-5 w-5 opacity-70" />
            </Button>

            <motion.div
               initial={{ scale: 0 }}
               animate={{ scale: 1 }}
               transition={{ delay: 0.1, type: "spring" }}
               className="text-7xl mb-2 inline-block drop-shadow-sm filter"
            >
              {displayEmoji}
            </motion.div>

            <h2 className={`text-3xl font-black ${textColor} mb-1 tracking-tight`}>
              {displayTitle}
            </h2>
        </div>

        {/* Content Section */}
        <div className="p-6 flex flex-col items-center space-y-4">
          <p className="text-xl text-center text-foreground font-medium leading-relaxed">
            {message}
          </p>

          {subMessage && (
            <div className="w-full bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
               <p className="text-sm text-slate-500 font-medium">
                  {subMessage}
               </p>
            </div>
          )}

          {/* Action Buttons - CHANGED to be consequence-focused, not evaluative */}
          <div className="w-full pt-4 grid gap-3">
             <Button
                size="lg"
                className={`w-full text-lg h-14 rounded-2xl shadow-lg transition-transform active:scale-95 ${isSuccess ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-amber-500 hover:bg-amber-600'}`}
                onClick={() => {
                    playClick();
                    onNext();
                }}
             >
                {actionLabel}
                <ArrowRight className="ml-2 h-5 w-5" />
             </Button>

             {/* CHANGED: "Try Again" → "Let's Explore" - per framework principle of enabling, not punishing */}
             {onRetry && !isSuccess && (
               <Button
                  variant="outline"
                  size="lg"
                  className="w-full h-12 rounded-2xl border-2 hover:bg-slate-50"
                  onClick={() => {
                      playClick();
                      onRetry();
                  }}
               >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  {t('game.feedback.letsExplore') || "Let's Explore"}
               </Button>
             )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default FeedbackOverlay;
