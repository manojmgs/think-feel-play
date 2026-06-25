// @vitest-environment jsdom

import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const onDemoCompleteMock = vi.fn();
const onCancelMock = vi.fn();
const { createDemoKidSessionMock, startDemoSessionMock, toastMock } = vi.hoisted(() => ({
  createDemoKidSessionMock: vi.fn(async () => undefined),
  startDemoSessionMock: vi.fn(async () => ({ data: { analyticsId: 'analytics-001', sessionId: 'session-001' }, error: null })),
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

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en' }),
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

vi.mock('@/services/storage/demoKidStore', () => ({
  createDemoKidSession: createDemoKidSessionMock,
}));

vi.mock('@/services/demo/demoSessionApi', async () => {
  const actual = await vi.importActual('@/services/demo/demoSessionApi');
  return {
    ...actual,
    startDemoSession: startDemoSessionMock,
    detectCountryCode: () => 'IN',
    detectDemoDeviceType: () => 'tablet',
  };
});

vi.mock('../RoleSelection', () => ({
  RoleSelection: ({ onRoleSelect }: { onRoleSelect: (role: 'kid' | 'parent' | 'teacher') => void }) => (
    <div>
      <button type="button" onClick={() => onRoleSelect('kid')}>kid</button>
      <button type="button" onClick={() => onRoleSelect('parent')}>parent</button>
      <button type="button" onClick={() => onRoleSelect('teacher')}>teacher</button>
    </div>
  ),
}));

vi.mock('../demo/DemoStartScreen', () => ({
  DemoStartScreen: ({ onStart, onBack }: { onStart: (payload: { childNickname: string; ageBand: '3-5' | '6-7' | '8-10' | '11-13' | '14-18'; email?: string; crossDeviceConsent: boolean; marketingConsent: boolean }) => void; onBack: () => void }) => (
    <div>
      <button type="button" onClick={() => onStart({ childNickname: 'Emma', ageBand: '3-5', email: 'sarah.johnson@test.com', crossDeviceConsent: true, marketingConsent: false })}>start kid demo</button>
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
    createDemoKidSessionMock.mockClear();
    startDemoSessionMock.mockClear();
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

  it('starts the kid demo through the new demo start screen before completing locally', async () => {
    render(<GuestDemoFlow onDemoComplete={onDemoCompleteMock} onCancel={onCancelMock} />);

    fireEvent.click(screen.getByRole('button', { name: 'kid' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'start kid demo' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'start kid demo' }));

    await waitFor(() => {
      expect(onDemoCompleteMock).toHaveBeenCalledWith('kid');
    });

    expect(createDemoKidSessionMock).toHaveBeenCalledWith('Emma', '3-5');
    expect(startDemoSessionMock).toHaveBeenCalledWith(expect.objectContaining({
      childNickname: 'Emma',
      ageBand: '3-5',
      email: 'sarah.johnson@test.com',
      crossDeviceConsent: true,
      deviceType: 'tablet',
    }));

    const metadata = JSON.parse(window.localStorage.getItem('pequemente_demo_metadata') || '{}') as { role?: string; localOnly?: boolean; age?: number; ageGroup?: string; demoProfileId?: string };
    expect(metadata.role).toBe('kid');
    expect(metadata.localOnly).toBe(true);
    expect(metadata.age).toBe(5);
    expect(metadata.ageGroup).toBe('3-5');
    expect(metadata.demoProfileId).toBe('kid-emma-001');
  });
});

