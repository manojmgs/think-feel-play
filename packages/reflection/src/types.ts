/**
 * Reflection domain types for @pequemente/reflection.
 *
 * Reflection is a first-class session step (MODULE_BIBLE §16). The *shape* of a
 * reflection is age-banded:
 *   3-5   proto-metacognition (prediction / confidence)  -> emoji-face
 *   6-7   binary metacognition (know vs guess)           -> know-or-guess
 *   8-10  strategy awareness (multiple-choice)           -> strategy-mc
 *   11-18 written reflection (free text)                 -> free-text
 *
 * These are pure types + constants. No React, no browser, no I/O.
 *
 * @module types
 */

import type { AgeBand } from '@pequemente/config/ageBands';

/** The four canonical reflection input shapes, one per developmental tier. */
export type ReflectionKind =
  | 'emoji-face'
  | 'know-or-guess'
  | 'strategy-mc'
  | 'free-text';

/** Sensitivity classification — drives which capture is consent-gated. */
export type ReflectionSensitivity = 'metadata' | 'free-text';

/** Schema version stamped on every entry for forward-compatible migration. */
export const REFLECTION_SCHEMA_VERSION = 1;

/**
 * A single captured reflection. `text` is ONLY ever populated for free-text
 * reflections AND only when the store is permitted to retain it. Lower tiers
 * never produce free text and never set this field.
 *
 * Sync-ready: stable `reflectionId` + deterministic `idempotencyKey` mean
 * adapters never depend on IndexedDB auto-increment ids and retries/tabs are
 * de-duplicated. `ageBandAtCapture` + `reflectionKindAtCapture` freeze how the
 * entry must be interpreted even if the child's age band later changes.
 */
export interface ReflectionEntry {
  reflectionId: string;
  childProfileId: string;
  sessionId: string;
  moduleId: string;
  questionId: string;
  deviceId: string;
  /** Selected option id for emoji-face / know-or-guess / strategy-mc. */
  choiceId: string | null;
  /** Optional free text (11+). Never persisted without retention permission. */
  text: string | null;
  /** Revision counter for the text body (1 = first write). */
  textVersion: number;
  /** Whether the gate ran at all (always recorded — never PII). */
  fired: boolean;
  ageBandAtCapture: AgeBand;
  reflectionKindAtCapture: ReflectionKind;
  idempotencyKey: string;
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
}

/** Caller-supplied payload; service stamps ids, timestamps, schema + key. */
export interface ReflectionRecordInput {
  childProfileId: string;
  sessionId: string;
  moduleId: string;
  questionId: string;
  deviceId: string;
  kind: ReflectionKind;
  ageBand: AgeBand;
  choiceId?: string | null;
  text?: string | null;
}

/** Free-text reflections are capped to keep them shame-free and lightweight. */
export const REFLECTION_TEXT_MAX_LEN = 500;

/** Why a free-text body was not stored (never contains learner text). */
export type ReflectionSaveReason =
  | 'empty-text'
  | 'max-length'
  | 'consent-denied'
  | 'storage-unavailable'
  | 'validation-error'
  | 'store-error'
  | 'metadata-only';

/** Structured outcome so callers know exactly what persisted. */
export interface SaveReflectionResult {
  success: boolean;
  metadataSaved: boolean;
  textSaved: boolean;
  entry?: ReflectionEntry;
  reason?: ReflectionSaveReason;
  /** Safe diagnostics only — never learner-authored text. */
  error?: unknown;
}
