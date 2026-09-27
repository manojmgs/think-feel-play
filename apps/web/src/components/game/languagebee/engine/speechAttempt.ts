// @languagebee-mode
/**
 * LanguageBee — speech attempt policy (D12, copilot-instructions §18).
 *
 * A child must never be scored down because the recogniser misheard them:
 *   - a clear match is scored (it only counts as EVIDENCE when recognition is confident);
 *   - an unclear mismatch is not scored at all — the child simply tries again;
 *   - only a confident mismatch becomes a "needs practice" attempt.
 * Pure: no React, no browser APIs.
 */

/** Minimum recogniser confidence (0–1) for an attempt to count as level evidence. */
export const MIN_SPEECH_CONFIDENCE_FOR_EVIDENCE = 0.6;

/** Transcripts shorter than this are treated as "no usable speech". */
const MIN_TRANSCRIPT_LENGTH = 2;

export type SpeechAttemptOutcome = 'score' | 'retry';

export interface SpeechAttemptInput {
  readonly transcript: string;
  /** Recogniser confidence 0–1, or null when the engine does not report one. */
  readonly confidence: number | null;
  /** Whether the transcript matched the target closely enough. */
  readonly matchesTarget: boolean;
}

export interface SpeechAttemptDecision {
  readonly outcome: SpeechAttemptOutcome;
  /** True only for a scored attempt with confident recognition. */
  readonly countsAsEvidence: boolean;
}

export function isConfidentRecognition(confidence: number | null): boolean {
  return confidence !== null && confidence >= MIN_SPEECH_CONFIDENCE_FOR_EVIDENCE;
}

export function decideSpeechAttempt(input: SpeechAttemptInput): SpeechAttemptDecision {
  if (input.transcript.trim().length < MIN_TRANSCRIPT_LENGTH) {
    return { outcome: 'retry', countsAsEvidence: false };
  }
  const confident = isConfidentRecognition(input.confidence);
  if (!input.matchesTarget && !confident) {
    return { outcome: 'retry', countsAsEvidence: false };
  }
  return { outcome: 'score', countsAsEvidence: confident };
}
