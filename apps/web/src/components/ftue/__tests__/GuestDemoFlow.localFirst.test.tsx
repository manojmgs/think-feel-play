// @vitest-environment jsdom

import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const onDemoCompleteMock = vi.fn();
const onCancelMock = vi.fn();
const { toastMock } = vi.hoisted(() => ({
  toastMock: vi.fn(),
}));

const motionFactory = (tag: keyof JSX.IntrinsicElements) => {
  return ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement(tag, props as Record<string, unknown>, children);
};

vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: (_target, prop: string) => motionFactory(prop as keyof JSX.IntrinsicElements),
  }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: toastMock,
}));

vi.mock('@/services/demoLoader', () => ({
  getDemoProfileIdentity: vi.fn(async (role: 'kid' | 'parent' | 'teacher') => {
    if (role === 'parent') {
      return {
        demoProfileId: 'parent-sarah-001',
        demoEmail: 'sarah.johnson@test.com',
        demoDisplayName: 'Sarah Johnson',
      };
    }
    if (role === 'teacher') {
      return {
        demoProfileId: 'teacher-anderson-001',
        demoEmail: 'teacher.anderson@school.com',
        demoDisplayName: 'Ms. Anderson',
      };
    }
    return {
      demoProfileId: 'kid-emma-001',
      demoEmail: 'sarah.johnson@test.com',
      demoDisplayName: 'Emma Johnson',
    };
  }),
}));

vi.mock('../RoleSelection', () => ({
  RoleSelection: ({ onRoleSelect }: { onRoleSelect: (role: 'kid' | 'parent' | 'teacher') => void }) => (
    <div>
      <button type="button" onClick={() => onRoleSelect('kid')}>kid</button>
      <button type="button" onClick={() => onRoleSelect('parent')}>parent</button>
      <button type="button" onClick={() => onRoleSelect('teacher')}>teacher</button>
    </div>
  ),
}));

vi.mock('../AgeSelection', () => ({
  AgeSelection: ({ onComplete, onBack }: { onComplete: (age: number, ageGroup: '3-5' | '5-7' | '8-10' | '11-13' | '14-17') => void; onBack: () => void }) => (
    <div>
      <button type="button" onClick={() => onComplete(5, '3-5')}>finish age</button>
      <button type="button" onClick={onBack}>back</button>
    </div>
  ),
}));

import { GuestDemoFlow } from '../GuestDemoFlow';

describe('GuestDemoFlow local-first demo routing', () => {
  beforeEach(() => {
    onDemoCompleteMock.mockClear();
    onCancelMock.mockClear();
    toastMock.mockClear();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('starts the parent demo immediately with local-only metadata', async () => {
    render(<GuestDemoFlow onDemoComplete={onDemoCompleteMock} onCancel={onCancelMock} />);

    fireEvent.click(screen.getByRole('button', { name: 'parent' }));

    await waitFor(() => {
      expect(onDemoCompleteMock).toHaveBeenCalledWith('parent');
    });

    const metadata = JSON.parse(window.localStorage.getItem('pequemente_demo_metadata') || '{}') as { role?: string; localOnly?: boolean; age?: number; demoProfileId?: string; demoEmail?: string };
    expect(metadata.role).toBe('parent');
    expect(metadata.localOnly).toBe(true);
    expect(metadata.age).toBe(6);
    expect(metadata.demoProfileId).toBe('parent-sarah-001');
    expect(metadata.demoEmail).toBe('sarah.johnson@test.com');
    expect(window.sessionStorage.getItem('pequemente_demo_session_active')).toBe('true');
  });

  it('starts the teacher demo immediately with teacher fixture metadata', async () => {
    render(<GuestDemoFlow onDemoComplete={onDemoCompleteMock} onCancel={onCancelMock} />);

    fireEvent.click(screen.getByRole('button', { name: 'teacher' }));

    await waitFor(() => {
      expect(onDemoCompleteMock).toHaveBeenCalledWith('teacher');
    });

    const metadata = JSON.parse(window.localStorage.getItem('pequemente_demo_metadata') || '{}') as { role?: string; demoProfileId?: string; demoEmail?: string };
    expect(metadata.role).toBe('teacher');
    expect(metadata.demoProfileId).toBe('teacher-anderson-001');
    expect(metadata.demoEmail).toBe('teacher.anderson@school.com');
  });

  it('collects age for the kid demo before completing locally', async () => {
    render(<GuestDemoFlow onDemoComplete={onDemoCompleteMock} onCancel={onCancelMock} />);

    fireEvent.click(screen.getByRole('button', { name: 'kid' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'finish age' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'finish age' }));

    await waitFor(() => {
      expect(onDemoCompleteMock).toHaveBeenCalledWith('kid');
    });

    const metadata = JSON.parse(window.localStorage.getItem('pequemente_demo_metadata') || '{}') as { role?: string; localOnly?: boolean; age?: number; ageGroup?: string; demoProfileId?: string };
    expect(metadata.role).toBe('kid');
    expect(metadata.localOnly).toBe(true);
    expect(metadata.age).toBe(5);
    expect(metadata.ageGroup).toBe('3-5');
    expect(metadata.demoProfileId).toBe('kid-emma-001');
  });
});

