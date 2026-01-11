import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { HanoiGameResult } from './HanoiGame';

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

const HanoiWinScreen = ({ result, onReplay, onNext, onBackToGames }: HanoiWinScreenProps) => {
  const { t } = useLanguage();
  const delta = Math.max(0, result.moves - result.optimal);
  const timeLabel = formatTime(result.timeMs);

  return (
    <div className="fixed inset-0 bg-background overflow-hidden relative">
      <div className="relative z-10 w-full h-full overflow-y-auto safe-area-inset">
        <div className="min-h-full flex flex-col items-center justify-center p-4">
          <div className="game-card max-w-xl w-full text-center slide-up my-auto">
            <div className="text-5xl mb-3">🎉🏰</div>
            <h1 className="text-kid-2xl sm:text-kid-3xl font-black text-gradient-fun mb-2">
              {t('game.hanoi.youWon')}
            </h1>

            <div className="mt-4 grid gap-2 text-left bg-muted/20 border border-border rounded-2xl p-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t('game.hanoi.moves')}</span>
                <span className="font-bold">{result.moves}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t('game.hanoi.bestPossible')}</span>
                <span className="font-bold">{result.optimal}</span>
              </div>
              {timeLabel && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('game.hanoi.time')}</span>
                  <span className="font-bold">{timeLabel}</span>
                </div>
              )}
              <div className="text-xs text-muted-foreground pt-2 border-t border-border/50">
                {delta === 0 ? 'Perfect planning! You matched the best possible moves.' : `So close! You were ${delta} moves away from best.`}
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

