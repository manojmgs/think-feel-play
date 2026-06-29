/**
 * Reflection consent/policy seam.
 *
 * Each capability is an INDEPENDENT flag — analytics never implies text
 * storage, AI never implies cloud sync. Text storage has its own gate. Phase A
 * keeps cloud + AI off; only text storage is configurable.
 *
 * @module policy
 */

import type { AgeBand } from '@pequemente/config/ageBands';
import type { ReflectionKind } from './types';

export interface ReflectionPolicy {
  reflectionTextStorageAllowed: boolean;
  reflectionCloudSyncAllowed: boolean;
  reflectionAiUseAllowed: boolean;
  analyticsAllowed: boolean;
}

/** Context a provider may use to decide policy (no free text — never PII). */
export interface ReflectionPolicyInput {
  childProfileId: string;
  moduleId: string;
  sessionId: string;
  questionId: string;
  reflectionKindAtCapture: ReflectionKind;
  ageBandAtCapture: AgeBand;
}

export interface ReflectionPolicyProvider {
  getPolicy(input: ReflectionPolicyInput): ReflectionPolicy | Promise<ReflectionPolicy>;
}

/** Conservative Phase A defaults: cloud + AI off; text storage configurable. */
export function createDefaultPolicy(textStorageAllowed: boolean): ReflectionPolicy {
  return {
    reflectionTextStorageAllowed: textStorageAllowed,
    reflectionCloudSyncAllowed: false,
    reflectionAiUseAllowed: false,
    analyticsAllowed: false,
  };
}

/** Fixed-policy provider — useful for tests and conservative defaults. */
export class StaticReflectionPolicyProvider implements ReflectionPolicyProvider {
  constructor(private readonly policy: ReflectionPolicy) {}
  getPolicy(): ReflectionPolicy {
    return this.policy;
  }
}
