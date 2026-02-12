import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSuccessFeedback } from '@/hooks/useSuccessFeedback';
import SuccessAnimation from './SuccessAnimation';
import FeedbackOverlay from './FeedbackOverlay';
import { useState, useEffect } from 'react';
import type { PlayerStats } from './domain/thinkFeelTypes';

interface GameResultsProps {
  player1Stats: PlayerStats;
  player2Stats: PlayerStats;
  difficulty: 'easy' | 'medium' | 'hard';
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  onGoHome: () => void;
  isSinglePlayer: boolean;
}

const GameResults = ({
  player1Stats,
  player2Stats,
  difficulty,
  onPlayAgain,
  onChangeDifficulty,
  onGoHome,
  isSinglePlayer,
}: GameResultsProps) => {
  const { t } = useLanguage();
  const { feedback, triggerFeedback } = useSuccessFeedback();
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
     setShowCelebration(true);
     triggerFeedback('mastery');
  }, [triggerFeedback]);

   const winner = player1Stats.score > player2Stats.score
     ? player1Stats
     : player2Stats.score > player1Stats.score
       ? player2Stats
       : null;

  const isTie = !isSinglePlayer && player1Stats.score === player2Stats.score;
  const isPlayer1Winner = winner?.name === player1Stats.name;

  const skillLabels = {
    emotion: '❤️ Feelings',
    logic: '🧮 Logic',
    empathy: '🤝 Kindness',
    'problem-solving': '💡 Problem Solving',
  };

  return (
     <div className="min-h-screen flex items-center justify-center p-4 pt-20">
       <SuccessAnimation feedback={feedback} />
       {showCelebration && (
            <FeedbackOverlay
                type="success"
                title={t('game.amazingThinkingChampion')}
                message={t('game.greatJob')}
                onNext={() => setShowCelebration(false)}
                nextLabel={t('game.feedback.continue')}
                autoSpeak={true}
            />
       )}
       <div className="game-card max-w-3xl w-full text-center slide-up">
         {/* Winner/Result announcement */}
         <div className="mb-8">
           {isSinglePlayer ? (
             <>
               <span className="text-7xl emoji-bounce inline-block">🌟</span>
              <h2 className="text-kid-2xl md:text-kid-3xl font-black text-foreground mt-4">
                {t('game.greatJob')}, {player1Stats.name}!
              </h2>
              <p className="text-kid-lg text-muted-foreground">
                {t('game.youScored')} <span className="font-black text-player1">{player1Stats.score}</span> {t('game.points')}
              </p>
             </>
           ) : isTie ? (
             <>
               <span className="text-7xl emoji-bounce inline-block">🤝</span>
              <h2 className="text-kid-2xl md:text-kid-3xl font-black text-foreground mt-4">
                {t('game.itsATie')}
              </h2>
              <p className="text-kid-lg text-muted-foreground">
                {t('game.bothPlayersAmazing')}
              </p>
             </>
           ) : (
             <>
               <span className="text-7xl emoji-bounce inline-block">🏆</span>
              <h2 className="text-kid-2xl md:text-kid-3xl font-black mt-4">
                <span className={isPlayer1Winner ? 'text-player1' : 'text-player2'}>
                  {winner?.name}
                </span>
                {' '}{t('game.wins')}
              </h2>
              <p className="text-kid-lg text-muted-foreground">
                {t('game.amazingThinkingChampion')}
              </p>
             </>
           )}
         </div>

        {/* Score display */}
        {isSinglePlayer ? (
          <div className="mb-8">
            <div className="p-6 rounded-3xl border-4 border-player1/30 bg-player1/5 max-w-md mx-auto">
              <div className="text-4xl mb-3">🦁</div>
              <h3 className="text-kid-lg font-black text-player1">{player1Stats.name}</h3>
              <p className="text-kid-2xl font-black text-foreground">{player1Stats.score} {t('game.points')}</p>
              <p className="text-kid-sm text-muted-foreground">
                {player1Stats.correctAnswers} {t('game.correctAnswers')}
              </p>
              
              {/* Skill breakdown */}
              <div className="mt-4 space-y-2 text-left">
                {Object.entries(player1Stats.skills).map(([skill, count]) => (
                  count > 0 && (
                    <div key={skill} className="flex justify-between text-sm">
                      <span>{skillLabels[skill as keyof typeof skillLabels]}</span>
                      <span className="font-bold">+{count}</span>
                    </div>
                  )
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {[player1Stats, player2Stats].map((player, idx) => (
              <div
                key={idx}
                className={`
                  p-6 rounded-3xl border-4
                  ${idx === 0 ? 'border-player1/30 bg-player1/5' : 'border-player2/30 bg-player2/5'}
                  ${winner?.name === player.name ? 'ring-4 ring-warning' : ''}
                `}
              >
                <div className="text-4xl mb-3">{idx === 0 ? '🦁' : '🦊'}</div>
                <h3 className={`text-kid-lg font-black ${idx === 0 ? 'text-player1' : 'text-player2'}`}>
                  {player.name}
                </h3>
                <p className="text-kid-2xl font-black text-foreground">
                  {player.score} {t('game.points')}
                </p>
                <p className="text-kid-sm text-muted-foreground">
                  {player.correctAnswers} {t('game.correctAnswers')}
                </p>
                
                {/* Skill breakdown */}
                <div className="mt-4 space-y-2 text-left">
                  {Object.entries(player.skills).map(([skill, count]) => (
                    count > 0 && (
                      <div key={skill} className="flex justify-between text-sm">
                        <span>{skillLabels[skill as keyof typeof skillLabels]}</span>
                        <span className="font-bold">+{count}</span>
                      </div>
                    )
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Difficulty badge */}
        <div className="mb-8">
          <span className={`
            inline-block px-6 py-2 rounded-full font-bold text-kid-sm
            ${difficulty === 'easy' ? 'bg-success/20 text-success' : 
              difficulty === 'medium' ? 'bg-warning/20 text-warning-foreground' : 
              'bg-primary/20 text-primary'}
          `}>
            {difficulty === 'easy' ? '🌱 ' + t('game.beginner') :
             difficulty === 'medium' ? '⭐ ' + t('game.smart') :
             '🏆 ' + t('game.master')} {t('game.thinkerLevel')}
          </span>
        </div>

        {/* Encouragement */}
        <div className="bg-muted/50 rounded-3xl p-6 mb-8">
          <p className="text-kid-lg font-bold text-foreground">
            🌈 {isSinglePlayer ? t('game.greatJob') + '!' : t('game.greatJobBoth')}
          </p>
          <p className="text-kid-base text-muted-foreground mt-2">
            {t('game.encourageLine1')}
            {" "}
            {isSinglePlayer ? t('game.keepPlaying') || 'Keep playing and learning!' : t('game.encourageLine2')}
          </p>
        </div>

        {/* Action buttons */}
        <div className="grid gap-4 md:grid-cols-3">
           <Button
             onClick={onPlayAgain}
             className="py-6 text-kid-base rounded-2xl bg-gradient-fun hover:opacity-90"
           >
            🔄 {t('common.playAgain')}
           </Button>
           <Button
             onClick={onChangeDifficulty}
             variant="outline"
             className="py-6 text-kid-base rounded-2xl border-4"
           >
            🎯 {t('game.changeLevel')}
           </Button>
           <Button
             onClick={onGoHome}
             variant="outline"
             className="py-6 text-kid-base rounded-2xl border-4"
           >
            🏠 {t('common.home')}
           </Button>
         </div>
       </div>
     </div>
   );
 };

 export default GameResults;
