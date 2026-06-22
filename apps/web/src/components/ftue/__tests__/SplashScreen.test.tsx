// @vitest-environment jsdom

import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const onCompleteMock = vi.fn();
const playMagicMock = vi.fn();
const speakMock = vi.fn(async () => undefined);
const splashTranslations: Record<string, string> = {
  'common.ftue.launch': 'चलें →',
  'common.ftue.splash.tagline': 'सोचो · महसूस करो · खेलो',
  'common.ftue.splash.booting': 'आपका Thinking OS जाग रहा है…',
};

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

vi.mock('@/components/game/Sparkles', () => ({
  default: () => <div data-testid="sparkles" />,
}));

vi.mock('@/hooks/useDeviceFeedback', () => ({
  useDeviceFeedback: () => ({ playMagic: playMagicMock }),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    language: 'hi',
    t: (key: string) => splashTranslations[key] ?? key,
  }),
}));

vi.mock('@/hooks/useTTS', () => ({
  useTTS: () => ({
    speak: speakMock,
    stop: vi.fn(),
    isSpeaking: false,
    ttsAvailable: true,
  }),
}));

import { SplashScreen } from '../SplashScreen';

describe('SplashScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    onCompleteMock.mockClear();
    playMagicMock.mockClear();
    speakMock.mockClear();
  });

  it('renders localized splash copy and narrates once when TTS is available', async () => {
    render(<SplashScreen onComplete={onCompleteMock} duration={4000} />);

    expect(screen.getByText('सोचो · महसूस करो · खेलो')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'चलें →' })).toBeTruthy();
    expect(screen.getByText('आपका Thinking OS जाग रहा है…')).toBeTruthy();

    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(playMagicMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledWith('सोचो · महसूस करो · खेलो', { lang: 'hi' });
  });

  it('completes after the CTA is pressed', async () => {
    render(<SplashScreen onComplete={onCompleteMock} duration={4000} />);

    fireEvent.click(screen.getByRole('button', { name: 'चलें →' }));

    await act(async () => {
      vi.advanceTimersByTime(500);
    });

    expect(onCompleteMock).toHaveBeenCalledTimes(1);
  });

  it('auto-advances after the splash duration', async () => {
    render(<SplashScreen onComplete={onCompleteMock} duration={4000} />);

    await act(async () => {
      vi.advanceTimersByTime(4500);
    });

    expect(onCompleteMock).toHaveBeenCalledTimes(1);
  });
});

