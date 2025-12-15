import { useState, useEffect } from 'react';
import { Question } from '@/data/questions';

interface QuestionCardProps {
  question: Question;
  currentPlayer: 1 | 2;
  playerName: string;
  timeLimit: number;
  onAnswer: (correct: boolean, timeLeft: number) => void;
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

  const timerPercent = (timeLeft / timeLimit) * 100;
  const timerClass = timerPercent > 50 ? '' : timerPercent > 20 ? 'warning' : 'danger';

  useEffect(() => {
    setTimeLeft(timeLimit);
    setSelectedAnswer(null);
    setShowFeedback(false);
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
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [question, showFeedback]);

  const handleTimeUp = () => {
    setShowFeedback(true);
    setIsCorrect(false);
    setTimeout(() => {
      onAnswer(false, 0);
    }, 2000);
  };

  const handleSelectAnswer = (index: number) => {
    if (selectedAnswer !== null || showFeedback) return;
    
    setSelectedAnswer(index);
    const correct = question.options[index].isCorrect;
    setIsCorrect(correct);
    setShowFeedback(true);

    setTimeout(() => {
      onAnswer(correct, timeLeft);
    }, 2500);
  };

  const getButtonStyle = (index: number, option: typeof question.options[0]) => {
    const baseColors = [
      'bg-player1/10 border-player1/40 hover:bg-player1/20',
      'bg-player2/10 border-player2/40 hover:bg-player2/20',
      'bg-success/10 border-success/40 hover:bg-success/20',
      'bg-warning/10 border-warning/40 hover:bg-warning/20',
    ];

    if (!showFeedback) {
      return selectedAnswer === index 
        ? 'bg-primary/20 border-primary scale-105' 
        : baseColors[index];
    }

    if (option.isCorrect) {
      return 'bg-success border-success text-success-foreground confetti-pop';
    }
    
    if (selectedAnswer === index && !option.isCorrect) {
      return 'bg-destructive/20 border-destructive wiggle';
    }

    return 'opacity-50 ' + baseColors[index];
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="game-card max-w-3xl w-full slide-up">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className={`player-badge ${currentPlayer === 1 ? 'player1' : 'player2'}`}>
            <span>{currentPlayer === 1 ? '🦁' : '🦊'}</span>
            {playerName}'s Turn
          </div>
          <div className="text-kid-base font-bold text-muted-foreground">
            Question {questionNumber}/{totalQuestions}
          </div>
        </div>

        {/* Timer Bar */}
        <div className="mb-6">
          <div className="h-4 bg-muted rounded-full overflow-hidden">
            <div
              className={`timer-bar ${timerClass}`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
          <p className="text-center mt-2 text-kid-sm font-bold text-muted-foreground">
            ⏱️ {timeLeft} seconds
          </p>
        </div>

        {/* Story & Question */}
        <div className="bg-muted/50 rounded-3xl p-6 mb-6">
          <p className="text-kid-lg md:text-kid-xl font-bold text-foreground mb-4">
            {question.story}
          </p>
          <p className="text-kid-base md:text-kid-lg text-foreground/80">
            {question.question}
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
                answer-btn flex items-center gap-4
                ${getButtonStyle(index, option)}
              `}
            >
              <span className="text-4xl">{option.emoji}</span>
              <span className="flex-1 text-left">{option.text}</span>
            </button>
          ))}
        </div>

        {/* Feedback */}
        {showFeedback && (
          <div className={`
            mt-6 p-6 rounded-3xl text-center fade-in
            ${isCorrect ? 'bg-success/20' : 'bg-warning/20'}
          `}>
            <div className="text-5xl mb-3">
              {isCorrect ? '🎉' : '💡'}
            </div>
            <p className="text-kid-lg font-bold">
              {isCorrect ? 'Great job!' : 'Good try!'}
            </p>
            
            {/* Show correct answer explanation when wrong */}
            {!isCorrect && (
              <div className="mt-3 p-4 bg-success/10 rounded-2xl border-2 border-success/30">
                <p className="text-kid-sm font-bold text-success mb-1">
                  ✨ The best answer was: {question.options.find(o => o.isCorrect)?.emoji} {question.options.find(o => o.isCorrect)?.text}
                </p>
                <p className="text-kid-base text-foreground">
                  {question.options.find(o => o.isCorrect)?.feedback}
                </p>
              </div>
            )}
            
            {isCorrect && (
              <p className="text-kid-base text-muted-foreground mt-2">
                {question.options[selectedAnswer!].feedback}
              </p>
            )}
            
            {isCorrect && timeLeft > 0 && (
              <p className="text-kid-sm font-bold text-success mt-2">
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
