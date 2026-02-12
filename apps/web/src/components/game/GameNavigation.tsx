import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Home, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface GameNavigationProps {
  currentStep: number;
  totalSteps: number;
  canGoBack?: boolean;
  canGoNext?: boolean;
  onBack?: () => void;
  onNext?: () => void;
  onHome: () => void;
  onResume?: () => void;
  hasResumableGame?: boolean;
  showResumePrompt?: boolean;
}

const GameNavigation = ({
  currentStep,
  totalSteps,
  canGoBack = true,
  canGoNext = false,
  onBack,
  onNext,
  onHome,
  onResume,
  hasResumableGame = false,
  showResumePrompt = false,
}: GameNavigationProps) => {
  const { t } = useLanguage();

  // Resume prompt overlay
  if (showResumePrompt && hasResumableGame && onResume) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="game-card max-w-sm w-full text-center"
        >
          <span className="text-5xl block mb-4">🎮</span>
          <h2 className="text-kid-lg font-bold text-foreground mb-2">
            Continue Playing?
          </h2>
          <p className="text-kid-base text-muted-foreground mb-6">
            You have an unfinished game. Would you like to continue where you left off?
          </p>
          
          <div className="flex flex-col gap-3">
            <Button
              onClick={onResume}
              className="w-full h-14 text-kid-base font-bold rounded-2xl bg-primary hover:bg-primary/90"
            >
              <RotateCcw className="mr-2 h-5 w-5" />
              {t('common.resume')}
            </Button>
            <Button
              onClick={onHome}
              variant="outline"
              className="w-full h-12 text-kid-base rounded-2xl"
            >
              Start Fresh
            </Button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm border-t-2 border-border safe-area-inset">
      <div className="max-w-2xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Back / Home button */}
          <div className="flex gap-2">
            {canGoBack && onBack ? (
              <Button
                onClick={onBack}
                variant="outline"
                size="lg"
                className="h-12 px-4 rounded-2xl"
              >
                <ChevronLeft className="h-5 w-5 mr-1" />
                {t('common.back')}
              </Button>
            ) : (
              <Button
                onClick={onHome}
                variant="outline"
                size="lg"
                className="h-12 px-4 rounded-2xl"
              >
                <Home className="h-5 w-5 mr-1" />
                {t('common.home')}
              </Button>
            )}
          </div>

          {/* Progress indicator */}
          <div className="flex-1 flex justify-center">
            <div className="flex items-center gap-2">
              {Array.from({ length: totalSteps }, (_, i) => (
                <div
                  key={i}
                  className={`h-3 rounded-full transition-all duration-300 ${
                    i < currentStep
                      ? 'w-3 bg-success'
                      : i === currentStep
                      ? 'w-6 bg-primary'
                      : 'w-3 bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Next button */}
          <div>
            {canGoNext && onNext && (
              <Button
                onClick={onNext}
                size="lg"
                className="h-12 px-6 rounded-2xl bg-primary hover:bg-primary/90"
              >
                {t('common.next')}
                <ChevronRight className="h-5 w-5 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameNavigation;
