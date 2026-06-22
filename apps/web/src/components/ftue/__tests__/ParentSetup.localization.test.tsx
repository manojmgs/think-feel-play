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
  useLanguage: () => ({ language: currentLanguage, t: (key: string, params?: Record<string, string | number>) => {
    const map: Record<string, string> = {
      'common.ftue.parentSetup.title': 'अभिभावक डैशबोर्ड सेटअप',
      'common.ftue.parentSetup.subtitle': 'त्वरित सेटअप',
      'common.ftue.parentSetup.skipForNow': 'अभी छोड़ें',
      'common.ftue.parentSetup.saveSettings': 'सेटिंग्स सहेजें',
      'common.back': 'वापस',
    };
    return map[key] ?? (params ? `${key}` : key);
  } }),
}));

vi.mock('@/hooks/useDeviceFeedback', () => ({
  useDeviceFeedback: () => ({ feedbackClick: vi.fn(), feedbackSuccess: vi.fn() }),
}));

vi.mock('@/modules/kid-theme', () => ({
  useTheme: () => ({ theme: 'thinking' }),
}));

import { ParentSetup } from '../ParentSetup';

describe('ParentSetup localization', () => {
  it('renders the Hindi parent setup copy and localized fallback child name', () => {
    currentLanguage = 'hi';

    render(
      <ParentSetup
        childName="Your child"
        onComplete={vi.fn()}
        onSkip={vi.fn()}
      />,
    );

    expect(screen.getByText('अभिभावक डैशबोर्ड सेटअप')).toBeTruthy();
        expect(screen.getByText('👨‍👩‍👧‍👦')).toBeTruthy();
    expect(screen.getByText('साप्ताहिक प्रगति रिपोर्ट')).toBeTruthy();
    expect(screen.getByText('स्क्रीन समय सीमा')).toBeTruthy();
    expect(screen.getByText('सामग्री फ़िल्टर')).toBeTruthy();
    expect(screen.getByText(/आपके बच्चे की सीखने की यात्रा पर अपडेट प्राप्त करें/)).toBeTruthy();
    expect(screen.getByText(/यह सेटिंग केवल आपके बच्चे के लिए है। आप Parent Dashboard से हर बच्चे के लिए अलग सीमा तय कर सकते हैं।/)).toBeTruthy();
  });
});
