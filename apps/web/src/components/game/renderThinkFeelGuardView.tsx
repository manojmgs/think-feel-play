import type { ReactNode } from 'react';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { resolveAgeGroup } from '@/components/game/_platform/types/ageBands';
import { ChildFirstSessionFlow, type SessionSummary } from './ChildFirstSessionFlow';
import { SessionPauseScreen } from './SessionPauseScreen';
import { buildFirstSessionDoneKey } from './thinkFeelGame.constants';
import type { PlayerProfile } from '@/hooks/usePlayerProfile';
import type { SupportedLanguage } from '@/contexts/i18n';
import type { GamePhaseShell } from './ThinkFeelGameShell';

interface RenderThinkFeelGuardViewProps {
  currentProfile: PlayerProfile | null;
  language: SupportedLanguage;
  player1Name: string;
  sessionPaused: boolean;
  shouldSkipFirstSessionGuard: boolean;
  setGamePhase: (phase: GamePhaseShell) => void;
  onUpgrade: () => void;
}

function hasCompletedFirstSession(profileId?: string): boolean {
  try {
    return browserStorage.getItem(buildFirstSessionDoneKey(profileId)) === 'true';
  } catch {
    return true;
  }
}

function markFirstSessionCompleted(profileId?: string): void {
  try {
    browserStorage.setItem(buildFirstSessionDoneKey(profileId), 'true');
  } catch {
    // ignore
  }
}

/**
 * Renders high-priority guard screens before the main game shell.
 */
export function renderThinkFeelGuardView({
  currentProfile,
  language,
  player1Name,
  sessionPaused,
  shouldSkipFirstSessionGuard,
  setGamePhase,
  onUpgrade,
}: RenderThinkFeelGuardViewProps): ReactNode | null {
  if (currentProfile && !shouldSkipFirstSessionGuard && !hasCompletedFirstSession(currentProfile.id)) {
    const handleFirstSessionComplete = (_summary: SessionSummary) => {
      markFirstSessionCompleted(currentProfile.id);
      setGamePhase('mode-select');
    };

    return (
      <ChildFirstSessionFlow
        childProfile={{
          id: currentProfile.id,
          name: currentProfile.name,
          nickname: currentProfile.name,
          age: currentProfile.age,
          ageGroup: resolveAgeGroup(currentProfile.age ?? 8),
          preferredLanguage: language,
          sessionCount: 0,
        }}
        onSessionComplete={handleFirstSessionComplete}
      />
    );
  }

  if (!sessionPaused) return null;

  return (
    <SessionPauseScreen
      childName={currentProfile?.name || player1Name}
      onUpgrade={onUpgrade}
    />
  );
}

