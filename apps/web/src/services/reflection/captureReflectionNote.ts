/**
 * captureReflectionNote — thin, UI-agnostic handler for free-text reflections.
 *
 * Builds the ReflectionRecordInput and delegates to ReflectionService. Never
 * touches storage/consent directly; never logs learner text; never blocks the
 * flow. Empty/whitespace notes are dropped by the service (reason: empty-text).
 */

import type { ReflectionService, SaveReflectionResult } from '@pequemente/reflection';
import { reflectionKindForBand } from '@pequemente/reflection';
import type { AgeBand } from '@pequemente/config/ageBands';

export interface CaptureNoteContext {
  childProfileId: string;
  sessionId: string;
  questionId: string;
  deviceId: string;
  ageBand: AgeBand;
  moduleId: string;
}

/**
 * Resolve the identity a reflection is filed under.
 * - `profileId` is the LEARNER identity (authenticated/demo child profile).
 * - `deviceId` is DEVICE identity — never a learner identity on its own.
 * When no learner profile exists yet, we file under an explicitly local/demo
 * scoped id so it is never mistaken for an authenticated child profile. This id
 * stays local (Phase A) and must NOT be synced as a real child profile.
 */
export function resolveLocalProfileId(profileId: string | undefined, deviceId: string): string {
  return profileId ?? `demo-local:${deviceId}`;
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
    // Kind comes from the shared age strategy (DRY) — frozen at capture so a
    // later age-band change never reinterprets this record. LD only surfaces
    // the textarea for 11+, where the strategy resolves to 'free-text'.
    kind: reflectionKindForBand(ctx.ageBand),
    ageBand: ctx.ageBand,
    text: note,
  });
}
