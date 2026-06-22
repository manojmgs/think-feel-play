// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const navigateMock = vi.fn();
const useAuthMock = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => useAuthMock(),
}));

vi.mock('../PinGate', () => ({
  PinGate: ({ isOpen, onSuccess }: { isOpen: boolean; onSuccess: () => void }) => (
    isOpen ? <button type="button" onClick={onSuccess}>unlock-parent</button> : null
  ),
}));

import { ModeSwitch } from '../ModeSwitch';

describe('ModeSwitch', () => {
  beforeEach(() => {
    window.localStorage.clear();
    navigateMock.mockClear();
    useAuthMock.mockReturnValue({
      user: {
        roles: ['teacher', 'parent'],
        activeRole: 'parent',
      },
    });
  });

  it('migrates legacy active_role into active_view_context and prefers stored view state', () => {
    window.localStorage.setItem('active_role', 'teacher');

    render(<ModeSwitch />);

    expect(screen.getByRole('button', { name: /Teacher/i })).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem('pequemente_active_view_context')).toBe('teacher-dashboard');
    expect(window.localStorage.getItem('active_role')).toBeNull();
  });

  it('writes active_view_context when switching to teacher mode', () => {
    window.localStorage.setItem('pequemente_active_view_context', 'parent-dashboard');

    render(<ModeSwitch />);

    fireEvent.click(screen.getByRole('button', { name: /Teacher/i }));

    expect(window.localStorage.getItem('pequemente_active_view_context')).toBe('teacher-dashboard');
    expect(window.localStorage.getItem('active_role')).toBeNull();
    expect(navigateMock).toHaveBeenCalledWith('/teacher');
  });

  it('writes active_view_context after parent PIN gate success', () => {
    render(<ModeSwitch />);

    fireEvent.click(screen.getByRole('button', { name: /Parent/i }));
    fireEvent.click(screen.getByRole('button', { name: 'unlock-parent' }));

    expect(window.localStorage.getItem('pequemente_active_view_context')).toBe('parent-dashboard');
    expect(window.localStorage.getItem('active_role')).toBeNull();
    expect(navigateMock).toHaveBeenCalledWith('/parent');
  });

  it('renders nothing for a parent-only account (no Teacher view)', () => {
    useAuthMock.mockReturnValue({
      user: { roles: ['parent'], activeRole: 'parent' },
    });

    const { container } = render(<ModeSwitch />);

    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole('button', { name: /Teacher/i })).toBeNull();
  });

  it('renders nothing for a teacher-only account', () => {
    useAuthMock.mockReturnValue({
      user: { roles: ['teacher'], activeRole: 'teacher' },
    });

    const { container } = render(<ModeSwitch />);

    expect(container).toBeEmptyDOMElement();
  });
});