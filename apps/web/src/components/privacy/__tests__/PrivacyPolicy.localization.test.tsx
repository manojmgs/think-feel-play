// @vitest-environment jsdom

import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

let currentLanguage: 'en' | 'hi' = 'en';

const motionFactory = (tag: keyof JSX.IntrinsicElements) => {
  return ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement(tag, props as Record<string, unknown>, children);
};

vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: (_target, prop: string) => motionFactory(prop as keyof JSX.IntrinsicElements),
  }),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: currentLanguage }),
}));

vi.mock('@/hooks/useDeviceFeedback', () => ({
  useDeviceFeedback: () => ({ feedbackClick: vi.fn(), feedbackSuccess: vi.fn() }),
}));

import { PrivacyPolicy } from '../PrivacyPolicy';

describe('PrivacyPolicy localization', () => {
  it('renders the Hindi privacy policy copy without English fallback', () => {
    currentLanguage = 'hi';

    render(<PrivacyPolicy onAccept={vi.fn()} />);

    expect(screen.getByText('गोपनीयता नीति')).toBeTruthy();
    expect(screen.getByText('📋 हम क्या एकत्र करते हैं')).toBeTruthy();
    expect(screen.getByText('🛡️ हम यह एकत्र नहीं करते:')).toBeTruthy();
    expect(screen.getByText('मैंने यह गोपनीयता नीति पढ़ ली है और समझ ली है')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'कृपया पहले नीति पढ़ें' })).toBeTruthy();
  });
});
