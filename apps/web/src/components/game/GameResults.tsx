import { useLanguage } from '@/contexts/LanguageContext';
import { useSuccessFeedback } from '@/hooks/useSuccessFeedback';
import SuccessAnimation from './SuccessAnimation';
import FeedbackOverlay from './FeedbackOverlay';
import { useState, useEffect } from 'react';
import GameResultsContent from './game-results/GameResultsContent';
import { getWinner } from './game-results/gameResultsUtils';
import { useDemoProgressInvite } from './game-results/useDemoProgressInvite';
import type { GameResultsProps } from './game-results/GameResults.types';

/**
 * Renders the post-game summary, including demo-to-FTUE invite handoff for kid demo sessions.
 */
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
  const {
    demoInviteAge,
    shouldShowDemoProgressInvite,
    onDemoInviteAccept,
    onDemoInviteDismiss,
  } = useDemoProgressInvite(isSinglePlayer);

  useEffect(() => {
    setShowCelebration(true);
    triggerFeedback('mastery');
  }, [triggerFeedback]);

  const winner = getWinner(player1Stats, player2Stats);
  const isTie = !isSinglePlayer && player1Stats.score === player2Stats.score;
  const isPlayer1Winner = winner?.name === player1Stats.name;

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
      <GameResultsContent
        difficulty={difficulty}
        isPlayer1Winner={isPlayer1Winner}
        isSinglePlayer={isSinglePlayer}
        isTie={isTie}
        onChangeDifficulty={onChangeDifficulty}
        onGoHome={onGoHome}
        onPlayAgain={onPlayAgain}
        player1Stats={player1Stats}
        player2Stats={player2Stats}
        shouldShowDemoProgressInvite={shouldShowDemoProgressInvite}
        demoInviteAge={demoInviteAge}
        onDemoInviteAccept={() => {
          void onDemoInviteAccept();
        }}
        onDemoInviteDismiss={onDemoInviteDismiss}
        winnerName={winner?.name}
        t={t}
      />
    </div>
  );
};

export default GameResults;
