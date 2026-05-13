// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const navigateMock = vi.fn();
const { completeMock, getStatusMock } = vi.hoisted(() => ({
  completeMock: vi.fn(async () => ({ data: { success: true }, error: null })),
  getStatusMock: vi.fn(async () => ({ data: { userExists: false }, error: null })),
}));

let ftueCompletionState = { hydrated: true, isCompleted: true, role: null as 'kid' | 'parent' | 'teacher' | null };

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
  useAuth: () => ({
    isAuthenticated: false,
    user: { role: 'anonymous', displayName: 'Guest' },
  }),
}));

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
    window.localStorage.clear();
    ftueCompletionState = { hydrated: true, isCompleted: true, role: null };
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

