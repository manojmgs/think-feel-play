import { useState, useEffect, useCallback, useMemo } from 'react';
import { Question } from '@/data/questions';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useLanguage } from '@/contexts/LanguageContext';
import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Confetti from './Confetti';
import { speakText } from '@/lib/tts'; // Use robust TTS
import LanguageSwitcherFloat from './LanguageSwitcherFloat';
import { contentRepository } from '@/services/storage/contentRepository';

/**
 * QuestionCard Component - UPDATED per MASTER_DESIGN_FRAMEWORK
 *
 * Timer visibility is now age-appropriate:
 * - Ages 3-5, 5-7: NO visible timer (per framework: "❌ DON'T: Add time pressure")
 * - Ages 8-10: Progress bar only (no numbers)
 * - Ages 11+: Full numeric timer
 *
 * Framework Quote: "Ages 5-7: ❌ DON'T Add time pressure or racing mechanics"
 */

// Age group type for timer visibility
type AgeGroup = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

// Timer display mode based on age
type TimerDisplayMode = 'hidden' | 'progress-bar' | 'numeric';

interface QuestionCardProps {
  question: Question;
  currentPlayer: 1 | 2;
  playerName: string;
  timeLimit: number;
  onAnswer: (correct: boolean, timeLeft: number, selectedIndex: number | null) => void;
  questionNumber: number;
  totalQuestions: number;
  onQuit?: () => void;
  // NEW: Age group for age-appropriate timer display
  ageGroup?: AgeGroup;
}

