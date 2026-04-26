/**
 * CreativeLabRoute — Route wrapper for the Creative Lab module.
 * Follows the same pattern as LogicDetectivesRoute / LanguageBeeRoute.
 */
import CreativeLabShell from '@/components/game/creative-lab/ui/CreativeLabShell';

interface CreativeLabRouteProps {
  playerName: string;
  playerAge?: number;
  profileId?: string;
  onExit: () => void;
}

export function CreativeLabRoute({ playerName, playerAge, profileId, onExit }: CreativeLabRouteProps) {
  return (
    <CreativeLabShell
      playerName={playerName}
      playerAge={playerAge}
      profileId={profileId}
      onQuit={onExit}
      onComplete={() => { onExit(); }}
    />
  );
}

