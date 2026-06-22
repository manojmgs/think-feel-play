/**
 * FocusArenaRoute — Route wrapper for the Focus Arena module.
 * Follows the same pattern as LogicDetectivesRoute / LanguageBeeRoute.
 */
import FocusArenaShell from '@/components/game/focus-arena/ui/FocusArenaShell';

interface FocusArenaRouteProps {
  playerName: string;
  playerAge?: number;
  profileId?: string;
  onExit: () => void;
}

export function FocusArenaRoute({ playerName, playerAge, profileId, onExit }: FocusArenaRouteProps) {
  return (
    <FocusArenaShell
      playerName={playerName}
      playerAge={playerAge}
      profileId={profileId}
      onQuit={onExit}
      onComplete={() => { onExit(); }}
    />
  );
}