const QuestionCard = ({
  question,
  currentPlayer: _currentPlayer,
  playerName: _playerName,
  timeLimit,
  onAnswer,
  questionNumber: _questionNumber,
  totalQuestions: _totalQuestions,
  onQuit: _onQuit,
  ageGroup = '8-10', // Default to middle age group
}: QuestionCardProps) => {
  const { language, t } = useLanguage();

  // Determine timer display mode based on age group (per MASTER_DESIGN_FRAMEWORK)
  const timerDisplayMode: TimerDisplayMode = useMemo(() => {
    switch (ageGroup) {
      case '3-5':
      case '5-7':
        // Framework: "Ages 5-7: ❌ DON'T Add time pressure or racing mechanics"
        return 'hidden';
      case '8-10':
        // Progress bar visible but no numbers - less pressure
        return 'progress-bar';
      case '11-13':
      case '14-17':
      default:
        // Full timer for older kids who can handle it
        return 'numeric';
    }
  }, [ageGroup]);

  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [_isCorrect, setIsCorrect] = useState(false);
  const [_showSparkles, setShowSparkles] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<string | null>(null);
  const { enabled: soundEnabled, playCorrect, playWrong, playClick, playTimerWarning, playTimeUp } = useSoundEffects();

  // Safety check if question is somehow undefined - MOVED AFTER HOOKS
  // Note: we need to handle the null question gracefully in render or effects if it persists
  // but usually it should be guaranteed by parent.
  // For safety, we will just return null at END of logic if needed, but let's keep hooks stable.

  // Robust Text-to-Speech using shared lib
  const speak = useCallback((text: string, id: string) => {
    if (!soundEnabled) return;

    setIsPlayingAudio(id);
    speakText(
        text,
        language,
        () => setIsPlayingAudio(id),
        () => setIsPlayingAudio(null),
        () => setIsPlayingAudio(null)
    );
  }, [language, soundEnabled]);

  // Read entire question aloud
  const readQuestion = useCallback(() => {
    if (!question) return;
    const fullText = `${question.story}. ${question.question}`;
    speak(fullText, 'question');
  }, [question, speak]);

  // Read a specific answer option
  const readOption = useCallback((optionText: string, index: number) => {
    speak(optionText, `option-${index}`);
  }, [speak]);

  const timerPercent = (timeLeft / timeLimit) * 100;
  const timerBarColor = timerPercent > 50
    ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]'
    : timerPercent > 20
      ? 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.4)]'
      : 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)] animate-pulse';
  const isLowTime = timerPercent <= 20;

  useEffect(() => {
    setTimeLeft(timeLimit);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setShowSparkles(false);
    setShowConfetti(false);
  }, [question, timeLimit]);

  const handleTimeUp = useCallback(() => {
    playTimeUp();
    setShowFeedback(true);
    setIsCorrect(false);
    setTimeout(() => {
      onAnswer(false, 0, null);
    }, 3000);
  }, [playTimeUp, onAnswer]);

  useEffect(() => {
    if (showFeedback) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeUp();
          return 0;
        }
        // Play warning sound at 5 seconds
        if (prev === 6) {
          playTimerWarning();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [question, showFeedback, handleTimeUp, playTimerWarning]);

  // Early return matching the logic, but placed after hooks (except we return null)
  if (!question) {
      return null;
  }

  const handleSelectAnswer = (index: number) => {
    if (selectedAnswer !== null || showFeedback) return;
    
    // Step 1: Play Immediate Interaction Sound
    playClick();

    // Step 2: Update State
    setSelectedAnswer(index);
    const correct = question.options[index].isCorrect;
    setIsCorrect(correct);

    // Step 3: Trigger Feedback
    // Note: We deliberately set showFeedback=true for BOTH correct and incorrect answers
    // because you requested to FIX the "popups when selecting correct or wrong answer".
    // If you want NO popup for normal correct/incorrect, we should change this or the Overlay behavior.
    // However, the screenshot shows a large overlay.
    // In the new requirement from the prompt ("1. Success Feedback Matrix"):
    //   A. Normal Correct -> Visual Sparkle, Audio: NONE, Text: NONE, Auto-advance.
    //   D. Incorrect -> Gentle shake, Audio: NONE, Text: Neutral Encouragement.

    // It seems the issue is that QuestionCard is STILL SHOWING the full FeedbackOverlay for everything.
    // To match the new "Success Matrix":
    // For normal correct answers: Don't show overlay. Just show sparkles inline and advance.

    if (correct) {
        setShowSparkles(true);
        setShowConfetti(true); // Maybe only for milestones?
        playCorrect();

        // AUTO-ADVANCE logic for normal correct answers
        // Wait small delay for visual confirmation, then advance
        setTimeout(() => {
             onAnswer(correct, timeLeft, index);
        }, 1500);

        // DO NOT show the big overlay for normal correct answers
        // setShowFeedback(true); // <--- Removed this for correct answers to stop popup
    } else {
        playWrong();
        // For incorrect: NO popup, just red shake + highlight correct one.
        // We set showFeedback(true) to trigger the CSS states (red for wrong, green for correct).
        setShowFeedback(false);

        // Pause to let them see the correct answer, then move on.
        setTimeout(() => {
             onAnswer(correct, timeLeft, index);
        }, 2000);
    }
  };

  const getButtonStyle = (index: number, option: typeof question.options[0]) => {
    const baseColors = [
      'bg-player1/10 border-player1/40 hover:bg-player1/20 hover:border-player1/60',
      'bg-player2/10 border-player2/40 hover:bg-player2/20 hover:border-player2/60',
      'bg-success/10 border-success/40 hover:bg-success/20 hover:border-success/60',
      'bg-warning/10 border-warning/40 hover:bg-warning/20 hover:border-warning/60',
    ];

    if (!showFeedback) {
      return selectedAnswer === index 
        ? 'bg-primary/20 border-primary scale-105 shadow-kid' 
        : baseColors[index];
    }

    if (option.isCorrect) {
      return 'bg-success border-success text-success-foreground confetti-pop shadow-kid-glow';
    }
    
    if (selectedAnswer === index && !option.isCorrect) {
      return 'bg-destructive/20 border-destructive wiggle';
    }

    return 'opacity-50 ' + baseColors[index];
  };

  const _correctOption = question.options.find(o => o.isCorrect);
  const _selectedOption = selectedAnswer !== null ? question.options[selectedAnswer] : null;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 perspective-1000 relative">
      {/* Provenance badge for localized translations */}
      {(() => {
        try {
          const ml = contentRepository.getMultiLangQuestions();
          const q = ml.find(x => x.id === question.id);
          const provenance = q?.provenance || (question as any).provenance || 'human';
          if (provenance === 'ai' || provenance === 'mixed') {
            return (
              <div className="absolute top-3 left-3 z-40">
                <span className={`text-xs px-2 py-1 rounded-full ${provenance === 'ai' ? 'bg-yellow-100 text-yellow-800' : 'bg-purple-100 text-purple-800'}`}>
                  {provenance === 'ai' ? 'AI-Trans.' : 'AI+Human'}
                </span>
              </div>
            );
          }
        } catch (err) {
          // swallow errors for provenance badge
        }
        return null;
      })()}

      {showConfetti && <Confetti duration={3000} />}

      <div className="game-card max-w-3xl w-full slide-up card-glow mt-8">
        {/* Timer Bar - AGE-APPROPRIATE DISPLAY per MASTER_DESIGN_FRAMEWORK */}
        {timerDisplayMode !== 'hidden' && (
          <div className="mb-6 pt-6 px-6">
            <div className="h-5 bg-muted rounded-full overflow-hidden shadow-inner border border-black/5">
              <div
                className={`h-full transition-all duration-1000 ease-linear rounded-full ${timerBarColor}`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            {/* Only show numeric time for older kids (11+) */}
            {timerDisplayMode === 'numeric' && (
              <p className={`text-center mt-2 text-kid-sm font-bold ${isLowTime ? 'text-red-500 animate-pulse' : 'text-muted-foreground'}`}>
                ⏱️ {t('timeLeft')}: {timeLeft}
              </p>
            )}
          </div>
        )}

        {/* For young children (hidden timer), show encouraging message instead */}
        {timerDisplayMode === 'hidden' && (
          <div className="mb-4 pt-6 px-6 text-center">
            <p className="text-kid-sm text-muted-foreground font-medium">
              🌟 {t('game.takeYourTime') || 'Take your time to think!'}
            </p>
          </div>
        )}

        {/* Story & Question with Audio Button */}
        <div className="bg-muted/50 rounded-3xl p-6 mb-6 mx-6 border-2 border-border">
          {/* Scenario Context Header */}
          {question.story && question.story.length > 0 && (
            <div className="mb-4 pb-4 border-b border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">📖</span>
                <h3 className="text-kid-base font-bold text-primary">Story Time</h3>
              </div>
              <p className="text-kid-lg md:text-kid-xl font-medium text-foreground leading-relaxed">
                {question.story}
              </p>
            </div>
          )}

          {/* Decision Time Header */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">🤔</span>
            <h3 className="text-kid-base font-bold text-amber-600">Decision Time!</h3>
          </div>

          <div className="flex items-start gap-3">
            <Button
              onClick={readQuestion}
              variant="outline"
              size="icon"
              className={`rounded-full h-12 w-12 flex-shrink-0 ${isPlayingAudio === 'question' ? 'bg-primary text-primary-foreground animate-pulse' : ''}`}
              title={t('listenToQuestion') + ' 🔊'}
            >
              <Volume2 className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <p className="text-kid-lg md:text-kid-xl font-bold text-foreground">
                ❓ {question.question}
              </p>
            </div>
          </div>
          <p className="text-kid-xs text-muted-foreground text-center mt-3">
            👆 {t('tapToHear')}
          </p>
        </div>

        {/* Answer Options with Audio */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-6">
          {question.options.map((option, index) => (
            <div
              key={index}
              className={`
                relative answer-btn flex items-center gap-3 btn-bounce stagger-item
                ${getButtonStyle(index, option)}
              `}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Audio button for option */}
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  readOption(option.text, index);
                }}
                variant="ghost"
                size="icon"
                className={`h-10 w-10 rounded-full flex-shrink-0 ${isPlayingAudio === `option-${index}` ? 'bg-primary/20 animate-pulse' : 'hover:bg-primary/10'}`}
                title={t('listen') + ' 🔊'}
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <span className="text-3xl flex-shrink-0">{option.emoji}</span>
              <button
                onClick={() => handleSelectAnswer(index)}
                disabled={showFeedback}
                className="flex-1 text-left py-2"
              >
                {option.text}
              </button>
            </div>
          ))}
        </div>

        {/* Encouraging hint text */}
        <div className="text-center mt-6 mb-4 px-6">
          <p className="text-kid-sm text-muted-foreground italic">
            💭 Take your time to think about what might happen
          </p>
        </div>

        {/* Enhanced Feedback - REPLACED BY OVERLAY */}
         <div className="hidden">
           {/* Old feedback logic suppressed */}
         </div>

        {/*
            New Overlay Feedback System
            DISABLED for normal gameplay flow based on user request:
            "i dont need popup on wron answer"
            "for sucees there is no sparkle and sound" -> we handled sparkles/sound in logic.

            We keep the logic commented out or remove it to ensure NO POPUP appears.
        */}
        {/*
        {showFeedback && (
          <FeedbackOverlay ... />
        )}
        */}

      </div>

      {/* Language Switcher */}
      <LanguageSwitcherFloat />
    </div>
  );
};

export default QuestionCard;
