// @languagebee-mode
/**
 * LanguageBee — free-text reflection capture handler.
 *
 * Reflection Phase A contract: learner-authored free text is IndexedDB-only and
 * MUST flow through the canonical ReflectionService (consent-guarded), never
 * localStorage. This thin, UI-agnostic handler bridges the module-owned
 * ReflectionResult to the shared `captureReflectionNote` path — mirroring the
 * Logic-Detectives pattern.
 *
 * It captures ONLY free text (text-mode, non-empty). Tap-only modalities
 * (confidence / know-guess / strategy) carry no PII and are left entirely to
 * the metadata-only localStorage repository. Younger children never reach this
 * handler (their mode is never 'text'), so they are never forced into free text.
 *
 * Never blocks gameplay, never logs learner text, never touches IndexedDB
 * directly (that lives behind the service).
 */
import type { ReflectionService, SaveReflectionResult } from '@pequemente/reflection';
import {
  captureReflectionNote,
  resolveLocalProfileId,
} from '@/services/reflection/captureReflectionNote';
import type { AgeBand, TargetLanguage, CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { ReflectionResult } from '../engine/reflection';

const MODULE_ID = 'languagebee';

export interface LanguageBeeReflectionIdentity {
  /** Learner identity (authenticated/demo child profile). May be undefined. */
  readonly profileId: string | undefined;
  /** Device identity — never a learner identity on its own. */
  readonly deviceId: string;
  readonly ageBand: AgeBand;
}

/**
 * Stable topic id the reflection is filed against. LanguageBee reflection is
 * session-level (not per-question), so we encode the CEFR concept being
 * reflected on (`{language}-{cefr}`) and fall back to the module id when the
 * language/level is unknown. No PII.
 */
function topicQuestionId(language?: TargetLanguage, cefr?: CEFRLevel): string {
  if (language && cefr) return `${language}-${cefr}`;
  if (language) return language;
  return MODULE_ID;
}

/**
 * Route a completed LanguageBee reflection's free text through the canonical
 * ReflectionService. Returns `null` when there is no learner-authored free text
 * to persist (tap-only mode, skip, or empty text) — the caller then relies on
 * the metadata-only repository alone.
 */
export async function captureLanguageBeeReflection(
  service: ReflectionService,
  identity: LanguageBeeReflectionIdentity,
  result: ReflectionResult,
): Promise<SaveReflectionResult | null> {
  if (result.mode !== 'text') return null;
  const text = result.responseText?.trim();
  if (!text) return null;

  return captureReflectionNote(
    service,
    {
      childProfileId: resolveLocalProfileId(identity.profileId, identity.deviceId),
      sessionId: result.sessionId ?? `lb_${Date.now()}`,
      questionId: topicQuestionId(result.language, result.cefrLevel),
      deviceId: identity.deviceId,
      ageBand: identity.ageBand,
      moduleId: MODULE_ID,
    },
    text,
  );
}
