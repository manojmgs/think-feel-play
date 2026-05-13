// @vitest-environment jsdom

import * as React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlayerStats } from '../domain/thinkFeelTypes';

const navigateMock = vi.fn();
const { startParentFtueFromDemoMock, setDismissedMock } = vi.hoisted(() => ({
  startParentFtueFromDemoMock: vi.fn(async () => undefined),
  setDismissedMock: vi.fn(),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    language: 'en',
    t: (key: string) => key,
  }),
}));

vi.mock('@/hooks/useSuccessFeedback', () => ({
  useSuccessFeedback: () => ({
    feedback: null,
    triggerFeedback: vi.fn(),
  }),
}));

vi.mock('../SuccessAnimation', () => ({
  default: () => <div data-testid="success-animation" />,
}));

vi.mock('../FeedbackOverlay', () => ({
  default: () => null,
}));

vi.mock('@/components/ftue/ftueState', async () => {
  const actual = await vi.importActual<typeof import('../../ftue/ftueState')>('../../ftue/ftueState');

  return {
    ...actual,
    readDemoSessionMetadata: () => ({ isDemo: true, role: 'kid', age: 5, language: 'en' }),
    isDemoProgressInviteDismissed: () => false,
    setDemoProgressInviteDismissed: setDismissedMock,
    startParentFtueFromDemo: startParentFtueFromDemoMock,
  };
});

import GameResults from '../GameResults';

const buildStats = (name: string): PlayerStats => ({
  name,
  score: 3,
  correctAnswers: 2,
  skills: {
    EQ_EMOTION_AWARENESS: 0,
    EQ_EMPATHY: 0,
    EQ_RESILIENCE: 0,
    LOGIC_SORTING: 0,
  } as PlayerStats['skills'],
});

describe('GameResults demo progress invite', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    startParentFtueFromDemoMock.mockClear();
    setDismissedMock.mockClear();
  });

  it('shows the kid demo progress invite and routes into parent FTUE when accepted', async () => {
    render(
      <GameResults
        player1Stats={buildStats('Demo Kid')}
        player2Stats={buildStats('Other')}
        difficulty="easy"
        onPlayAgain={vi.fn()}
        onChangeDifficulty={vi.fn()}
        onGoHome={vi.fn()}
        isSinglePlayer={true}
      />,
    );

    expect(screen.getByText('You thought like a real thinker today!')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Bear wants to remember me! 🐻' }));

    await waitFor(() => {
      expect(startParentFtueFromDemoMock).toHaveBeenCalledWith({ language: 'en', age: 5 });
      expect(navigateMock).toHaveBeenCalledWith('/ftue');
    });
  });

  it('dismisses the invite for the current demo session', () => {
    render(
      <GameResults
        player1Stats={buildStats('Demo Kid')}
        player2Stats={buildStats('Other')}
        difficulty="easy"
        onPlayAgain={vi.fn()}
        onChangeDifficulty={vi.fn()}
        onGoHome={vi.fn()}
        isSinglePlayer={true}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Maybe later' }));

    expect(setDismissedMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('You thought like a real thinker today!')).toBeNull();
  });
});


