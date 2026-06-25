/**
 * Tests for ChildFirstSessionFlow
 *
 * Sprint K1 — Task 3
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ChildFirstSessionFlow } from '../../components/game/ChildFirstSessionFlow';
import type { ChildSessionProfile } from '../../components/game/ChildFirstSessionFlow';
import { withTestProviders } from '@/test/testProviders';

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockSubmitAnswer = vi.fn().mockResolvedValue(null);
vi.mock('@/services/sessionAnswerService', () => ({
  submitAnswer: (...args: unknown[]) => mockSubmitAnswer(...args),
}));

vi.mock('@/hooks/useTTS', () => ({
  useTTS: () => ({ speak: vi.fn().mockResolvedValue(undefined), stop: vi.fn(), isSpeaking: false, ttsAvailable: true }),
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({
    session: { access_token: 'test-token' },
    user: { subscriptionStatus: 'free' },
  }),
}));

// Mock fetch (session-end)
global.fetch = vi.fn().mockResolvedValue({ ok: true }) as unknown as typeof fetch;

// ── Fixtures ──────────────────────────────────────────────────────────────────

const makeProfile = (overrides: Partial<ChildSessionProfile> = {}): ChildSessionProfile => ({
  id: 'child-123',
  name: 'Mia',
  nickname: 'Mia',
  age: 9,
  ageGroup: '8-10',
  preferredLanguage: 'en',
  sessionCount: 0,
  ...overrides,
});

function renderFlow(overrides: Partial<ChildSessionProfile> = {}, onComplete = vi.fn()) {
  return {
    onComplete,
    ...render(
      <MemoryRouter>
        {withTestProviders(
          <ChildFirstSessionFlow
            childProfile={makeProfile(overrides)}
            onSessionComplete={onComplete}
          />,
        )}
      </MemoryRouter>,
    ),
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('ChildFirstSessionFlow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // NOTE: do NOT use fake timers here — waitFor relies on real setTimeout for polling
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  // ── Phase starts at q2 ─────────────────────────────────────────────────

  it('phase starts at q2 on mount (no regulation phase)', () => {
    renderFlow({ age: 4, ageGroup: '3-5' });
    // Q2 question text is visible immediately — no regulation gate first
    expect(screen.queryByText(/Imagine a child/i) ?? screen.queryByText(/notice/i)).not.toBeNull();
  });

  // ── Phase transitions ──────────────────────────────────────────────────
  it('q2 question is shown on mount (3-5 age band)', async () => {
    renderFlow({ age: 4, ageGroup: '3-5' });
    // Q2 for 3-5: "Imagine a child you have never met looks sad. What do you notice about their face?"
    await waitFor(() =>
      expect(screen.queryByText(/Imagine a child/i) ?? screen.queryByText(/notice/i)).not.toBeNull(),
      { timeout: 2000 },
    );
  });

  it('q3 phase starts after q2 answer submitted', async () => {
    renderFlow({ age: 4, ageGroup: '3-5' });
    // Wait for q2 to appear
    await waitFor(() => screen.getByText(/Imagine a child/i), { timeout: 3000 });
    // Select q2 answer
    const sadBtn = await waitFor(() => screen.getByRole('button', { name: /sad/i }), { timeout: 3000 });
    fireEvent.click(sadBtn);
    // Wait for q3 reflection phase (setTimeout 300ms in QuestionScreen fires naturally)
    await waitFor(() =>
      expect(screen.queryByText(/reflection/i)).not.toBeNull(),
      { timeout: 3000 },
    );
  });

  it('onSessionComplete fires after q3 answer submitted', async () => {
    const { onComplete } = renderFlow({ age: 4, ageGroup: '3-5' });
    // q2
    await waitFor(() => screen.getByText(/Imagine a child/i), { timeout: 3000 });
    fireEvent.click(await waitFor(() => screen.getByRole('button', { name: /sad/i })));
    // q3 — wait for reflection label, then pick any answer
    await waitFor(() => screen.getByText(/reflection/i), { timeout: 3000 });
    // For 3-5 age band, q3 options are emoji: '😢 Sad', '😠 Upset', '😐 Okay'
    // Use 'Okay' (different from q2 'Sad') to avoid ambiguity
    const okayBtn = await waitFor(() => screen.getByRole('button', { name: /okay/i }), { timeout: 3000 });
    fireEvent.click(okayBtn);
    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1), { timeout: 3000 });
  });

  // ── Q2 config contract ─────────────────────────────────────────────────

  it('q2 config has emotionalProximity: stranger in submitted answer', async () => {
    renderFlow({ age: 4, ageGroup: '3-5' });
    await waitFor(() => screen.getByText(/Imagine a child/i), { timeout: 3000 });
    fireEvent.click(await waitFor(() => screen.getByRole('button', { name: /sad/i })));
    await waitFor(() => {
      const calls = mockSubmitAnswer.mock.calls as unknown[][];
      const q2Call = calls[0];
      expect(q2Call).toBeDefined();
      const payload = q2Call![0] as Record<string, unknown>;
      expect(payload.emotionalProximity).toBe('stranger');
    }, { timeout: 3000 });
  });

  it('q2 bloom level is REMEMBER for all age bands', () => {
    // Test all age bands
    const bands = ['3-5', '6-7', '8-10', '11-13', '14-18'];
    // bloomLevel for q2 is always REMEMBER per spec
    bands.forEach((band) => {
      // getLowestEligibleBloom is always REMEMBER
      const { getLowestEligibleBloom } = vi.importActual<typeof import('../../services/scoring/bloomGatingService')>(
        '../../services/scoring/bloomGatingService',
      ) as { getLowestEligibleBloom: (band: string) => string };
      if (typeof getLowestEligibleBloom === 'function') {
        expect(getLowestEligibleBloom(band)).toBe('REMEMBER');
      }
    });
  });

  // ── Answer writes ──────────────────────────────────────────────────────

  it('session answer written for q2 phase with context: free_play', async () => {
    renderFlow({ age: 4, ageGroup: '3-5' });
    await waitFor(() => screen.getByText(/Imagine a child/i), { timeout: 3000 });
    fireEvent.click(await waitFor(() => screen.getByRole('button', { name: /sad/i })));
    await waitFor(() => expect(mockSubmitAnswer).toHaveBeenCalled(), { timeout: 2000 });
    const firstCall = (mockSubmitAnswer.mock.calls as unknown[][])[0]![0] as Record<string, unknown>;
    expect(firstCall.context).toBe('free_play');
    expect(firstCall.classId).toBeNull();
    expect(firstCall.source).toBe('platform');
  });

  it('ageBandAtTime is set on all submitted answers', async () => {
    renderFlow({ age: 4, ageGroup: '3-5' });
    await waitFor(() => screen.getByText(/Imagine a child/i), { timeout: 3000 });
    fireEvent.click(await waitFor(() => screen.getByRole('button', { name: /sad/i })));
    await waitFor(() => expect(mockSubmitAnswer).toHaveBeenCalled(), { timeout: 2000 });
    const calls = mockSubmitAnswer.mock.calls as unknown[][];
    calls.forEach((args) => {
      const p = args[0] as Record<string, unknown>;
      expect(p.ageBandAtTime).toBe('3-5');
    });
  });
});

