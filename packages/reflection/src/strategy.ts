/**
 * Age → reflection-kind Strategy (MODULE_BIBLE §16).
 *
 * Single source of truth for which reflection shape a child sees. Modules MUST
 * call this rather than hardcoding age thresholds. Free text is gated to 11+;
 * younger tiers can never emit `text`.
 *
 * @module strategy
 */

import type { AgeBand } from '@pequemente/config/ageBands';
import type { ReflectionKind, ReflectionSensitivity } from './types';

const KIND_BY_BAND: Record<AgeBand, ReflectionKind> = {
  '3-5': 'emoji-face',
  '6-7': 'know-or-guess',
  '8-10': 'strategy-mc',
  '11-13': 'free-text',
  '14-18': 'free-text',
};

/** Resolve the reflection input shape for an age band. */
export function reflectionKindForBand(band: AgeBand): ReflectionKind {
  return KIND_BY_BAND[band];
}

/** True only for the written tiers (11+). Used to gate the textarea. */
export function allowsFreeText(band: AgeBand): boolean {
  return reflectionKindForBand(band) === 'free-text';
}

/** Sensitivity of a kind: only free text is PII-bearing. */
export function sensitivityFor(kind: ReflectionKind): ReflectionSensitivity {
  return kind === 'free-text' ? 'free-text' : 'metadata';
}
