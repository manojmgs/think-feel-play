import { Question } from '@/data/questions';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface PlayerAnswer {
  questionIndex: number;
  selectedOptionIndex: number | null;
  correct: boolean;
  timeLeft: number;
}

interface RoundReviewProps {
  questions: Question[];
  playerAnswers: PlayerAnswer[];
  playerName: string;
  onContinue: () => void;
}

const RoundReview = ({ questions, playerAnswers, playerName, onContinue }: RoundReviewProps) => {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-background via-muted to-background">
      <div className="max-w-4xl mx-auto">
        <div className="game-card mb-6 text-center slide-up">
          <div className="text-5xl mb-4">📚</div>
          <h1 className="text-kid-xl font-bold text-foreground">
            {t('letsLearnTogether')}, {playerName}!
          </h1>
          <p className="text-kid-base text-muted-foreground mt-2">
            {t('hereIsWhatWeCanLearn')}
          </p>
        </div>

        <div className="space-y-6">
          {questions.map((question, qIndex) => {
            const answer = playerAnswers.find(a => a.questionIndex === qIndex);
            const correctOption = question.options.find(o => o.isCorrect);
            const selectedOption = answer?.selectedOptionIndex !== null && answer?.selectedOptionIndex !== undefined
              ? question.options[answer.selectedOptionIndex]
              : null;

            return (
              <div key={qIndex} className="game-card slide-up" style={{ animationDelay: `${qIndex * 0.1}s` }}>
                {/* Question Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div className={`
                    w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold
                    ${answer?.correct ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}
                  `}>
                    {answer?.correct ? '✓' : '💡'}
                  </div>
                  <div className="flex-1">
                    <p className="text-kid-base font-bold text-foreground">{question.story}</p>
                    <p className="text-kid-sm text-muted-foreground">{question.question}</p>
                  </div>
                </div>

                {/* Correct Answer */}
                <div className="p-4 bg-success/10 rounded-2xl border-2 border-success/30 mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">{correctOption?.emoji}</span>
                    <div>
                      <p className="text-kid-sm font-bold text-success">✨ {t('bestAnswer')}</p>
                      <p className="text-kid-base font-bold">{correctOption?.text}</p>
                    </div>
                  </div>
                  <p className="text-kid-base text-foreground bg-success/10 p-3 rounded-xl">
                    {correctOption?.feedback}
                  </p>
                </div>

                {/* If answered wrong, show what they picked and why it's wrong */}
                {!answer?.correct && selectedOption && (
                  <div className="p-4 bg-warning/10 rounded-2xl border-2 border-warning/30 mb-4">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{selectedOption.emoji}</span>
                      <div>
                        <p className="text-kid-sm font-bold text-warning">{t('yourAnswer')}</p>
                        <p className="text-kid-base font-bold">{selectedOption.text}</p>
                      </div>
                    </div>
                    <p className="text-kid-base text-foreground">
                      {selectedOption.wrongReason || selectedOption.feedback}
                    </p>
                  </div>
                )}

                {/* If time ran out */}
                {!answer?.correct && !selectedOption && (
                  <div className="p-4 bg-muted rounded-2xl border-2 border-muted-foreground/20 mb-4">
                    <p className="text-kid-base text-muted-foreground">
                      ⏱️ {t('game.timeRanOutReview')}
                    </p>
                  </div>
                )}

                {/* Other Wrong Options Explained */}
                <div className="space-y-2">
                  <p className="text-kid-sm font-bold text-muted-foreground mb-2">
                    📖 {t('game.whyOtherAnswersDontWork')}:
                  </p>
                  {question.options
                    .filter(o => !o.isCorrect && o !== selectedOption)
                    .map((option, oIndex) => (
                      <div key={oIndex} className="flex items-start gap-2 p-2 bg-muted/50 rounded-xl">
                        <span className="text-xl">{option.emoji}</span>
                        <div>
                          <p className="text-kid-sm font-bold text-muted-foreground">{option.text}</p>
                          <p className="text-kid-sm text-muted-foreground">
                            {option.wrongReason || option.feedback}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="game-card mt-6">
          <Button
            onClick={onContinue}
            className="w-full h-16 text-kid-lg rounded-3xl bg-primary hover:bg-primary/90"
          >
            {t('game.continueToResults')} 🎯
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RoundReview;
