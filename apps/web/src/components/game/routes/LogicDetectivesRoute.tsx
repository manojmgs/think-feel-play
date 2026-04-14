/**
 * LogicDetectivesRoute — Route wrapper for the Logic Detectives module.
 *
 * Bypasses the legacy useGameSetup / ScenarioQuestionsAPI pipeline
 * (which uses incompatible ageBand keys like '8-10' vs the module's '8-12').
 *
 * Wires LogicDetectivesShell directly, same as LanguageBeeRoute / ClockMaster.
 */
import LogicDetectivesShell from '@/components/game/logic-detectives/ui/LogicDetectivesShell';

interface LogicDetectivesRouteProps {
  playerName: string;
  playerAge: number;
  onExit: () => void;
}

export function LogicDetectivesRoute({
  playerName,
  playerAge,
  onExit,
}: LogicDetectivesRouteProps) {
  return (
    <LogicDetectivesShell
      playerName={playerName}
      playerAge={playerAge}
      onQuit={onExit}
      onComplete={() => { onExit(); }}
    />
  );
}

