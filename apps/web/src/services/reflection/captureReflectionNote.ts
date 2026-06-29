/**
 * captureReflectionNote — thin, UI-agnostic handler for free-text reflections.
 *
 * Builds the ReflectionRecordInput and delegates to ReflectionService. Never
 * touches storage/consent directly; never logs learner text; never blocks the
 * flow. Empty/whitespace notes are dropped by the service (reason: empty-text).
 */

import type { ReflectionService, SaveReflectionResult } from '@pequemente/reflection';
import type { AgeBand } from '@pequemente/config/ageBands';

export interface CaptureNoteContext {
  childProfileId: string;
  sessionId: string;
  questionId: string;
  deviceId: string;
  ageBand: AgeBand;
  moduleId: string;
}

export async function captureReflectionNote(
  service: ReflectionService,
  ctx: CaptureNoteContext,
  note: string,
): Promise<SaveReflectionResult> {
  return service.record({
    childProfileId: ctx.childProfileId,
    sessionId: ctx.sessionId,
    moduleId: ctx.moduleId,
    questionId: ctx.questionId,
    deviceId: ctx.deviceId,
    kind: 'free-text',
    // Age band + kind frozen at capture so later age changes never reinterpret.
    ageBand: ctx.ageBand,
    text: note,
  });
}
