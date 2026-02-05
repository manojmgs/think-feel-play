import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';

// Mock router hooks
const navigateMock = vi.fn();
let pathname = '/';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
    useLocation: () => ({ pathname }),
  };
});

// Mock auth context
let authState: { user: any; isLoading: boolean };
vi.mock('@/contexts/AuthContext', async () => {
  const actual = await vi.importActual<typeof import('@/contexts/AuthContext')>('@/contexts/AuthContext');
  return {
    ...actual,
    useAuth: () => authState,
  };
});

import TeacherEntryGuard from './TeacherEntryGuard';

describe('TeacherEntryGuard', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    pathname = '/';
    authState = {
      isLoading: false,
      user: { role: 'anonymous', userType: 'player' },
    };
  });

  it('does nothing while auth is loading', () => {
    authState = {
      isLoading: true,
      user: { role: 'teacherAdmin', userType: 'teacher-admin' },
    };

    render(<TeacherEntryGuard />);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('redirects teacher accounts to /teacher', () => {
    authState = {
      isLoading: false,
      user: { role: 'teacherAdmin', userType: 'teacher-admin' },
    };

    render(<TeacherEntryGuard />);
    expect(navigateMock).toHaveBeenCalledWith('/teacher', { replace: true });
  });

  it('does not redirect if already on /teacher', () => {
    pathname = '/teacher';
    authState = {
      isLoading: false,
      user: { role: 'teacherAdmin', userType: 'teacher-admin' },
    };

    render(<TeacherEntryGuard />);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('redirects parent accounts to /parent', () => {
    authState = {
      isLoading: false,
      user: { role: 'parentAdmin', userType: 'parent-admin' },
    };

    render(<TeacherEntryGuard />);
    expect(navigateMock).toHaveBeenCalledWith('/parent', { replace: true });
  });

  it('does not redirect parent if already on /parent', () => {
    pathname = '/parent';
    authState = {
      isLoading: false,
      user: { role: 'parentAdmin', userType: 'parent-admin' },
    };

    render(<TeacherEntryGuard />);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('redirects college accounts to /teacher (fallback)', () => {
    authState = {
      isLoading: false,
      user: { role: 'collegeAdmin', userType: 'college-admin' },
    };

    render(<TeacherEntryGuard />);
    expect(navigateMock).toHaveBeenCalledWith('/teacher', { replace: true });
  });

  it('does not redirect regular players/kids', () => {
    authState = {
      isLoading: false,
      user: { role: 'player', userType: 'kid' },
    };

    render(<TeacherEntryGuard />);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('does not redirect anonymous users', () => {
    authState = {
      isLoading: false,
      user: { role: 'anonymous', userType: 'player' },
    };

    render(<TeacherEntryGuard />);
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
