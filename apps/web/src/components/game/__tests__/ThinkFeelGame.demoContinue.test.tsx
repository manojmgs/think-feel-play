// @vitest-environment jsdom

import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const usePlayerProfileMock = vi.fn();
const useAuthMock = vi.fn();
const useLanguageMock = vi.fn();
const useSoundEffectsMock = vi.fn();
const useGameSetupMock = vi.fn();
const usePlaytimeTrackerMock = vi.fn();
const useSessionSyncLifecycleMock = vi.fn();
const useGameSessionSaverMock = vi.fn();
const useSessionEngineSyncMock = vi.fn();
const useFreeSessionTimeoutMock = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => useLanguageMock(),
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => useAuthMock(),
}));

vi.mock('@/hooks/usePlayerProfile', () => ({
  usePlayerProfile: () => usePlayerProfileMock(),
}));

vi.mock('@/hooks/useSoundEffects', () => ({
  useSoundEffects: () => useSoundEffectsMock(),
}));

vi.mock('../hooks/useGameSetup', () => ({
  useGameSetup: () => useGameSetupMock(),
}));

vi.mock('../hooks/usePlaytimeTracker', () => ({
  usePlaytimeTracker: () => usePlaytimeTrackerMock(),
}));

vi.mock('../hooks/useSessionSyncLifecycle', () => ({
  useSessionSyncLifecycle: () => useSessionSyncLifecycleMock(),
}));

vi.mock('../hooks/useGameSessionSaver', () => ({
  useGameSessionSaver: () => useGameSessionSaverMock(),
}));

vi.mock('@/hooks/useSessionEngineSync', () => ({
  useSessionEngineSync: () => useSessionEngineSyncMock(),
}));

vi.mock('@/hooks/useFreeSessionTimeout', () => ({
  useFreeSessionTimeout: () => useFreeSessionTimeoutMock(),
}));

vi.mock('../routes/ProfileRoutes', () => ({
  ProfileRoutes: () => ({
    profile: <div data-testid="profile-route" />,
    modeSelect: <div data-testid="mode-select-route" />,
    welcome: <div data-testid="welcome-route" />,
    difficulty: <div data-testid="difficulty-route" />,
  }),
}));

vi.mock('../ThinkFeelGameShell', () => ({
  default: ({ gamePhase, profile, modeSelect }: { gamePhase: string; profile: React.ReactNode; modeSelect: React.ReactNode }) => (
    <div>
      <div data-testid="phase">{gamePhase}</div>
      {gamePhase === 'profile' ? profile : null}
      {gamePhase === 'mode-select' ? modeSelect : null}
    </div>
  ),
}));

vi.mock('../LanguageSwitcherFloat', () => ({ LanguageSwitcherFloat: () => null }));
vi.mock('../_platform/chrome/GameTopBar', () => ({ GameTopBar: () => null }));
vi.mock('../ScoreBoard', () => ({ default: () => null }));
vi.mock('../Leaderboard', () => ({ default: () => null }));
vi.mock('../SkillAnalysis', () => ({ default: () => null }));
vi.mock('../LanguageSelector', () => ({ default: () => null }));
vi.mock('../ComingSoonCard', () => ({ default: () => null }));
vi.mock('../PuzzleCompletionReflection', () => ({ PuzzleCompletionReflection: () => null }));
vi.mock('../routes/ThinkFeelRoutes', () => ({ ThinkFeelRoutes: () => ({ playing: null, consequencePlaying: null, review: null, results: null, scenarioPlaying: null }) }));
vi.mock('../routes/SudokuRoutes', () => ({ SudokuRoutes: () => ({ sudokuPlaying: null, sudokuResults: null }) }));
vi.mock('../routes/MiniGameRoutes', () => ({ MiniGameRoutes: () => ({ yogaPlaying: null, clockPlaying: null, hanoi: null, santaDelivery: null }) }));
vi.mock('../routes/LanguageBeeRoute', () => ({ LanguageBeeRoute: () => null }));
vi.mock('../routes/LogicDetectivesRoute', () => ({ LogicDetectivesRoute: () => null }));
vi.mock('../routes/CreativeLabRoute', () => ({ CreativeLabRoute: () => null }));
vi.mock('../routes/FocusArenaRoute', () => ({ FocusArenaRoute: () => null }));

import ThinkFeelGame from '../ThinkFeelGame';

describe('ThinkFeelGame demo FTUE continuation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useLanguageMock.mockReturnValue({ language: 'en', t: (key: string) => key });
    useAuthMock.mockReturnValue({ user: { id: 'u1', role: 'anonymous', userType: 'player', subscriptionStatus: 'inactive' } });
    usePlayerProfileMock.mockReturnValue({
      currentProfile: { id: 'demo_kid_1', name: 'Demo Kid', age: 6, avatar: '🧒' },
      profiles: [{ id: 'demo_kid_1', name: 'Demo Kid', age: 6, avatar: '🧒' }],
      avatars: ['🧒'],
      sessions: [],
      ftueRequired: false,
      profilesHydrated: true,
      ensureDemoProfile: vi.fn(),
      selectProfile: vi.fn(),
      createProfile: vi.fn(),
      updateProfile: vi.fn(),
      deleteProfile: vi.fn(),
      deleteProfileById: vi.fn(),
      syncProfilesWithServer: vi.fn(),
      saveGameSession: vi.fn(),
      getSkillAnalysis: vi.fn(),
      getLeaderboard: vi.fn(),
      setCurrentProfile: vi.fn(),
    });
    useSoundEffectsMock.mockReturnValue({
      playCorrect: vi.fn(),
      playWrong: vi.fn(),
      playVictory: vi.fn(),
      playGameStart: vi.fn(),
      toggleSound: vi.fn(),
      soundEnabled: true,
    });
    useGameSetupMock.mockReturnValue({
      handleSelectDifficulty: vi.fn(),
      handleStartByAge: vi.fn(),
    });
    usePlaytimeTrackerMock.mockReturnValue(undefined);
    useSessionSyncLifecycleMock.mockReturnValue(undefined);
    useGameSessionSaverMock.mockReturnValue({ saveThinkFeelSession: vi.fn() });
    useSessionEngineSyncMock.mockReturnValue({ onAnswer: vi.fn() });
    useFreeSessionTimeoutMock.mockReturnValue(undefined);
  });

  it('advances to mode select when a demo-kid FTUE completion flag is present', async () => {
    window.localStorage.setItem('pequemente_demo_continue_to_modes', 'true');

    render(
      <MemoryRouter>
        <ThinkFeelGame />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('phase').textContent).toBe('mode-select');
    });

    expect(window.localStorage.getItem('pequemente_demo_continue_to_modes')).toBeNull();
  });
});

