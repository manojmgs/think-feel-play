import type { ReactNode } from 'react';
import { SessionPauseScreen } from './SessionPauseScreen';
import type { PlayerProfile } from '@/hooks/usePlayerProfile';

interface RenderThinkFeelGuardViewProps {
  currentProfile: PlayerProfile | null;
  player1Name: string;
  sessionPaused: boolean;
  onUpgrade: () => void;
}

/**
 * Renders high-priority guard screens before the main game shell.
 *
 * The scripted first-session flow (regulation + reflection questions) has been
 * removed: a child goes straight to the main play screen after selecting their
 * profile. The only remaining guard is the session-window pause screen.
 */
export function renderThinkFeelGuardView({
  currentProfile,
  player1Name,
  sessionPaused,
  onUpgrade,
}: RenderThinkFeelGuardViewProps): ReactNode | null {
  if (!sessionPaused) return null;

  return (
    <SessionPauseScreen
      childName={currentProfile?.name || player1Name}
      onUpgrade={onUpgrade}
    />
  );
}

  return (
    <SessionPauseScreen
      childName={currentProfile?.name || player1Name}
      onUpgrade={onUpgrade}
    />
  );
}

