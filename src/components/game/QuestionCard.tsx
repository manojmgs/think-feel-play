import { useState, useEffect } from 'react';
import { Question } from '@/data/questions';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import Sparkles from './Sparkles';
import Confetti from './Confetti';

interface QuestionCardProps {
  question: Question;
  currentPlayer: 1 | 2;
  playerName: string;
  timeLimit: number;
  onAnswer: (correct: boolean, timeLeft: number, selectedIndex: number | null) => void;
  questionNumber: number;
  totalQuestions: number;
}

const QuestionCard = ({
  question,
  currentPlayer,
  playerName,
  timeLimit,
  onAnswer,
  questionNumber,
  totalQuestions,
}: QuestionCardProps) => {
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { playCorrect, playWrong, playClick, playTimerWarning, playTimeUp } = useSoundEffects();

  const timerPercent = (timeLeft / timeLimit) * 100;
  const timerClass = timerPercent > 50 ? '' : timerPercent > 20 ? 'warning' : 'danger';

  useEffect(() => {
    setTimeLeft(timeLimit);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setShowSparkles(false);
    setShowConfetti(false);
  }, [question, timeLimit]);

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
  }, [question, showFeedback]);

  const handleTimeUp = () => {
    playTimeUp();
    setShowFeedback(true);
    setIsCorrect(false);
    setTimeout(() => {
      onAnswer(false, 0, null);
    }, 3000);
  };

  const handleSelectAnswer = (index: number) => {
    if (selectedAnswer !== null || showFeedback) return;
    
    playClick();
    setSelectedAnswer(index);
    const correct = question.options[index].isCorrect;
    setIsCorrect(correct);
    setShowFeedback(true);

    // Trigger celebrations for correct answers
    if (correct) {
      setShowSparkles(true);
      setShowConfetti(true);
    }

    // Play sound after a short delay for better effect
    setTimeout(() => {
      if (correct) {
        playCorrect();
      } else {
        playWrong();
      }
    }, 200);

    setTimeout(() => {
      onAnswer(correct, timeLeft, index);
    }, 3000);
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

  const correctOption = question.options.find(o => o.isCorrect);
  const selectedOption = selectedAnswer !== null ? question.options[selectedAnswer] : null;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <Sparkles active={showSparkles} />
      <Confetti active={showConfetti} />
      
      <div className="game-card max-w-3xl w-full slide-up card-glow">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className={`player-badge ${currentPlayer === 1 ? 'player1' : 'player2'} shadow-kid`}>
            <span className="text-xl">{currentPlayer === 1 ? '🦁' : '🦊'}</span>
            {playerName}'s Turn
          </div>
          <div className="text-kid-base font-bold text-muted-foreground bg-muted px-4 py-2 rounded-full">
            {questionNumber}/{totalQuestions}
          </div>
        </div>

        {/* Timer Bar */}
        <div className="mb-6">
          <div className="h-5 bg-muted rounded-full overflow-hidden shadow-inner">
            <div
              className={`timer-bar ${timerClass} h-full transition-all duration-1000 ease-linear`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
          <p className={`text-center mt-2 text-kid-sm font-bold ${timerClass === 'danger' ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`}>
            ⏱️ {timeLeft} seconds
          </p>
        </div>

        {/* Story & Question */}
        <div className="bg-muted/50 rounded-3xl p-6 mb-6 border-2 border-border">
          <p className="text-kid-lg md:text-kid-xl font-bold text-foreground mb-4">
            {question.story}
          </p>
          <p className="text-kid-base md:text-kid-lg text-foreground/80">
            ❓ {question.question}
          </p>
        </div>

        {/* Answer Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleSelectAnswer(index)}
              disabled={showFeedback}
              className={`
                answer-btn flex items-center gap-4 btn-bounce stagger-item
                ${getButtonStyle(index, option)}
              `}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="text-4xl">{option.emoji}</span>
              <span className="flex-1 text-left">{option.text}</span>
            </button>
          ))}
        </div>

        {/* Enhanced Feedback */}
        {showFeedback && (
          <div className={`
            mt-6 p-6 rounded-3xl fade-in border-4
            ${isCorrect ? 'bg-success/20 border-success/40' : 'bg-warning/20 border-warning/40'}
          `}>
            <div className="text-center mb-4">
              <div className="text-6xl mb-3 emoji-bounce inline-block">
                {isCorrect ? '🎉' : '💡'}
              </div>
              <p className="text-kid-lg font-black">
                {isCorrect ? 'Amazing Job!' : "Good try! Let's learn!"}
              </p>
            </div>
            
            {/* Correct answer explanation */}
            <div className="p-4 bg-success/10 rounded-2xl border-2 border-success/30 mb-4 card-glow">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">{correctOption?.emoji}</span>
                <div>
                  <p className="text-kid-sm font-bold text-success">✨ Best Answer:</p>
                  <p className="text-kid-base font-bold">{correctOption?.text}</p>
                </div>
              </div>
              <p className="text-kid-base text-foreground">
                {correctOption?.feedback}
              </p>
            </div>

            {/* Why wrong answer was incorrect */}
            {!isCorrect && selectedOption && (
              <div className="p-4 bg-warning/10 rounded-2xl border-2 border-warning/30">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-3xl">{selectedOption.emoji}</span>
                  <div>
                    <p className="text-kid-sm font-bold text-warning">Your answer:</p>
                    <p className="text-kid-base font-bold">{selectedOption.text}</p>
                  </div>
                </div>
                <p className="text-kid-base text-foreground">
                  {selectedOption.wrongReason || selectedOption.feedback}
                </p>
              </div>
            )}

            {/* Time ran out */}
            {!isCorrect && !selectedOption && (
              <div className="p-4 bg-muted rounded-2xl border-2 border-muted-foreground/20">
                <p className="text-kid-base text-muted-foreground">
                  ⏱️ Time ran out! That is okay - now you know the answer!
                </p>
              </div>
            )}
            
            {isCorrect && timeLeft > 0 && (
              <p className="text-center text-kid-base font-black text-success mt-4 bg-success/10 py-3 rounded-xl">
                +{Math.floor(timeLeft * 10)} bonus points for speed! ⚡
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionCard;
