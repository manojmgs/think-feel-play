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

/** The four canonical reflection input shapes, one per developmental tier. */
export type ReflectionKind =
  | 'emoji-face'
  | 'know-or-guess'
  | 'strategy-mc'
  | 'free-text';

/** Sensitivity classification — drives which capture is consent-gated. */
export type ReflectionSensitivity = 'metadata' | 'free-text';

/**
 * A single captured reflection. `text` is ONLY ever populated for free-text
 * reflections AND only when the store is permitted to retain it. Lower tiers
 * never produce free text and never set this field.
 */
export interface ReflectionEntry {
  childProfileId: string;
  questionId: string;
  kind: ReflectionKind;
  /** Selected option id for emoji-face / know-or-guess / strategy-mc. */
  choiceId: string | null;
  /** Optional free text (11+). Never persisted without retention permission. */
  text: string | null;
  /** Whether the gate ran at all (always recorded — never PII). */
  fired: boolean;
  ageBandAtTime: string;
  createdAt: string;
}

/** Caller-supplied payload; service stamps createdAt + sensitivity. */
export interface ReflectionRecordInput {
  childProfileId: string;
  questionId: string;
  kind: ReflectionKind;
  choiceId?: string | null;
  text?: string | null;
  ageBandAtTime: string;
}

/** Free-text reflections are capped to keep them shame-free and lightweight. */
export const REFLECTION_TEXT_MAX_LEN = 500;
