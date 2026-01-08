import { useLanguage } from '@/contexts/LanguageContext';
interface ScoreBoardProps {
  player1Name: string;
  player2Name: string;
  player1Score: number;
  player2Score: number;
  currentRound: number;
  totalRounds: number;
  isSinglePlayer: boolean;
}

const ScoreBoard = ({
  player1Name,
  player2Name,
  player1Score,
  player2Score,
  currentRound,
  totalRounds,
  isSinglePlayer,
}: ScoreBoardProps) => {
  const maxScore = Math.max(player1Score, player2Score, 1);
  const { t } = useLanguage();

  if (isSinglePlayer) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b-4 border-border shadow-kid p-4 no-print">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🦁</span>
              <span className="font-bold text-player1 text-kid-base">{player1Name}</span>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-muted-foreground font-semibold">{t('question')}</p>
              <p className="text-kid-xl font-black text-foreground">
                {currentRound}/{totalRounds}
              </p>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-muted-foreground font-semibold">{t('score')}</p>
              <p className="text-kid-xl font-black text-player1">{player1Score}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b-4 border-border shadow-kid p-4 no-print">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-4">
          {/* Player 1 */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🦁</span>
              <span className="font-bold text-player1 truncate max-w-[80px] md:max-w-none">
                {player1Name}
              </span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-player1 rounded-full transition-all duration-500"
                style={{ width: `${(player1Score / maxScore) * 100}%` }}
              />
            </div>
            <p className="text-kid-lg font-black text-player1 mt-1">
              {player1Score}
            </p>
          </div>

          {/* Center - Round indicator */}
          <div className="text-center px-4">
            <p className="text-sm text-muted-foreground font-semibold">{t('round')}</p>
            <p className="text-kid-xl font-black text-foreground">
              {currentRound}/{totalRounds}
            </p>
          </div>

          {/* Player 2 */}
          <div className="flex-1 text-right">
            <div className="flex items-center justify-end gap-2 mb-2">
              <span className="font-bold text-player2 truncate max-w-[80px] md:max-w-none">
                {player2Name}
              </span>
              <span className="text-2xl">🦊</span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-player2 rounded-full transition-all duration-500 ml-auto"
                style={{ width: `${(player2Score / maxScore) * 100}%` }}
              />
            </div>
            <p className="text-kid-lg font-black text-player2 mt-1">
              {player2Score}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreBoard;
