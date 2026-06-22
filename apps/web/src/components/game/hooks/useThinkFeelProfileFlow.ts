import { useCallback, useEffect, useState } from 'react';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import type { PlayerProfile } from '@/hooks/usePlayerProfile';
import { THINK_FEEL_GAME_CONSTANTS } from '../thinkFeelGame.constants';
import type { GamePhaseShell } from '../ThinkFeelGameShell';

interface PlayerProfileFlowApi {
  createProfile: (name: string, avatar: string, age?: number, dob?: string) => Promise<PlayerProfile | void>;
  selectProfile: (profile: PlayerProfile) => void;
  ensureDemoProfile: (role: 'kid' | 'teacher') => Promise<PlayerProfile | null | undefined>;
}

interface UseThinkFeelProfileFlowProps {
  currentProfile: PlayerProfile | null;
  userId?: string;
  gamePhase: GamePhaseShell;
  setGamePhase: (phase: GamePhaseShell) => void;
  setPlayer1Name: (name: string) => void;
  playerProfile: PlayerProfileFlowApi;
}

interface UseThinkFeelProfileFlowResult {
  profileId: string;
  shouldSkipFirstSessionGuard: boolean;
  handleCreateProfile: (name: string, avatar: string, age?: number, dob?: string) => Promise<void>;
  handleSelectProfile: (profile: PlayerProfile) => void;
  handleContinueAsGuest: () => void;
}

function readStorageValue(key: string): string | null {
  try {
    return browserStorage.getItem(key);
  } catch {
    return null;
  }
}

function clearStorageValue(key: string): void {
  try {
    browserStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function readDemoRole(): string | null {
  const raw = readStorageValue(THINK_FEEL_GAME_CONSTANTS.demoMetadataKey);
  if (!raw) return null;
  try {
    return (JSON.parse(raw) as { role?: string }).role ?? null;
  } catch {
    return null;
  }
}

/**
 * Resolves the active profile identifier for gameplay and analytics.
 */
export function resolveThinkFeelProfileId(profileId?: string, userId?: string): string {
  if (profileId) return profileId;
  if (userId) return userId;

  const raw = readStorageValue(THINK_FEEL_GAME_CONSTANTS.defaultLocalProfileKey);
  if (!raw) return THINK_FEEL_GAME_CONSTANTS.defaultGuestProfileId;

  try {
    return (JSON.parse(raw) as { id?: string }).id ?? THINK_FEEL_GAME_CONSTANTS.defaultGuestProfileId;
  } catch {
    return THINK_FEEL_GAME_CONSTANTS.defaultGuestProfileId;
  }
}

/**
 * Encapsulates profile CRUD, demo continuation, and guest routing concerns.
 */
export function useThinkFeelProfileFlow({
  currentProfile,
  userId,
  gamePhase,
  setGamePhase,
  setPlayer1Name,
  playerProfile,
}: UseThinkFeelProfileFlowProps): UseThinkFeelProfileFlowResult {
  const [shouldSkipFirstSessionGuard, setShouldSkipFirstSessionGuard] = useState(false);
  const profileId = resolveThinkFeelProfileId(currentProfile?.id, userId);

  useEffect(() => {
    const shouldContinue = readStorageValue(THINK_FEEL_GAME_CONSTANTS.demoContinueToModesKey) === 'true';
    if (!shouldContinue || !currentProfile?.id || gamePhase !== 'profile') return;

    setShouldSkipFirstSessionGuard(true);
    clearStorageValue(THINK_FEEL_GAME_CONSTANTS.demoContinueToModesKey);
    setGamePhase('mode-select');
  }, [currentProfile?.id, gamePhase, setGamePhase]);

  const handleCreateProfile = useCallback(async (name: string, avatar: string, age?: number, dob?: string) => {
    try {
      await playerProfile.createProfile(name, avatar, typeof age === 'number' ? age : undefined, dob);
      setPlayer1Name(name);
      setGamePhase('mode-select');
    } catch (error) {
      console.warn('[handleCreateProfile] failed', error);
    }
  }, [playerProfile, setGamePhase, setPlayer1Name]);

  const handleSelectProfile = useCallback((profile: PlayerProfile) => {
    playerProfile.selectProfile(profile);
    setPlayer1Name(profile.name);
    setGamePhase('mode-select');
  }, [playerProfile, setGamePhase, setPlayer1Name]);

  const handleContinueAsGuest = useCallback(() => {
    if (readDemoRole() !== 'kid') {
      setPlayer1Name(THINK_FEEL_GAME_CONSTANTS.defaultGuestPlayerName);
      setGamePhase('mode-select');
      return;
    }

    void playerProfile.ensureDemoProfile('kid').then((profile) => {
      if (profile) {
        playerProfile.selectProfile(profile);
        setPlayer1Name(profile.name);
      } else {
        setPlayer1Name(THINK_FEEL_GAME_CONSTANTS.defaultGuestPlayerName);
      }
      setGamePhase('mode-select');
    });
  }, [playerProfile, setGamePhase, setPlayer1Name]);

  return {
    profileId,
    shouldSkipFirstSessionGuard,
    handleCreateProfile,
    handleSelectProfile,
    handleContinueAsGuest,
  };
}

