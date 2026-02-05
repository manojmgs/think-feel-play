/**
 * LanguageBeeRoute - Route wrapper for LanguageBee module
 *
 * Integrates LanguageBee into the main game system
 * Provides profile context and handles navigation back to mode select
 */

import { LanguageBee } from '@/components/game/languagebee';

interface LanguageBeeRouteProps {
  profileId: string;
  childName: string;
  ageBand: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  onExit: () => void;
}

export function LanguageBeeRoute({
  profileId,
  childName,
  ageBand,
  onExit,
}: LanguageBeeRouteProps) {
  return (
    <LanguageBee
      profileId={profileId}
      childName={childName}
      ageBand={ageBand}
      onExit={onExit}
    />
  );
}
