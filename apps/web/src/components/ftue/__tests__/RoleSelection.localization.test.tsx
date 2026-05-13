// @vitest-environment jsdom

import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const feedbackClickMock = vi.fn();
let currentLanguage: 'en' | 'fr' = 'en';

const motionFactory = (tag: keyof JSX.IntrinsicElements) => {
  return ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement(tag, props as Record<string, unknown>, children);
};

vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: (_target, prop: string) => motionFactory(prop as keyof JSX.IntrinsicElements),
  }),
}));

vi.mock('@/hooks/useDeviceFeedback', () => ({
  useDeviceFeedback: () => ({ feedbackClick: feedbackClickMock }),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: currentLanguage }),
}));

import { RoleSelection } from '../RoleSelection';

describe('RoleSelection localization', () => {
  beforeEach(() => {
    currentLanguage = 'en';
    feedbackClickMock.mockClear();
  });

  it('uses the updated English parent onboarding and demo copy', () => {
    render(<RoleSelection onRoleSelect={vi.fn()} onTryDemo={vi.fn()} onSignIn={vi.fn()} />);

    expect(screen.getByText('Set up parent access and family controls')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Show me how it works first' })).toBeTruthy();
  });

  it('localizes the demo CTA for French', () => {
    currentLanguage = 'fr';

    render(<RoleSelection onRoleSelect={vi.fn()} onTryDemo={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Montrez-moi d’abord comment ça marche' }));

    expect(feedbackClickMock).toHaveBeenCalledTimes(1);
  });
});

