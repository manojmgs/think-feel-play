/**
 * Session Domain Events — Game Sessions bounded context
 */

import type { DomainEvent } from './DomainEvent';

export interface SessionCompletedPayload {
  readonly sessionId: number;
  readonly profileId: number;
  readonly moduleId: string;
  readonly score: number;
  readonly totalQuestions: number;
  readonly correctAnswers: number;
  readonly durationMs: number;
}

export interface QuestionAttemptRecordedPayload {
  readonly sessionId: number;
  readonly profileId: number;
  readonly questionCount: number;
}

export const SESSION_DOMAIN_EVENTS = {
  SESSION_COMPLETED: 'session.completed',
  QUESTION_ATTEMPT_RECORDED: 'session.question-attempt-recorded',
} as const;

export function sessionCompleted(payload: SessionCompletedPayload): DomainEvent<SessionCompletedPayload> {
  return {
    eventName: SESSION_DOMAIN_EVENTS.SESSION_COMPLETED,
    occurredAt: new Date(),
    payload,
  };
}

export function questionAttemptRecorded(payload: QuestionAttemptRecordedPayload): DomainEvent<QuestionAttemptRecordedPayload> {
  return {
    eventName: SESSION_DOMAIN_EVENTS.QUESTION_ATTEMPT_RECORDED,
    occurredAt: new Date(),
    payload,
  };
}

