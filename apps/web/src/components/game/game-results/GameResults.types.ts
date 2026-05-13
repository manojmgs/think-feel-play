import type { PlayerStats } from '../domain/thinkFeelTypes';

export type GameResultsDifficulty = 'easy' | 'medium' | 'hard';
export type TranslateFn = (key: string) => string;

export interface GameResultsProps {
  player1Stats: PlayerStats;
  player2Stats: PlayerStats;
  difficulty: GameResultsDifficulty;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  onGoHome: () => void;
  isSinglePlayer: boolean;
}

export type ResultAnnouncementProps = {
  isSinglePlayer: boolean;
  isTie: boolean;
  isPlayer1Winner: boolean;
  player1Name: string;
  player1Score: number;
  winnerName?: string;
  t: TranslateFn;
};

export type SkillBreakdownProps = {
  skills: PlayerStats['skills'];
};

export type ScoreCardProps = {
  player: PlayerStats;
  icon: string;
  accentClassName: string;
  containerClassName: string;
  isWinner?: boolean;
  t: TranslateFn;
};

export type DifficultyBadgeProps = {
  difficulty: GameResultsDifficulty;
  t: TranslateFn;
};

export type EncouragementPanelProps = {
  isSinglePlayer: boolean;
  t: TranslateFn;
};

export type ActionButtonsProps = Pick<
  GameResultsProps,
  'onPlayAgain' | 'onChangeDifficulty' | 'onGoHome'
> & {
  t: TranslateFn;
};

export type GameResultsContentProps = {
  difficulty: GameResultsDifficulty;
  isPlayer1Winner: boolean;
  isSinglePlayer: boolean;
  isTie: boolean;
  onChangeDifficulty: () => void;
  onGoHome: () => void;
  onPlayAgain: () => void;
  player1Stats: PlayerStats;
  player2Stats: PlayerStats;
  shouldShowDemoProgressInvite: boolean;
  demoInviteAge?: number;
  onDemoInviteAccept: () => void;
  onDemoInviteDismiss: () => void;
  winnerName?: string;
  t: TranslateFn;
};

