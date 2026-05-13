import { Button } from '@/components/ui/button';
import { DemoProgressInvite } from '@/components/ftue/DemoProgressInvite';

import { SKILL_LABELS } from './GameResults.constants';
import type {
  ActionButtonsProps,
  DifficultyBadgeProps,
  EncouragementPanelProps,
  GameResultsContentProps,
  ResultAnnouncementProps,
  ScoreCardProps,
  SkillBreakdownProps,
} from './GameResults.types';
import type { PlayerStats } from '../domain/thinkFeelTypes';

function SkillBreakdown({ skills }: SkillBreakdownProps) {
  return (
    <div className="mt-4 space-y-2 text-left">
      {Object.entries(skills).map(([skill, count]) => {
        if (count <= 0) {
          return null;
        }

        return (
          <div key={skill} className="flex justify-between text-sm">
            <span>{SKILL_LABELS[skill as keyof typeof SKILL_LABELS]}</span>
            <span className="font-bold">+{count}</span>
          </div>
        );
      })}
    </div>
  );
}

function ScoreCard({
  player,
  icon,
  accentClassName,
  containerClassName,
  isWinner = false,
  t,
}: ScoreCardProps) {
  const winnerClassName = isWinner ? ' ring-4 ring-warning' : '';

  return (
    <div className={`${containerClassName}${winnerClassName}`}>
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className={`text-kid-lg font-black ${accentClassName}`}>{player.name}</h3>
      <p className="text-kid-2xl font-black text-foreground">
        {player.score} {t('game.points')}
      </p>
      <p className="text-kid-sm text-muted-foreground">
        {player.correctAnswers} {t('game.correctAnswers')}
      </p>
      <SkillBreakdown skills={player.skills} />
    </div>
  );
}

function ResultAnnouncement({
  isSinglePlayer,
  isTie,
  isPlayer1Winner,
  player1Name,
  player1Score,
  winnerName,
  t,
}: ResultAnnouncementProps) {
  if (isSinglePlayer) {
    return (
      <>
        <span className="text-7xl emoji-bounce inline-block">🌟</span>
        <h2 className="text-kid-2xl md:text-kid-3xl font-black text-foreground mt-4">
          {t('game.greatJob')}, {player1Name}!
        </h2>
        <p className="text-kid-lg text-muted-foreground">
          {t('game.youScored')} <span className="font-black text-player1">{player1Score}</span>{' '}
          {t('game.points')}
        </p>
      </>
    );
  }

  if (isTie) {
    return (
      <>
        <span className="text-7xl emoji-bounce inline-block">🤝</span>
        <h2 className="text-kid-2xl md:text-kid-3xl font-black text-foreground mt-4">
          {t('game.itsATie')}
        </h2>
        <p className="text-kid-lg text-muted-foreground">{t('game.bothPlayersAmazing')}</p>
      </>
    );
  }

  return (
    <>
      <span className="text-7xl emoji-bounce inline-block">🏆</span>
      <h2 className="text-kid-2xl md:text-kid-3xl font-black mt-4">
        <span className={isPlayer1Winner ? 'text-player1' : 'text-player2'}>{winnerName}</span>{' '}
        {t('game.wins')}
      </h2>
      <p className="text-kid-lg text-muted-foreground">{t('game.amazingThinkingChampion')}</p>
    </>
  );
}

function SinglePlayerResults({ player, t }: { player: PlayerStats; t: ScoreCardProps['t'] }) {
  return (
    <div className="mb-8">
      <ScoreCard
        player={player}
        icon="🦁"
        accentClassName="text-player1"
        containerClassName="p-6 rounded-3xl border-4 border-player1/30 bg-player1/5 max-w-md mx-auto"
        t={t}
      />
    </div>
  );
}

function MultiplayerResults({
  player1Stats,
  player2Stats,
  winnerName,
  t,
}: {
  player1Stats: PlayerStats;
  player2Stats: PlayerStats;
  winnerName?: string;
  t: ScoreCardProps['t'];
}) {
  const players = [
    {
      player: player1Stats,
      icon: '🦁',
      accentClassName: 'text-player1',
      containerClassName: 'p-6 rounded-3xl border-4 border-player1/30 bg-player1/5',
    },
    {
      player: player2Stats,
      icon: '🦊',
      accentClassName: 'text-player2',
      containerClassName: 'p-6 rounded-3xl border-4 border-player2/30 bg-player2/5',
    },
  ] as const;

  return (
    <div className="grid md:grid-cols-2 gap-6 mb-8">
      {players.map(({ player, icon, accentClassName, containerClassName }) => (
        <ScoreCard
          key={player.name}
          player={player}
          icon={icon}
          accentClassName={accentClassName}
          containerClassName={containerClassName}
          isWinner={winnerName === player.name}
          t={t}
        />
      ))}
    </div>
  );
}

