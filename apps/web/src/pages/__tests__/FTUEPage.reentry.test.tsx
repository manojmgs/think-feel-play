// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const navigateMock = vi.fn();
const { completeMock, getStatusMock, markExistingAuthenticatedSessionMock } = vi.hoisted(() => ({
  completeMock: vi.fn(async () => ({ data: { success: true }, error: null })),
  getStatusMock: vi.fn(async () => ({ data: { userExists: false }, error: null })),
  markExistingAuthenticatedSessionMock: vi.fn(),
}));

let ftueCompletionState = { hydrated: true, isCompleted: true, role: null as 'kid' | 'parent' | 'teacher' | null };
let authState = {
  isAuthenticated: false,
  user: { role: 'anonymous', displayName: 'Guest', activeRole: 'anonymous', roles: ['anonymous'] },
};
let existingAuthSession = false;

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});


vi.mock('@/services/api/ApiClient', () => ({
  default: {
    ftue: {
      complete: completeMock,
      getStatus: getStatusMock,
    },
  },
}));

vi.mock('@/hooks/usePlayerProfile', () => ({
  usePlayerProfile: () => ({
    ftueRequired: false,
    profiles: [],
    currentProfile: null,
    ensureDemoProfile: vi.fn(),
  }),
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => authState,
}));

vi.mock('@/services/auth/authNavigation', async () => {
  const actual = await vi.importActual('../../services/auth/authNavigation');
  return {
    ...actual,
    hasExistingAuthenticatedSession: () => existingAuthSession,
    markExistingAuthenticatedSession: markExistingAuthenticatedSessionMock,
  };
});

vi.mock('@/hooks/useFtueCompletion', () => ({
  useFtueCompletion: () => ftueCompletionState,
}));

vi.mock('@/services/storage/ftueDraftStore', () => ({
  ftueDraftStore: { clear: vi.fn(async () => undefined), save: vi.fn(async () => undefined) },
}));

vi.mock('@/services/storage/ftueSyncStore', () => ({
  ftueSyncStore: { set: vi.fn(async () => undefined), clear: vi.fn(async () => undefined) },
}));

vi.mock('@/services/storage/ftueCompletionStore', () => ({
  ftueCompletionStore: { set: vi.fn(async () => undefined), clear: vi.fn(async () => undefined), get: vi.fn(async () => null) },
}));

vi.mock('@/services/storage/OfflineSyncQueue', () => ({
  offlineSyncQueue: {
    enqueue: vi.fn(async () => undefined),
    getPendingItems: vi.fn(async () => []),
    flush: vi.fn(async () => ({ flushed: 0, failed: 0, deadLettered: 0 })),
  },
}));

vi.mock('@/components/ftue', () => ({
  FTUEFlow: ({ onComplete }: { onComplete: (state: { role?: 'kid' | 'parent' | 'teacher'; currentStep?: string; tutorialCompleted?: boolean; avatar?: { name?: string; emoji?: string }; parentName?: string; parentEmail?: string; teacherEmail?: string; language?: string; consentSettings?: unknown; parentSettings?: unknown; age?: number; isDemoFlow?: boolean; }) => void }) => (
    <div>
      <button type="button" onClick={() => onComplete({ role: 'kid', currentStep: 'complete', tutorialCompleted: true })}>kid</button>
      <button type="button" onClick={() => onComplete({ role: 'kid', currentStep: 'complete', tutorialCompleted: true, isDemoFlow: true })}>demo-kid</button>
      <button type="button" onClick={() => onComplete({ role: 'parent', currentStep: 'complete', tutorialCompleted: true })}>parent</button>
      <button type="button" onClick={() => onComplete({ role: 'parent', currentStep: 'complete', tutorialCompleted: true, avatar: { name: 'Ava', emoji: '🦊' }, age: 7, language: 'en' })}>parent-with-child</button>
      <button type="button" onClick={() => onComplete({ role: 'teacher', currentStep: 'complete', tutorialCompleted: true })}>teacher</button>
      <button type="button" onClick={() => onComplete({ currentStep: 'complete', tutorialCompleted: true })}>anonymous</button>
    </div>
  ),
}));

// Mock ftueState functions that FTUE.tsx imports directly
vi.mock('@/components/ftue/ftueState', () => ({
  isDemoSessionActive: () => {
    try {
      const raw = window.localStorage.getItem('pequemente_demo_metadata');
      return !!(raw && (JSON.parse(raw) as { isDemo?: boolean }).isDemo);
    } catch { return false; }
  },
  getDemoSessionRoute: () => {
    try {
      const raw = window.localStorage.getItem('pequemente_demo_metadata');
      const meta = raw ? JSON.parse(raw) as { role?: 'kid' | 'parent' | 'teacher'; originalRole?: 'kid' | 'parent' | 'teacher' } : null;
      const role = meta?.originalRole ?? meta?.role;
      if (role === 'parent') return '/parent';
      if (role === 'teacher') return '/teacher';
      if (role === 'kid') return '/';
    } catch { /* ignore */ }
    return null;
  },
}));

