// @vitest-environment jsdom

import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withTestProviders } from '@/test/testProviders';

const navigateMock = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({
    session: { access_token: 'test-token' },
    user: { subscriptionStatus: 'free' },
  }),
}));

vi.mock('../../components/game/regulation/RegulationAnchor', () => {
  const RegulationAnchor = () => React.createElement('div', null, 'regulation anchor');
  return { RegulationAnchor };
});

import { ChildFirstSessionFlow } from '../../components/game/ChildFirstSessionFlow';
import { SessionPauseScreen } from '../../components/game/SessionPauseScreen';

const childProfile = {
  id: 'child-1',
  name: 'Alex',
  nickname: 'Alex',
  age: 8,
  ageGroup: '8-10',
  preferredLanguage: 'en',
  sessionCount: 0,
};

describe('session window wiring', () => {
  beforeEach(() => {
    navigateMock.mockReset();
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({
        unlimited: false,
        minutesUsed: 30,
        limitMinutes: 30,
        limitReached: true,
        minutesRemaining: 0,
      }),
    })));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the pause screen when the session window ends', async () => {
    render(
      withTestProviders(
        React.createElement(ChildFirstSessionFlow, {
          childProfile,
          onSessionComplete: vi.fn(),
        }),
      ),
    );

    await waitFor(() => {
      expect(screen.getByText(/great thinking today/i)).toBeTruthy();
    });

    expect(screen.getByText(/playtime for today/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /see upgrade options/i })).toBeTruthy();
  });

  it('keeps the pause screen child-friendly', () => {
    render(
      withTestProviders(
        React.createElement(SessionPauseScreen, { childName: 'Alex', onUpgrade: vi.fn() }),
      ),
    );

    expect(screen.queryByText(/wrong/i)).toBeNull();
    expect(screen.queryByText(/failed/i)).toBeNull();
    expect(screen.queryByText(/blocked/i)).toBeNull();
  });

  it('invokes the upgrade action from the pause screen', () => {
    const onUpgrade = vi.fn();

    render(
      withTestProviders(
        React.createElement(SessionPauseScreen, { childName: 'Alex', onUpgrade }),
      ),
    );

    fireEvent.click(screen.getByRole('button', { name: /see upgrade options/i }));

    expect(onUpgrade).toHaveBeenCalledOnce();
  });
});



