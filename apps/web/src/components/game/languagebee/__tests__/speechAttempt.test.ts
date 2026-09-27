import { describe, it, expect } from 'vitest';
import {
  MIN_SPEECH_CONFIDENCE_FOR_EVIDENCE,
  decideSpeechAttempt,
  isConfidentRecognition,
} from '../engine/speechAttempt';

const HIGH = 0.9;
const LOW = MIN_SPEECH_CONFIDENCE_FOR_EVIDENCE - 0.1;

describe('decideSpeechAttempt (D12: never scored down for a mishearing)', () => {
  it('asks for a retry when there is no usable speech', () => {
    expect(decideSpeechAttempt({ transcript: ' ', confidence: HIGH, matchesTarget: false }))
      .toEqual({ outcome: 'retry', countsAsEvidence: false });
  });

  it('never scores an unclear mismatch — the child tries again', () => {
    expect(decideSpeechAttempt({ transcript: 'ola', confidence: LOW, matchesTarget: false }))
      .toEqual({ outcome: 'retry', countsAsEvidence: false });
    expect(decideSpeechAttempt({ transcript: 'ola', confidence: null, matchesTarget: false }))
      .toEqual({ outcome: 'retry', countsAsEvidence: false });
  });

  it('scores a confident mismatch as practice evidence', () => {
    expect(decideSpeechAttempt({ transcript: 'perro', confidence: HIGH, matchesTarget: false }))
      .toEqual({ outcome: 'score', countsAsEvidence: true });
  });

  it('scores a match, but counts it as evidence only when recognition is confident', () => {
    expect(decideSpeechAttempt({ transcript: 'hola', confidence: HIGH, matchesTarget: true }))
      .toEqual({ outcome: 'score', countsAsEvidence: true });
    expect(decideSpeechAttempt({ transcript: 'hola', confidence: LOW, matchesTarget: true }))
      .toEqual({ outcome: 'score', countsAsEvidence: false });
    expect(decideSpeechAttempt({ transcript: 'hola', confidence: null, matchesTarget: true }))
      .toEqual({ outcome: 'score', countsAsEvidence: false });
  });
});

describe('isConfidentRecognition', () => {
  it('treats unknown confidence as not confident', () => {
    expect(isConfidentRecognition(null)).toBe(false);
  });

  it('uses an inclusive threshold', () => {
    expect(isConfidentRecognition(MIN_SPEECH_CONFIDENCE_FOR_EVIDENCE)).toBe(true);
    expect(isConfidentRecognition(LOW)).toBe(false);
  });
});
