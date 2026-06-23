// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const navigateMock = vi.fn();
let authState = {
  user: { role: 'anonymous', userType: 'player' },
  isAuthenticated: false,
};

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
  useAuth: () => authState,
}));

vi.mock('@/services/parent/parentPinService', () => ({
  isParentPinSet: () => false,
  PARENT_PIN_STATUS_CHANGED_EVENT: 'pequemente:parent-pin-status-changed',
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

// Stub ftueState so startKidFtueFromDemo resolves without IndexedDB
vi.mock('@/components/ftue/ftueState', async () => {
  const actual = await vi.importActual<typeof import('@/components/ftue/ftueState')>('@/components/ftue/ftueState');
  return {
    ...actual,
    startKidFtueFromDemo: vi.fn(async () => undefined),
  };
});

import PlayerProfile from '../PlayerProfile';

describe('PlayerProfile FTUE entry', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    authState = {
      user: { role: 'anonymous', userType: 'player' },
      isAuthenticated: false,
    };
    window.localStorage.clear();
    // Schema v2 field: originalRole is immutable
    window.localStorage.setItem('pequemente_demo_metadata', JSON.stringify({ isDemo: true, role: 'kid', originalRole: 'kid' }));
  });

  it('routes demo kid users to /ftue to start real onboarding', async () => {
    render(
      <PlayerProfile
        profiles={[{ id: '1', name: 'Demo Kid', avatar: '🦁', createdAt: new Date().toISOString(), deviceId: 'device-1' }]}
        onSelectProfile={vi.fn()}
        onContinueAsGuest={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /complete ftue setup/i }));

    // Give async handler time to resolve
    await new Promise(r => setTimeout(r, 50));

    expect(navigateMock).toHaveBeenCalledWith('/ftue', { replace: true });
  });

  it('opens the language selector when the profile screen language button is tapped', () => {
    const onPickLanguage = vi.fn();

    render(
      <PlayerProfile
        profiles={[]}
        onSelectProfile={vi.fn()}
        onContinueAsGuest={vi.fn()}
        onPickLanguage={onPickLanguage}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /common\.changeLanguage/i }));

    expect(onPickLanguage).toHaveBeenCalledTimes(1);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('labels authenticated profile creation as parent dashboard management', () => {
    authState = {
      user: { role: 'parent', userType: 'parent-admin' },
      isAuthenticated: true,
    };
    window.localStorage.removeItem('pequemente_demo_metadata');

    render(
      <PlayerProfile
        profiles={[{ id: '1', name: 'Ava', avatar: '🦊', createdAt: new Date().toISOString(), deviceId: 'device-1' }]}
        onSelectProfile={vi.fn()}
        onContinueAsGuest={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /common\.manageChildProfiles/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /common\.createNewProfile/i })).toBeNull();
  });
});

