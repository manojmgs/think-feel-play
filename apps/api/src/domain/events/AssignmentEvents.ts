/**
 * Assignment Domain Events
 */

import type { DomainEvent } from './DomainEvent';

export interface AssignmentCreatedPayload {
  readonly assignmentId: number;
  readonly teacherUserId: number;
  readonly gameType: string;
  readonly targetProfileIds: number[];
}

export interface AssignmentSubmittedPayload {
  readonly assignmentId: number;
  readonly profileId: number;
  readonly score: number;
}

export interface AssignmentGradedPayload {
  readonly assignmentId: number;
  readonly profileId: number;
  readonly score: number;
}

export const ASSIGNMENT_DOMAIN_EVENTS = {
  ASSIGNMENT_CREATED: 'assignment.created',
  ASSIGNMENT_SUBMITTED: 'assignment.submitted',
  ASSIGNMENT_GRADED: 'assignment.graded',
} as const;

export function assignmentCreated(payload: AssignmentCreatedPayload): DomainEvent<AssignmentCreatedPayload> {
  return { eventName: ASSIGNMENT_DOMAIN_EVENTS.ASSIGNMENT_CREATED, occurredAt: new Date(), payload };
}

export function assignmentSubmitted(payload: AssignmentSubmittedPayload): DomainEvent<AssignmentSubmittedPayload> {
  return { eventName: ASSIGNMENT_DOMAIN_EVENTS.ASSIGNMENT_SUBMITTED, occurredAt: new Date(), payload };
}

export function assignmentGraded(payload: AssignmentGradedPayload): DomainEvent<AssignmentGradedPayload> {
  return { eventName: ASSIGNMENT_DOMAIN_EVENTS.ASSIGNMENT_GRADED, occurredAt: new Date(), payload };
}