function DifficultyBadge({ difficulty, t }: DifficultyBadgeProps) {
  const badgeClassName =
    difficulty === 'easy'
      ? 'bg-success/20 text-success'
      : difficulty === 'medium'
        ? 'bg-warning/20 text-warning-foreground'
        : 'bg-primary/20 text-primary';

  const badgeLabel =
    difficulty === 'easy'
      ? '🌱 ' + t('game.beginner')
      : difficulty === 'medium'
        ? '⭐ ' + t('game.smart')
        : '🏆 ' + t('game.master');

  return (
    <div className="mb-8">
      <span className={`inline-block px-6 py-2 rounded-full font-bold text-kid-sm ${badgeClassName}`}>
        {badgeLabel} {t('game.thinkerLevel')}
      </span>
    </div>
  );
}

function EncouragementPanel({ isSinglePlayer, t }: EncouragementPanelProps) {
  const encouragementBody = isSinglePlayer
    ? t('game.keepPlaying') || 'Keep playing and learning!'
    : t('game.encourageLine2');

  return (
    <div className="bg-muted/50 rounded-3xl p-6 mb-8">
      <p className="text-kid-lg font-bold text-foreground">
        🌈 {isSinglePlayer ? t('game.greatJob') + '!' : t('game.greatJobBoth')}
      </p>
      <p className="text-kid-base text-muted-foreground mt-2">
        {t('game.encourageLine1')} {encouragementBody}
      </p>
    </div>
  );
}

function ActionButtons({ onPlayAgain, onChangeDifficulty, onGoHome, t }: ActionButtonsProps) {
  return (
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
      <Button onClick={onGoHome} variant="outline" className="py-6 text-kid-base rounded-2xl border-4">
        🏠 {t('common.home')}
      </Button>
    </div>
  );
}

function DemoInviteSection({
  shouldShowDemoProgressInvite,
  age,
  onAccept,
  onDismiss,
}: {
  shouldShowDemoProgressInvite: boolean;
  age?: number;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  if (!shouldShowDemoProgressInvite) {
    return null;
  }

  return (
    <div className="mb-8">
      <DemoProgressInvite age={age} onAccept={onAccept} onDismiss={onDismiss} />
    </div>
  );
}

export default function GameResultsContent({
  difficulty,
  isPlayer1Winner,
  isSinglePlayer,
  isTie,
  onChangeDifficulty,
  onGoHome,
  onPlayAgain,
  player1Stats,
  player2Stats,
  shouldShowDemoProgressInvite,
  demoInviteAge,
  onDemoInviteAccept,
  onDemoInviteDismiss,
  winnerName,
  t,
}: GameResultsContentProps) {
  return (
    <div className="game-card max-w-3xl w-full text-center slide-up">
      <div className="mb-8">
        <ResultAnnouncement
          isSinglePlayer={isSinglePlayer}
          isTie={isTie}
          isPlayer1Winner={isPlayer1Winner}
          player1Name={player1Stats.name}
          player1Score={player1Stats.score}
          winnerName={winnerName}
          t={t}
        />
      </div>

      {isSinglePlayer ? (
        <SinglePlayerResults player={player1Stats} t={t} />
      ) : (
        <MultiplayerResults
          player1Stats={player1Stats}
          player2Stats={player2Stats}
          winnerName={winnerName}
          t={t}
        />
      )}

      <DifficultyBadge difficulty={difficulty} t={t} />
      <EncouragementPanel isSinglePlayer={isSinglePlayer} t={t} />
      <DemoInviteSection
        shouldShowDemoProgressInvite={shouldShowDemoProgressInvite}
        age={demoInviteAge}
        onAccept={onDemoInviteAccept}
        onDismiss={onDemoInviteDismiss}
      />
      <ActionButtons
        onPlayAgain={onPlayAgain}
        onChangeDifficulty={onChangeDifficulty}
        onGoHome={onGoHome}
        t={t}
      />
    </div>
  );
}

