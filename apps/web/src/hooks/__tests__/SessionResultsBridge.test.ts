/**
 * SessionResultsBridge — Unit Tests
 *
 * Verifies the bridge converts SessionSummary to UnifiedGameSession format.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { bridgeSessionToLegacy } from '../../infra/SessionResultsBridge';
import { UnifiedSessionService } from '@/services/game/UnifiedSessionService';
import type { SessionSummary } from '@pequemente/pedagogy';

// Mock the UnifiedSessionService
vi.mock('@/services/game/UnifiedSessionService', () => ({
  UnifiedSessionService: {
    saveSession: vi.fn(),
  },
}));

function makeSummary(overrides: Partial<SessionSummary> = {}): SessionSummary {
  return {
    sessionId: 'session_123',
    profileId: 'kid-1',
    moduleId: 'think-feel',
    duration: { totalMs: 300000, activeMs: 280000, avgResponseMs: 3000 },
    performance: { totalQuestions: 10, correctAnswers: 7, accuracy: 0.7, highestDifficulty: 'medium' },
    skills: { covered: ['eq.empathy', 'eq.emotion-awareness'], improved: ['eq.empathy'], needsAttention: [] },
    patterns: [],
    completedAt: Date.now(),
    ...overrides,
  };
}

describe('SessionResultsBridge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls UnifiedSessionService.saveSession with correct gameId', () => {
    bridgeSessionToLegacy(makeSummary());

    expect(UnifiedSessionService.saveSession).toHaveBeenCalledTimes(1);
    const arg = (UnifiedSessionService.saveSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg.gameId).toBe('think-feel');
    expect(arg.gameName).toBe('Think & Feel');
    expect(arg.gameCategory).toBe('eq');
  });

  it('maps accuracy to percentage score', () => {
    bridgeSessionToLegacy(makeSummary({ performance: { totalQuestions: 10, correctAnswers: 8, accuracy: 0.8, highestDifficulty: 'hard' } }));

    const arg = (UnifiedSessionService.saveSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg.score).toBe(80);
    expect(arg.difficulty).toBe('hard');
  });

  it('maps subSkillIds to legacy SkillCategory', () => {
    bridgeSessionToLegacy(makeSummary({ skills: { covered: ['eq.empathy', 'logic.problem-solving'], improved: [], needsAttention: [] } }));

    const arg = (UnifiedSessionService.saveSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg.skillsPracticed).toContain('empathy');
    expect(arg.skillsPracticed).toContain('problem-solving');
  });

  it('includes subSkillIdsPracticed from covered skills', () => {
    bridgeSessionToLegacy(makeSummary());

    const arg = (UnifiedSessionService.saveSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg.subSkillIdsPracticed).toContain('eq.empathy');
    expect(arg.subSkillIdsPracticed).toContain('eq.emotion-awareness');
  });

  it('handles unknown moduleId gracefully', () => {
    bridgeSessionToLegacy(makeSummary({ moduleId: 'future-game-xyz' }));

    const arg = (UnifiedSessionService.saveSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg.gameId).toBe('future-game-xyz');
    expect(arg.gameName).toBe('future-game-xyz');
  });

  it('defaults to emotion-awareness when no skills map', () => {
    bridgeSessionToLegacy(makeSummary({ skills: { covered: ['unknown.skill'], improved: [], needsAttention: [] } }));

    const arg = (UnifiedSessionService.saveSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg.skillsPracticed).toContain('emotion-awareness');
  });
});