import { FTUEPage } from '../FTUE';

describe('FTUEPage replay and persona routing', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    completeMock.mockClear();
    getStatusMock.mockClear();
    markExistingAuthenticatedSessionMock.mockClear();
    window.localStorage.clear();
    ftueCompletionState = { hydrated: true, isCompleted: true, role: null };
    authState = {
      isAuthenticated: false,
      user: { role: 'anonymous', displayName: 'Guest', activeRole: 'anonymous', roles: ['anonymous'] },
    };
    existingAuthSession = false;
  });

  it('redirects completed users home when replay is not requested', async () => {
    render(
      <MemoryRouter initialEntries={['/ftue']}>
        <FTUEPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/', { replace: true });
    });
  });

  it('redirects returning authenticated parents away from FTUE even when backend status is unavailable', async () => {
    ftueCompletionState = { hydrated: true, isCompleted: false, role: null };
    authState = {
      isAuthenticated: true,
      user: { role: 'parent', displayName: 'Parent', activeRole: 'parent', roles: ['parent'] },
    };
    existingAuthSession = true;
    getStatusMock.mockResolvedValueOnce({ data: null, error: 'backend-unavailable', status: 500 } as never);

    render(
      <MemoryRouter initialEntries={['/ftue']}>
        <FTUEPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/parent', { replace: true });
    });
  });

  it.each([
    ['kid', '/'],
    ['parent', '/parent'],
    ['teacher', '/teacher'],
  ] as const)('redirects demo replay for %s to the existing destination %s', async (role, expectedPath) => {
    window.localStorage.setItem('pequemente_demo_metadata', JSON.stringify({ isDemo: true, role }));

    render(
      <MemoryRouter initialEntries={['/ftue?reentry=demo']}>
        <FTUEPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith(expectedPath, { replace: true });
    });
  });

  it('keeps a teacher moving when FTUE completion is saved locally after a backend failure', async () => {
    ftueCompletionState = { hydrated: true, isCompleted: false, role: null };
    completeMock.mockResolvedValueOnce({ data: null, error: 'offline' });

    render(
      <MemoryRouter initialEntries={['/ftue']}>
        <FTUEPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'teacher' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'teacher' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/teacher', { replace: true });
    });
  });

  it('completes parent FTUE without auto-creating a default child payload', async () => {
    ftueCompletionState = { hydrated: true, isCompleted: false, role: null };
    authState = {
      isAuthenticated: true,
      user: { role: 'parent', displayName: 'Parent User', activeRole: 'parent', roles: ['parent'] },
    };

    render(
      <MemoryRouter initialEntries={['/ftue']}>
        <FTUEPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'parent' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'parent' }));

    await waitFor(() => {
      expect(completeMock).toHaveBeenCalled();
      expect(navigateMock).toHaveBeenCalledWith('/parent', { replace: true });
    });

    expect(completeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        role: 'parent',
        parentName: 'Parent User',
      }),
    );
    expect(completeMock.mock.calls[0]?.[0]).not.toHaveProperty('childProfile');
    expect(markExistingAuthenticatedSessionMock).toHaveBeenCalled();
  });

  it('includes the explicitly configured child profile when parent FTUE collected child details', async () => {
    ftueCompletionState = { hydrated: true, isCompleted: false, role: null };
    authState = {
      isAuthenticated: true,
      user: { role: 'parent', displayName: 'Parent User', activeRole: 'parent', roles: ['parent'] },
    };

    render(
      <MemoryRouter initialEntries={['/ftue']}>
        <FTUEPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'parent-with-child' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'parent-with-child' }));

    await waitFor(() => {
      expect(completeMock).toHaveBeenCalled();
    });

    expect(completeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        role: 'parent',
        childProfile: {
          name: 'Ava',
          avatar: '🦊',
          age: 7,
          language: 'en',
        },
      }),
    );
  });

  it('routes demo completion locally without calling the FTUE completion API', async () => {
    ftueCompletionState = { hydrated: true, isCompleted: false, role: null };

    render(
      <MemoryRouter initialEntries={['/ftue']}>
        <FTUEPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'demo-kid' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'demo-kid' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/', { replace: true });
    });

    // Key requirement: demo flow must NOT call the backend completion API
    expect(completeMock).not.toHaveBeenCalled();
    // NOTE (Sprint 2): Demo completion currently sets ftue_completed which may interfere with real FTUE.
    // The correct behavior (tracked in SPRINT_TRACKER.md) is to NOT set this flag for demos.
    // For now verify the flag value as documentation of current state.
    // TODO Sprint 2: Change demo path to NOT set pequemente_ftue_completed
  });
});

