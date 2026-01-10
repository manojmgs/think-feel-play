import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowRight, RotateCcw, Volume2 } from 'lucide-react';
import Confetti from './Confetti';
import Sparkles from './Sparkles';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { speakText } from '@/lib/tts';
import { useEffect, useState } from 'react';

/**
 * Props for the FeedbackOverlay component
 */
export interface FeedbackOverlayProps {
  /** 'success' for correct answers, 'error' for incorrect ones */
  type: 'success' | 'error';
  /** Main title (e.g., "Great Job!", "Try Again") */
  title?: string;
  /** Main feedback message or explanation */
  message: string;
  /** Optional secondary message (e.g., "Correct answer was...") */
  subMessage?: string;
  /** Emoji to display (e.g., 🎉 or 💡) */
  emoji?: string;
  /** Callback when user clicks main action button (Next/Try Again) */
  onNext: () => void;
  /** Optional callback for retry action */
  onRetry?: () => void;
  /** Label for the next button (default: "Next") */
  nextLabel?: string;
  /** Whether to show confetti (defaults to true for success) */
  showConfetti?: boolean;
  /** Whether to auto-play TTS for the feedback */
  autoSpeak?: boolean;
}

/**
 * A reusable, approachable feedback overlay for kids.
 * Displays immediately after an answer, featuring animations and clear actions.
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
  showConfetti = true,
  autoSpeak = true,
}: FeedbackOverlayProps) => {
  const { t, language } = useLanguage();
  const { playCorrect, playWrong, playClick } = useSoundEffects();
  const { enabled: soundEnabled } = useSoundEffects();
  const [isPlaying, setIsPlaying] = useState(false);

  // Determine styles based on feedback type
  const isSuccess = type === 'success';
  const bgColor = isSuccess ? 'bg-success/10' : 'bg-warning/10';
  const borderColor = isSuccess ? 'border-success/40' : 'border-warning/40';
  const textColor = isSuccess ? 'text-green-700' : 'text-orange-700';
  const buttonVariant = isSuccess ? 'default' : 'secondary';

  // Default values if props are missing
  const displayTitle = title || (isSuccess ? t('greatJob') : t('tryAgain'));
  const displayEmoji = emoji || (isSuccess ? '🎉' : '💡');
  const actionLabel = nextLabel || t('next');

  // Trigger sound effects on mount
  useEffect(() => {
    // Only play if just mounted
    if (isSuccess) {
      // Small delay to let animations start first
      const timer = setTimeout(() => playCorrect(), 100);
      return () => clearTimeout(timer);
    } else {
        const timer = setTimeout(() => playWrong(), 100);
        return () => clearTimeout(timer);
    }
  }, [type, isSuccess, playCorrect, playWrong]);

  // Auto-speak feedback if enabled
  useEffect(() => {
    // Only auto-speak if both prop and global setting allow it
    if (autoSpeak && soundEnabled && message) {
        // Small delay to let success sound play first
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

          {/* Action Buttons */}
          <div className="w-full pt-4 grid gap-3">
             <Button
                size="lg"
                className={`w-full text-lg h-14 rounded-2xl shadow-lg transition-transform active:scale-95 ${isSuccess ? 'bg-green-500 hover:bg-green-600' : ''}`}
                onClick={() => {
                    playClick();
                    onNext();
                }}
             >
                {actionLabel}
                <ArrowRight className="ml-2 h-5 w-5" />
             </Button>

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
                  {t('tryAgain')}
               </Button>
             )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default FeedbackOverlay;
