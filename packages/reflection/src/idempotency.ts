/**
 * Deterministic idempotency key for reflections.
 *
 * Same logical reflection (one profile, module, session, question, kind) always
 * maps to one key — so retries, two tabs, or a re-mounted gate de-dup safely.
 * NEVER includes free text: the key must be stable and PII-free.
 *
 * @module idempotency
 */

import type { ReflectionKind } from './types';

const DELIMITER = '::';

export interface IdempotencyParts {
  childProfileId: string;
  moduleId: string;
  sessionId: string;
  questionId: string;
  kind: ReflectionKind;
}

export function reflectionIdempotencyKey(p: IdempotencyParts): string {
  return [p.childProfileId, p.moduleId, p.sessionId, p.questionId, p.kind].join(DELIMITER);
}
