import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import type { ISpeechToTextPort } from '@pequemente/shared/ports/ISpeechToTextPort';
import { ServiceContext } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import { PronunciationGame } from '../PronunciationGame';
import { tUI } from '../i18n/i18n';

function containerWith(stt: ISpeechToTextPort) {
  return {
    resolve: <T,>(token: symbol): T => {
      if (token === TOKENS.SpeechToText) return stt as unknown as T;
      throw new Error('not registered');
    },
  };
}

function renderGame(stt?: ISpeechToTextPort) {
  const game = (
    <PronunciationGame profileId="p1" ageBand="8-10" onComplete={vi.fn()} onExit={vi.fn()} uiLang="en" />
  );
  if (!stt) return render(game);
  const value = containerWith(stt) as unknown as React.ContextType<typeof ServiceContext>;
  return render(<ServiceContext.Provider value={value}>{game}</ServiceContext.Provider>);
}

describe('PronunciationGame — on-device speech only (§18)', () => {
  it('shows a shame-free "not on this device yet" message when no on-device STT exists', async () => {
    renderGame();
    expect(await screen.findByText(tUI('speechNotOnDevice', 'en'))).toBeTruthy();
    expect(screen.queryByText('Start Recording')).toBeNull();
  });

  it('never scores an unclear mismatch — no result is recorded', async () => {
    const stt: ISpeechToTextPort = {
      checkAvailability: vi.fn(async () => 'available' as const),
      prepare: vi.fn(async () => true),
      recognizeOnce: vi.fn(async () => ({ ok: true as const, transcript: 'zzzz', confidence: 0.2 })),
      stop: vi.fn(),
    };
    renderGame(stt);
    const button = await screen.findByText('Start Recording');
    await waitFor(() => expect(button.closest('button')?.disabled).toBe(false));
    fireEvent.click(button);
    await waitFor(() => expect(stt.recognizeOnce).toHaveBeenCalled());
    expect(await screen.findByText('Start Recording')).toBeTruthy();
    expect(screen.queryByText('You said:')).toBeNull();
  });

  it('scores a confident attempt and shows what the child said', async () => {
    const stt: ISpeechToTextPort = {
      checkAvailability: vi.fn(async () => 'available' as const),
      prepare: vi.fn(async () => true),
      recognizeOnce: vi.fn(async () => ({ ok: true as const, transcript: 'zzzz', confidence: 0.95 })),
      stop: vi.fn(),
    };
    renderGame(stt);
    const button = await screen.findByText('Start Recording');
    await waitFor(() => expect(button.closest('button')?.disabled).toBe(false));
    fireEvent.click(button);
    expect(await screen.findByText('You said:')).toBeTruthy();
  });
});
