import type { ReactNode } from 'react';

import PlayerProfile from '../PlayerProfile';
import GameModeSelect from '../GameModeSelect';
import WelcomeScreen from '../WelcomeScreen';
import UnifiedDifficultySelect from '../UnifiedDifficultySelect';

import type { DifficultyLevel, GameModeId } from '@/data/contentTemplates';
import type { PlayerProfile as PlayerProfileType } from '@/hooks/usePlayerProfile';

export interface ProfileRoutesProps {
  // profile
  profiles: PlayerProfileType[];
  avatars: string[];
  onCreateProfile: (name: string, avatar: string, age?: number, dob?: string) => void | Promise<void>;
  onSelectProfile: (profile: PlayerProfileType) => void;
  onContinueAsGuest: () => void;
  onBackFromProfile: () => void;
  onPickLanguage?: () => void;

  // mode select + welcome
  currentProfileName: string;
  currentProfileAvatar?: string;
  onSelectGameMode: (mode: GameModeId) => void;
  onSwitchProfile: () => void;
  onShowLeaderboard: () => void;
  onShowSkills?: () => void;
  onAdminAccess: () => void;

  // welcome
  onStartGame: (p1: string, p2: string | null, singlePlayer: boolean) => void;
  multiplayerEnabled: boolean;

  // difficulty
  currentGameMode: GameModeId;
  player1Name: string;
  player2Name: string;
  isSinglePlayer: boolean;
  unlockedLevels: Record<DifficultyLevel, boolean>;
  onSelectDifficulty: (difficulty: DifficultyLevel) => void;
  onBackToModeSelect: () => void;
}

export function ProfileRoutes(props: ProfileRoutesProps): {
  profile: ReactNode;
  modeSelect: ReactNode;
  welcome: ReactNode;
  difficulty: ReactNode;
} {
  const {
    profiles,
    avatars,
    onCreateProfile,
    onSelectProfile,
    onContinueAsGuest,
    onBackFromProfile,
    onPickLanguage,

    currentProfileName,
    currentProfileAvatar,
    onSelectGameMode,
    onSwitchProfile,
    onShowLeaderboard,
    onShowSkills,
    onAdminAccess,

    onStartGame,
    multiplayerEnabled,

    currentGameMode,
    player1Name,
    player2Name,
    isSinglePlayer,
    unlockedLevels,
    onSelectDifficulty,
    onBackToModeSelect,
  } = props;

  return {
    profile: (
      <PlayerProfile
        profiles={profiles}
        avatars={avatars}
        onCreateProfile={onCreateProfile}
        onSelectProfile={onSelectProfile}
        onContinueAsGuest={onContinueAsGuest}
        onBack={onBackFromProfile}
        onPickLanguage={onPickLanguage}
      />
    ),

    modeSelect: (
      <GameModeSelect
        playerName={currentProfileName}
        playerAvatar={currentProfileAvatar}
        onSelectMode={onSelectGameMode}
        onSwitchProfile={onSwitchProfile}
        onShowLeaderboard={onShowLeaderboard}
        onShowSkills={onShowSkills}
        onAdminAccess={onAdminAccess}
      />
    ),

    welcome: (
      <WelcomeScreen
        onStartGame={onStartGame}
        multiplayerEnabled={multiplayerEnabled}
        playerName={currentProfileName}
        playerAvatar={currentProfileAvatar}
        onShowLeaderboard={onShowLeaderboard}
      />
    ),

    difficulty: (
      <UnifiedDifficultySelect
        gameMode={currentGameMode}
        playerName={player1Name}
        player2Name={player2Name}
        isSinglePlayer={isSinglePlayer}
        onSelectDifficulty={onSelectDifficulty}
        onBack={onBackToModeSelect}
        unlockedLevels={unlockedLevels}
      />
    ),
  };
}
