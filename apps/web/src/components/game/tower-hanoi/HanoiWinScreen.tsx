import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { getImprovementMessage, getPlanningInsight } from '@/services/game/HanoiPersonalBestService';
import type { HanoiGameResult } from './HanoiGame';
import { Trophy, Clock, Brain, TrendingUp } from 'lucide-react';

interface HanoiWinScreenProps {
  result: HanoiGameResult;
  onReplay: () => void;
  onNext: () => void;
  onBackToGames: () => void;
}

const formatTime = (ms: number) => {
  if (!ms) return null;
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const ss = (s % 60).toString().padStart(2, '0');
  return `${m}:${ss}`;
};

const formatPlanningTime = (ms: number): string => {
  if (!ms || ms < 1000) return '< 1 second';
  const seconds = Math.round(ms / 1000);
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
};

const HanoiWinScreen = ({ result, onReplay, onNext, onBackToGames }: HanoiWinScreenProps) => {
  const { t } = useLanguage();
  const timeLabel = formatTime(result.timeMs);
  
  // Generate improvement message (compare to past self - per ARCHITECT.md Commandment #6)
  const improvementMessage = getImprovementMessage(
    result.moves,
    result.previousBest ? { bestMoves: result.previousBest, achievedAt: '', planningTimeMs: 0, tier: '' } : null,
    result.optimal
  );
  
  // Generate planning insight (make thinking visible - per ARCHITECT.md Commandment #8)
  const planningInsight = getPlanningInsight(result.planningTimeMs, '8-10');

  return (
    <div className="fixed inset-0 bg-background overflow-hidden relative">
      <div className="relative z-10 w-full h-full overflow-y-auto safe-area-inset">
        <div className="min-h-full flex flex-col items-center justify-center p-4">
          <div className="game-card max-w-xl w-full text-center slide-up my-auto">
            
            {/* Celebration header */}
            <div className="text-5xl mb-3">
              {result.isNewPersonalBest ? '🏆🎉' : '🎉🏰'}
            </div>
            <h1 className="text-kid-2xl sm:text-kid-3xl font-black text-gradient-fun mb-2">
              {result.isNewPersonalBest ? 'New Personal Best!' : t('game.hanoi.youWon')}
            </h1>

            {/* Stats grid */}
            <div className="mt-4 grid gap-3 text-left bg-muted/20 border border-border rounded-2xl p-4">
              
              {/* Moves comparison */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  {t('game.hanoi.moves')}
                </span>
                <span className="font-bold">{result.moves}</span>
              </div>
              
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">
                  {t('game.hanoi.bestPossible')}
                </span>
                <span className="font-bold">{result.optimal}</span>
              </div>
              
              {/* Personal best comparison - Growth over Performance */}
              {result.previousBest !== null && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Your Previous Best
                  </span>
                  <span className="font-bold">{result.previousBest} moves</span>
                </div>
              )}
              
              {/* Planning time - Make Thinking Visible */}
              <div className="flex justify-between items-center text-sm pt-2 border-t border-border/50">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  Planning Time
                </span>
                <span className="font-bold">{formatPlanningTime(result.planningTimeMs)}</span>
              </div>
              
              {timeLabel && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {t('game.hanoi.time')}
                  </span>
                  <span className="font-bold">{timeLabel}</span>
                </div>
              )}
              
              {/* Improvement message - Information not evaluation */}
              <div className="text-xs text-muted-foreground pt-2 border-t border-border/50 space-y-1">
                <p>{improvementMessage}</p>
                <p className="text-primary/80 italic">{planningInsight}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-2">
              <Button className="w-full bg-gradient-fun" onClick={onNext}>
                {t('game.hanoi.nextChallenge')}
              </Button>
              <Button variant="outline" className="w-full" onClick={onReplay}>
                {t('game.hanoi.replay')}
              </Button>
              <Button variant="ghost" className="w-full" onClick={onBackToGames}>
                ← {t('game.hanoi.backToGames')}
              </Button>
            </div>

            <div className="mt-6 text-xs text-muted-foreground">
              Parents: this game practices planning, working memory, and self-control.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HanoiWinScreen;

