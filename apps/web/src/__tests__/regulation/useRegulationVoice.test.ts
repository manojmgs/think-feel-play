/**
 * Tests for useRegulationVoice
 *
 * Covers:
 * - regulationClipUrl path + language normalisation
 * - successful clip playback does NOT fall back to TTS
 * - clip load error falls back to TTS with the provided text
 * - play() rejection (e.g. autoplay blocked) falls back to TTS
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRegulationVoice, regulationClipUrl } from '../../hooks/useRegulationVoice';

// ── Mock useTTS (fallback path) ────────────────────────────────────────────────

const mockSpeak = vi.fn().mockResolvedValue(undefined);
const mockStop  = vi.fn();

vi.mock('@/hooks/useTTS', () => ({
  useTTS: () => ({ speak: mockSpeak, stop: mockStop, isSpeaking: false, ttsAvailable: true }),
}));

// ── Fake Audio element ─────────────────────────────────────────────────────────

type Mode = 'success' | 'load-error' | 'play-reject';
let mode: Mode = 'success';

class FakeAudio {
  src: string;
  currentTime = 0;
  private listeners: Record<string, Array<() => void>> = {};

  constructor(src: string) { this.src = src; }
  addEventListener(type: string, cb: () => void) { (this.listeners[type] ??= []).push(cb); }
  pause() {}
  private emit(type: string) { (this.listeners[type] ?? []).forEach((cb) => cb()); }

  play(): Promise<void> {
    if (mode === 'play-reject') return Promise.reject(new Error('autoplay-blocked'));
    queueMicrotask(() => this.emit(mode === 'success' ? 'playing' : 'error'));
    return Promise.resolve();
  }
}

describe('regulationClipUrl', () => {
  it('builds the canonical clip path', () => {
    expect(regulationClipUrl('en', '3-5')).toBe('/audio/regulation/en/3-5/calm-start.mp3');
  });

  it('normalises a regional language tag to its base subtag', () => {
    expect(regulationClipUrl('en-US', '8-10')).toBe('/audio/regulation/en/8-10/calm-start.mp3');
  });

  it('defaults empty language to en', () => {
    expect(regulationClipUrl('', '14-18')).toBe('/audio/regulation/en/14-18/calm-start.mp3');
  });
});

describe('useRegulationVoice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mode = 'success';
    (globalThis as unknown as { Audio: typeof FakeAudio }).Audio = FakeAudio;
  });

  afterEach(() => {
    delete (globalThis as unknown as { Audio?: unknown }).Audio;
  });

  it('does NOT fall back to TTS when the clip plays', async () => {
    mode = 'success';
    const { result } = renderHook(() =>
      useRegulationVoice({ ageBand: '3-5', language: 'en', fallbackText: 'hi' }),
    );
    await act(async () => { await result.current.playVoice(); });
    expect(mockSpeak).not.toHaveBeenCalled();
  });

  it('falls back to TTS when the clip fails to load', async () => {
    mode = 'load-error';
    const { result } = renderHook(() =>
      useRegulationVoice({ ageBand: '6-7', language: 'fr', fallbackText: 'bonjour' }),
    );
    await act(async () => { await result.current.playVoice(); });
    expect(mockSpeak).toHaveBeenCalledTimes(1);
    expect(mockSpeak).toHaveBeenCalledWith('bonjour');
  });

  it('falls back to TTS when play() is rejected (autoplay blocked)', async () => {
    mode = 'play-reject';
    const { result } = renderHook(() =>
      useRegulationVoice({ ageBand: '8-10', language: 'en', fallbackText: 'hello' }),
    );
    await act(async () => { await result.current.playVoice(); });
    expect(mockSpeak).toHaveBeenCalledTimes(1);
    expect(mockSpeak).toHaveBeenCalledWith('hello');
  });
});
