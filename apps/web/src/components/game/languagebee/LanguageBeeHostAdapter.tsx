import type { GameModuleProps } from '@/components/game/_platform/registry/ModuleManifest';
import { resolveAgeGroup } from '@/components/game/_platform/types/ageBands';
import { LanguageBee } from './LanguageBee';

export function LanguageBeeHostAdapter({
  playerName,
  playerAge,
  profileId,
  onQuit,
}: GameModuleProps) {
  if (!profileId || typeof playerAge !== 'number' || !Number.isFinite(playerAge)) {
    return <p role="alert">LanguageBee needs a learner profile and age to start.</p>;
  }

  return (
    <LanguageBee
      profileId={profileId}
      childName={playerName}
      ageBand={resolveAgeGroup(playerAge)}
      onExit={onQuit}
    />
  );
}
