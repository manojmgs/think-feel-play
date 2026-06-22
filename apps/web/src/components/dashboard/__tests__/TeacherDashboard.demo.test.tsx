// @vitest-environment jsdom

import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

const motionFactory = (tag: keyof JSX.IntrinsicElements) => {
  return ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement(tag, props as Record<string, unknown>, children);
};

vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: (_target, prop: string) => motionFactory(prop as keyof JSX.IntrinsicElements),
  }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock('../teacher/StudentAnalyticsPanel', () => ({
  StudentAnalyticsPanel: () => <div>analytics-panel</div>,
}));

vi.mock('../teacher/AssignmentManager', () => ({
  AssignmentManager: () => <div>assignment-manager</div>,
}));

vi.mock('../teacher/ReportsPanel', () => ({
  ReportsPanel: () => <div>reports-panel</div>,
}));

vi.mock('../teacher/CompetitionBuilder', () => ({
  CompetitionBuilder: () => <div>competition-builder</div>,
}));

vi.mock('../teacher/TaskPusher', () => ({
  TaskPusher: () => <div>task-pusher</div>,
}));

vi.mock('../teacher/DataViewsPanel', () => ({
  DataViewsPanel: () => <div>data-views-panel</div>,
}));

vi.mock('@/modules/kid-theme', () => ({
  ThemeSwitcher: () => <div>theme-switcher</div>,
}));

vi.mock('@/components/game/LanguageSwitcherFloat', () => ({
  LanguageSwitcherFloat: () => <div>language-switcher</div>,
}));

vi.mock('@/components/auth/ModeSwitch', () => ({
  ModeSwitch: () => <div>mode-switch</div>,
}));

vi.mock('@/hooks/useClassRealtime', () => ({
  useClassRealtime: () => undefined,
}));

import { TeacherDashboard } from '../TeacherDashboard';

describe('TeacherDashboard demo and onboarding fallbacks', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('hydrates the teacher dashboard from demo metadata', async () => {
    window.localStorage.setItem('pequemente_demo_metadata', JSON.stringify({
      isDemo: true,
      role: 'teacher',
      demoProfileId: 'teacher-anderson-001',
    }));

    render(<TeacherDashboard />);

    await waitFor(() => {
      expect(screen.getByText('St. Mary\'s School')).toBeTruthy();
    });

    expect(screen.getByRole('heading', { name: 'Grade 5-B' })).toBeTruthy();
    expect(screen.getByText(/Ms\. Anderson/)).toBeTruthy();
  });

  it('uses the stored real teacher onboarding profile when demo metadata is absent', async () => {
    window.localStorage.setItem('pequemente_teacher_onboarding_profile', JSON.stringify({
      name: 'Ms. Rivera',
      email: 'teacher@school.edu',
      institutionName: 'Sunrise Academy',
      className: 'Grade 5 Blue',
      completedAtIso: '2026-05-07T08:00:00.000Z',
    }));

    render(<TeacherDashboard />);

    expect(screen.getByText('Sunrise Academy')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Grade 5 Blue' })).toBeTruthy();
    expect(screen.getByText(/Ms\. Rivera/)).toBeTruthy();
  });
});


