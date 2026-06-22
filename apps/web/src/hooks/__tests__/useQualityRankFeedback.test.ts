/**
 * useQualityRankFeedback — Unit Tests
 *
 * Verifies consequence-based feedback never uses "correct/wrong" language.
 */

import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useQualityRankFeedback } from '../../hooks/useQualityRankFeedback';
import type { AnswerEvaluation } from '@pequemente/pedagogy';

// Wrap in a minimal provider-free test since the hook doesn't use DI
function makeEval(overrides: Partial<AnswerEvaluation>): AnswerEvaluation {
  return {
    correct: false,
    efficiency: 0,
    feedback: '',
    consequence: '',
    ...overrides,
  };
}

describe('useQualityRankFeedback', () => {
  it('returns very-helpful for high efficiency correct answer', () => {
    const { result } = renderHook(() => useQualityRankFeedback());

    const eval1 = makeEval({ correct: true, efficiency: 0.9, feedback: 'The friend smiles.' });
    const feedback = result.current.getFeedback(eval1);

    expect(feedback.type).toBe('very-helpful');
    expect(feedback.sensory).toBe('subtle_positive');
    expect(feedback.message).toBe('The friend smiles.');
  });

  it('returns helpful for moderate efficiency correct answer', () => {
    const { result } = renderHook(() => useQualityRankFeedback());

    const eval1 = makeEval({ correct: true, efficiency: 0.6 });
    const type = result.current.getFeedbackType(eval1);

    expect(type).toBe('helpful');
  });

  it('returns challenging for low efficiency incorrect answer', () => {
    const { result } = renderHook(() => useQualityRankFeedback());

    const eval1 = makeEval({ correct: false, efficiency: 0.1 });
    const feedback = result.current.getFeedback(eval1);

    expect(feedback.type).toBe('challenging');
    expect(feedback.sensory).toBe('encourage');
    // Message should NEVER contain "wrong" or "incorrect"
    expect(feedback.message.toLowerCase()).not.toContain('wrong');
    expect(feedback.message.toLowerCase()).not.toContain('incorrect');
  });

  it('triggers streak sensory for consecutive helpful choices', () => {
    const { result } = renderHook(() => useQualityRankFeedback());

    const eval1 = makeEval({ correct: true, efficiency: 0.9 });
    const feedback = result.current.getFeedback(eval1, 3);

    expect(feedback.sensory).toBe('streak');
  });

  it('triggers mastery sensory for long streaks', () => {
    const { result } = renderHook(() => useQualityRankFeedback());

    const eval1 = makeEval({ correct: true, efficiency: 0.95 });
    const feedback = result.current.getFeedback(eval1, 5);

    expect(feedback.sensory).toBe('mastery');
  });

  it('isHelpfulChoice returns true for efficiency >= 0.5', () => {
    const { result } = renderHook(() => useQualityRankFeedback());

    expect(result.current.isHelpfulChoice(makeEval({ efficiency: 0.5 }))).toBe(true);
    expect(result.current.isHelpfulChoice(makeEval({ efficiency: 0.8 }))).toBe(true);
    expect(result.current.isHelpfulChoice(makeEval({ efficiency: 0.3 }))).toBe(false);
  });

  it('uses consequence text from evaluation when available', () => {
    const { result } = renderHook(() => useQualityRankFeedback());

    const eval1 = makeEval({
      correct: true,
      efficiency: 0.7,
      feedback: 'The friend smiles.',
      consequence: 'Trust grows over time.',
    });
    const feedback = result.current.getFeedback(eval1);

    expect(feedback.consequence).toBe('Trust grows over time.');
    expect(feedback.message).toBe('The friend smiles.');
  });

  it('falls back to pool message when no evaluation feedback', () => {
    const { result } = renderHook(() => useQualityRankFeedback());

    const eval1 = makeEval({ correct: false, efficiency: 0.2, feedback: '' });
    const feedback = result.current.getFeedback(eval1);

    // Should pick from the 'less-helpful' or 'challenging' pool
    expect(feedback.message.length).toBeGreaterThan(0);
    expect(feedback.message.toLowerCase()).not.toContain('wrong');
  });
});

