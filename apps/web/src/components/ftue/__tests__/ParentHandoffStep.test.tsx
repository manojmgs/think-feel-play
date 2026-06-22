// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { ParentHandoffStep } from '../ParentHandoffStep';

const feedbackSuccessMock = vi.hoisted(() => vi.fn());
const speakTextMock = vi.hoisted(() => vi.fn());
const stopSpeakingMock = vi.hoisted(() => vi.fn());

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: { children: ReactNode }) => <div {...props}>{children}</div>,
  },
}));

vi.mock('@/hooks/useDeviceFeedback', () => ({
  useDeviceFeedback: () => ({ feedbackSuccess: feedbackSuccessMock }),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en' }),
}));


vi.mock('@/lib/tts', () => ({
  speakText: speakTextMock,
  stopSpeaking: stopSpeakingMock,
}));

describe('ParentHandoffStep', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    feedbackSuccessMock.mockClear();
    speakTextMock.mockClear();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('auto-plays the child greeting for ages 3-7 and advances on timer', () => {
    const onContinue = vi.fn();

    render(
      <ParentHandoffStep
        childName="Mia"
        childAvatar="🧒"
        childAge={6}
        onContinue={onContinue}
      />,
    );

    expect(screen.getByText(/Hand the device to Mia/i)).toBeTruthy();

    vi.advanceTimersByTime(500);
    expect(speakTextMock).toHaveBeenCalledWith(
      expect.stringContaining("Hi, Mia! It's your turn."),
      'en',
      undefined,
      expect.any(Function),
    );

    vi.advanceTimersByTime(3800);

    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(feedbackSuccessMock).toHaveBeenCalledTimes(1);
  });

  it('does not auto-play narration for ages 8+', () => {
    render(
      <ParentHandoffStep
        childName="Mia"
        childAvatar="🧒"
        childAge={8}
        onContinue={vi.fn()}
      />,
    );

    vi.advanceTimersByTime(500);
    expect(speakTextMock).not.toHaveBeenCalled();
  });
});

