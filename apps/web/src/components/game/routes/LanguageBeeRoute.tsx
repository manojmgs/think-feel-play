/**
 * LanguageBeeRoute - Route wrapper for LanguageBee module
 *
 * Integrates LanguageBee into the main game system
 * Provides profile context and handles navigation back to mode select
 */

import { LanguageBee } from '@/components/game/languagebee';
import { useLanguage } from '@/contexts/LanguageContext';

interface LanguageBeeRouteProps {
  profileId: string;
  childName: string;
  ageBand: '3-5' | '6-7' | '8-10' | '11-13' | '14-18';
  onExit: () => void;
}

export function LanguageBeeRoute({
  profileId,
  childName,
  ageBand,
  onExit,
}: LanguageBeeRouteProps) {
  const { language } = useLanguage();

  return (
    <LanguageBee
      profileId={profileId}
      childName={childName}
      ageBand={ageBand}
      onExit={onExit}
      uiLang={language}
    />
  );
}
