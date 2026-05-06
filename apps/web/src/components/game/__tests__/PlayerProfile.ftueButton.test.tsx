// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const navigateMock = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key }),
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({
    user: { role: 'anonymous', userType: 'player' },
    isAuthenticated: false,
  }),
}));

vi.mock('@/services/parent/parentPinService', () => ({
  isParentPinSet: () => false,
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn(),
}));

vi.mock('./FloatingElements', () => ({
  default: () => null,
}));

vi.mock('@/components/ftue/GuestDemoFlow', () => ({
  GuestDemoFlow: () => null,
}));

vi.mock('@/components/parent/ParentPinPromptDialog', () => ({
  ParentPinPromptDialog: () => null,
}));

import PlayerProfile from '../PlayerProfile';

describe('PlayerProfile FTUE entry', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    window.localStorage.clear();
    window.localStorage.setItem('pequemente_demo_metadata', JSON.stringify({ isDemo: true, role: 'kid' }));
  });

  it('routes demo users to the explicit FTUE replay path', () => {
    render(
      <PlayerProfile
        profiles={[{ id: '1', name: 'Demo Kid', avatar: '🦁', createdAt: new Date().toISOString(), deviceId: 'device-1' }]}
        avatars={['🦁', '🦊']}
        onCreateProfile={vi.fn()}
        onSelectProfile={vi.fn()}
        onContinueAsGuest={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /complete ftue setup/i }));

    expect(navigateMock).toHaveBeenCalledWith('/ftue?reentry=demo', { replace: true });
  });

  it('opens the language selector when the profile screen language button is tapped', () => {
    const onPickLanguage = vi.fn();

    render(
      <PlayerProfile
        profiles={[]}
        avatars={['🦁', '🦊']}
        onCreateProfile={vi.fn()}
        onSelectProfile={vi.fn()}
        onContinueAsGuest={vi.fn()}
        onPickLanguage={onPickLanguage}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /common\.changeLanguage/i }));

    expect(onPickLanguage).toHaveBeenCalledTimes(1);
    expect(navigateMock).not.toHaveBeenCalled();
  });
});

