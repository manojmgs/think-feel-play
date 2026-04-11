/**
 * Hook: useQualityRankFeedback — Consequence-based feedback from qualityRank.
 *
 * Translates qualityRank (0 = best, higher = less optimal) into
 * consequence-based feedback. NEVER says "correct" or "wrong".
 *
 * Per ARCHITECT.md Commandment #1: "Decisions must have visible consequences,
 * not A/B/C/D" and Commandment #4: "Enable, Not Punish, Failure."
 *
 * Replaces: `correct: boolean` flow in useAnswerHandler.
 *
 * @example
 * const { getFeedbackType, getFeedbackMessage } = useQualityRankFeedback();
 * const type = getFeedbackType(evaluation);      // 'helpful' | 'neutral' | 'less-helpful'
 * const msg = getFeedbackMessage(evaluation);     // "Your choice led to a great outcome!"
 */

import { useCallback, useMemo } from 'react';
import type { AnswerEvaluation } from '@pequemente/pedagogy';

// ── Feedback types (no correct/wrong language) ──

export type FeedbackType = 'very-helpful' | 'helpful' | 'neutral' | 'less-helpful' | 'challenging';

export type FeedbackSensory = 'mastery' | 'streak' | 'subtle_positive' | 'neutral' | 'encourage';

export interface QualityFeedback {
  /** Consequence-based category */
  type: FeedbackType;
  /** Sensory feedback trigger for animations/sounds */
  sensory: FeedbackSensory;
  /** Human-friendly message (age-appropriate) */
  message: string;
  /** The consequence text from the question */
  consequence: string;
}

// ── Internal helpers ──

function rankToFeedbackType(efficiency: number, correct: boolean): FeedbackType {
  if (correct && efficiency >= 0.8) return 'very-helpful';
  if (correct && efficiency >= 0.5) return 'helpful';
  if (correct) return 'neutral';
  if (efficiency >= 0.3) return 'less-helpful';
  return 'challenging';
}

function typeToSensory(type: FeedbackType, streak: number): FeedbackSensory {
  if (type === 'very-helpful' && streak >= 5) return 'mastery';
  if (type === 'very-helpful' && streak >= 3) return 'streak';
  if (type === 'very-helpful' || type === 'helpful') return 'subtle_positive';
  if (type === 'neutral') return 'neutral';
  return 'encourage';
}

const MESSAGES: Record<FeedbackType, readonly string[]> = {
  'very-helpful': [
    'Your choice led to a great outcome!',
    'That really helped the situation!',
    'What a thoughtful choice!',
  ],
  helpful: [
    'That was a helpful choice.',
    'Things are looking better.',
    'Good thinking!',
  ],
  neutral: [
    'Let\'s see what happens next.',
    'The situation stayed about the same.',
    'Interesting choice — let\'s keep going.',
  ],
  'less-helpful': [
    'That made things a bit harder.',
    'Hmm, let\'s see what we can learn from this.',
    'Sometimes things don\'t go as planned — that\'s okay.',
  ],
  challenging: [
    'That was a tough one!',
    'We can learn something from every choice.',
    'Let\'s think about what happened.',
  ],
};

function pickMessage(type: FeedbackType): string {
  const pool = MESSAGES[type];
  return pool[Math.floor(Math.random() * pool.length)];
}

// ── Hook ──

export function useQualityRankFeedback() {
  /**
   * Get full feedback from an AnswerEvaluation.
   */
  const getFeedback = useCallback(
    (evaluation: AnswerEvaluation, consecutiveHelpful: number = 0): QualityFeedback => {
      const type = rankToFeedbackType(evaluation.efficiency, evaluation.correct);
      const sensory = typeToSensory(type, consecutiveHelpful);
      return {
        type,
        sensory,
        message: evaluation.feedback || pickMessage(type),
        consequence: evaluation.consequence,
      };
    },
    [],
  );

  /**
   * Get just the feedback type (for conditional rendering).
   */
  const getFeedbackType = useCallback(
    (evaluation: AnswerEvaluation): FeedbackType => {
      return rankToFeedbackType(evaluation.efficiency, evaluation.correct);
    },
    [],
  );

  /**
   * Check if the choice was "helpful enough" (replaces isCorrect for progress tracking).
   * NOT shown to child — only for internal mastery/analytics.
   */
  const isHelpfulChoice = useCallback(
    (evaluation: AnswerEvaluation): boolean => {
      return evaluation.efficiency >= 0.5;
    },
    [],
  );

  return useMemo(
    () => ({ getFeedback, getFeedbackType, isHelpfulChoice }),
    [getFeedback, getFeedbackType, isHelpfulChoice],
  );
}

