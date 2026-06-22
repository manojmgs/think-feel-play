/**
 * Tests for RegulationAnchor
 *
 * Tests cover:
 * - No skip button present in rendered markup
 * - onComplete fires only after child interaction
 * - onComplete fires exactly once on rapid taps
 * - regulationScore is between 1 and 5
 * - TTS behaviour by age band
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { RegulationAnchor } from '../../components/game/regulation/RegulationAnchor';

// ── Mock useTTS ───────────────────────────────────────────────────────────────

const mockSpeak = vi.fn().mockResolvedValue(undefined);
const mockStop  = vi.fn();

vi.mock('@/hooks/useTTS', () => ({
  useTTS: () => ({ speak: mockSpeak, stop: mockStop, isSpeaking: false, ttsAvailable: true }),
}));

// ── Helpers ───────────────────────────────────────────────────────────────────

function renderAnchor(ageBand: string, onComplete = vi.fn()) {
  return {
    onComplete,
    ...render(
      <RegulationAnchor
        ageBand={ageBand}
        childName="Mia"
        language="en"
        onComplete={onComplete}
      />,
    ),
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('RegulationAnchor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ── Core contract: no skip button ─────────────────────────────────────

  it('renders without a skip button for ages 3-5', () => {
    renderAnchor('3-5');
    expect(screen.queryByRole('button', { name: /skip/i })).toBeNull();
  });

  it('renders without a skip button for ages 5-7', () => {
    renderAnchor('5-7');
    expect(screen.queryByRole('button', { name: /skip/i })).toBeNull();
  });

  it('renders without a skip button for ages 8-10', () => {
    renderAnchor('8-10');
    expect(screen.queryByRole('button', { name: /skip/i })).toBeNull();
  });

  it('renders without a skip button for ages 11-13', () => {
    renderAnchor('11-13');
    expect(screen.queryByRole('button', { name: /skip/i })).toBeNull();
  });

  it('renders without a skip button for ages 14-17', () => {
    renderAnchor('14-17');
    expect(screen.queryByRole('button', { name: /skip/i })).toBeNull();
  });

  // ── onComplete fires only after interaction ───────────────────────────

  it('onComplete not called on mount (before interaction) for 3-5', () => {
    const { onComplete } = renderAnchor('3-5');
    act(() => { vi.runAllTimers(); });
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('onComplete fires after 3 taps for ages 3-5', async () => {
    const { onComplete } = renderAnchor('3-5');
    const bear = screen.getByRole('button', { name: /tap the bear belly/i });
    fireEvent.click(bear);
    fireEvent.click(bear);
    fireEvent.click(bear);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('onComplete fires after all 4 number taps for ages 5-7', () => {
    const { onComplete } = renderAnchor('5-7');
    // Tap 1, 2, 3, 4 in sequence
    for (let n = 1; n <= 4; n++) {
      fireEvent.click(screen.getByRole('button', { name: `Tap ${n}` }));
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('onComplete fires for ages 11-13 after selecting body state', async () => {
    const { onComplete } = renderAnchor('11-13');
    fireEvent.click(screen.getByRole('button', { name: /calm/i }));
    // setTimeout 400ms fires the callback — advance fake timers
    act(() => { vi.advanceTimersByTime(500); });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('onComplete fires for ages 14-17 after selecting grounding state', async () => {
    const { onComplete } = renderAnchor('14-17');
    fireEvent.click(screen.getByRole('button', { name: /present/i }));
    act(() => { vi.advanceTimersByTime(500); });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  // ── onComplete fires exactly once — double-tap guard ─────────────────

  it('onComplete fires exactly once on rapid double-tap (3-5)', () => {
    const { onComplete } = renderAnchor('3-5');
    const bear = screen.getByRole('button', { name: /tap the bear belly/i });
    // Tap 3 times then extra
    fireEvent.click(bear);
    fireEvent.click(bear);
    fireEvent.click(bear);
    fireEvent.click(bear); // extra — should be ignored
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('onComplete fires exactly once on double selection for 11-13', () => {
    const { onComplete } = renderAnchor('11-13');
    fireEvent.click(screen.getByRole('button', { name: /calm/i }));
    act(() => { vi.advanceTimersByTime(500); });
    expect(onComplete).toHaveBeenCalledTimes(1);
    // Second click — completedRef prevents double-fire
    fireEvent.click(screen.getByRole('button', { name: /calm/i }));
    act(() => { vi.advanceTimersByTime(500); });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  // ── regulationScore is between 1 and 5 ───────────────────────────────

  it('returns regulationScore between 1 and 5 for ages 3-5', () => {
    const { onComplete } = renderAnchor('3-5');
    const bear = screen.getByRole('button', { name: /tap the bear belly/i });
    fireEvent.click(bear);
    fireEvent.click(bear);
    fireEvent.click(bear);
    const score = onComplete.mock.calls[0]?.[0] as number;
    expect(score).toBeGreaterThanOrEqual(1);
    expect(score).toBeLessThanOrEqual(5);
  });

  // ── TTS behaviour by age band ─────────────────────────────────────────

  it('speak called immediately (0ms delay) for ages 3-5', () => {
    renderAnchor('3-5');
    // No timers run yet — speak should not have been called
    expect(mockSpeak).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(0); });
    expect(mockSpeak).toHaveBeenCalledTimes(1);
  });

  it('speak NOT called before 3000ms for ages 5-7', () => {
    renderAnchor('5-7');
    act(() => { vi.advanceTimersByTime(2999); });
    expect(mockSpeak).not.toHaveBeenCalled();
  });

  it('speak called after 3000ms delay for ages 5-7', () => {
    renderAnchor('5-7');
    act(() => { vi.advanceTimersByTime(3000); });
    expect(mockSpeak).toHaveBeenCalledTimes(1);
  });

  it('speak NOT called on mount for ages 8-10', () => {
    renderAnchor('8-10');
    // Only advance briefly — no TTS timer should exist for 8-10
    act(() => { vi.advanceTimersByTime(500); });
    expect(mockSpeak).not.toHaveBeenCalled();
  });

  it('speak NOT called on mount for ages 11-13', () => {
    renderAnchor('11-13');
    act(() => { vi.advanceTimersByTime(500); });
    expect(mockSpeak).not.toHaveBeenCalled();
  });

  it('speak NOT called on mount for ages 14-17', () => {
    renderAnchor('14-17');
    act(() => { vi.advanceTimersByTime(500); });
    expect(mockSpeak).not.toHaveBeenCalled();
  });

  it('speak called when tap-to-hear button clicked for ages 8-10', () => {
    renderAnchor('8-10');
    fireEvent.click(screen.getByRole('button', { name: /tap to hear/i }));
    expect(mockSpeak).toHaveBeenCalledTimes(1);
  });
});

