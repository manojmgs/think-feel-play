// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

const navigateMock = vi.fn();
const { clearExistingAuthenticatedSessionMock } = vi.hoisted(() => ({
  clearExistingAuthenticatedSessionMock: vi.fn(),
}));
let profileState: {
  ftueRequired: boolean;
  ftueCompletionStatus: 'ok' | 'error';
  profiles: Array<{ id: string }>;
  currentProfile: { id: string } | null;
  profilesHydrated: boolean;
  profilesHydrationStatus: 'ok' | 'error';
};
let authState: {
  isAuthenticated: boolean;
  user: { role: string; activeRole?: string; roles?: string[] };
};
let existingAuthSession = false;

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('@/hooks/usePlayerProfile', () => ({
  usePlayerProfile: () => profileState,
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => authState,
}));

vi.mock('@/services/auth/authNavigation', async () => {
  const actual = await vi.importActual('../../services/auth/authNavigation');
  return {
    ...actual,
    hasExistingAuthenticatedSession: () => existingAuthSession,
    clearExistingAuthenticatedSession: clearExistingAuthenticatedSessionMock,
  };
});

vi.mock('@/components/auth/TeacherEntryGuard', () => ({
  default: () => <div data-testid="teacher-entry-guard" />,
}));

vi.mock('@/components/game/ThinkFeelGame', () => ({
  default: () => <div data-testid="think-feel-game" />,
}));

vi.mock('@/components/ui/HydrationLoadingCard', () => ({
  HydrationLoadingCard: ({ title }: { title?: string }) => <div data-testid="loading">{title}</div>,
}));

import Index from '../Index';

describe('Index FTUE routing', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    clearExistingAuthenticatedSessionMock.mockClear();
    window.localStorage.clear();
    profileState = {
      ftueRequired: false,
      ftueCompletionStatus: 'ok',
      profiles: [{ id: '1' }],
      currentProfile: { id: '1' },
      profilesHydrated: true,
      profilesHydrationStatus: 'ok',
    };
    authState = {
      isAuthenticated: false,
      user: { role: 'anonymous' },
    };
    existingAuthSession = false;
  });

  it('redirects FTUE-required users to /ftue', async () => {
    profileState = {
      ftueRequired: true,
      ftueCompletionStatus: 'ok',
      profiles: [],
      currentProfile: null,
      profilesHydrated: true,
      profilesHydrationStatus: 'ok',
    };

    render(<Index />);

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/ftue', { replace: true });
    });
  });

  it('holds on a try-again state for authenticated parents when the FTUE cloud check is unavailable', async () => {
    profileState = {
      ftueRequired: true,
      ftueCompletionStatus: 'error',
      profiles: [],
      currentProfile: null,
      profilesHydrated: true,
      profilesHydrationStatus: 'ok',
    };
    authState = {
      isAuthenticated: true,
      user: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    };

    render(<Index />);

    expect(screen.getByText('We couldn’t reach the server')).toBeTruthy();
    expect(screen.getByText('Try again')).toBeTruthy();
    expect(screen.queryByTestId('think-feel-game')).toBeNull();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('redirects returning authenticated parents into FTUE when completion is still missing', async () => {
    profileState = {
      ftueRequired: true,
      ftueCompletionStatus: 'ok',
      profiles: [],
      currentProfile: null,
      profilesHydrated: true,
      profilesHydrationStatus: 'ok',
    };
    authState = {
      isAuthenticated: true,
      user: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    };
    existingAuthSession = true;

    render(<Index />);

    expect(screen.getByTestId('loading')).toHaveTextContent('Preparing your first-time setup…');
    expect(screen.queryByTestId('think-feel-game')).toBeNull();

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/ftue', { replace: true });
    });
    expect(clearExistingAuthenticatedSessionMock).toHaveBeenCalled();
  });

  it('honors the one-time parent FTUE redirect flag', async () => {
    window.localStorage.setItem('pequemente_parent_ftue_redirect', 'true');

    render(<Index />);

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/parent', { replace: true });
    });
    expect(window.localStorage.getItem('pequemente_parent_ftue_redirect')).toBeNull();
  });

  it('renders the game shell when FTUE is complete and not required', () => {
    render(<Index />);

    expect(screen.getByTestId('teacher-entry-guard')).toBeTruthy();
    expect(screen.getByTestId('think-feel-game')).toBeTruthy();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('does not render the game shell when completion exists but no child profile is hydrated', async () => {
    profileState = {
      ftueRequired: false,
      ftueCompletionStatus: 'ok',
      profiles: [],
      currentProfile: null,
      profilesHydrated: true,
      profilesHydrationStatus: 'ok',
    };

    render(<Index />);

    expect(screen.getByTestId('loading')).toHaveTextContent('Opening setup...');
    expect(screen.queryByTestId('think-feel-game')).toBeNull();

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/ftue', { replace: true });
    });
  });

  it('routes authenticated parents with no child profile to the parent dashboard', async () => {
    profileState = {
      ftueRequired: false,
      ftueCompletionStatus: 'ok',
      profiles: [],
      currentProfile: null,
      profilesHydrated: true,
      profilesHydrationStatus: 'ok',
    };
    authState = {
      isAuthenticated: true,
      user: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    };

    render(<Index />);

    expect(screen.queryByTestId('think-feel-game')).toBeNull();

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/parent', { replace: true });
    });
  });

  it('routes authenticated empty-profile hydration failures to the parent dashboard fail-closed', async () => {
    profileState = {
      ftueRequired: false,
      ftueCompletionStatus: 'ok',
      profiles: [],
      currentProfile: null,
      profilesHydrated: true,
      profilesHydrationStatus: 'error',
    };
    authState = {
      isAuthenticated: true,
      user: { role: 'parent' },
    };

    render(<Index />);

    expect(screen.queryByTestId('think-feel-game')).toBeNull();

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/parent', { replace: true });
    });
  });
});

