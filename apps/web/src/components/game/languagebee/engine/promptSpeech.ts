// @languagebee-mode
/**
 * Prompt → speech segments (multilingual TTS) — pure, no React/browser APIs.
 *
 * A LanguageBee prompt is often *bilingual*: an instruction in the child's UI
 * language plus a fragment in the language being learned, e.g.
 *   "Choose the matching adjective: el gato ____"
 *      └ instruction (en) ──────────┘  └ target (es) ┘
 * Reading the whole string with one voice mispronounces half of it. This module
 * splits a prompt into language-tagged {@link SpeechSegment}s so each part is
 * spoken in its own accent (instruction first, then target).
 *
 * The cloze gap becomes a brief spoken *pause* (not silence, not "underscore"),
 * so a fill-the-blank still reads naturally aloud.
 */
import { BLANK_PATTERN } from './cloze';

export interface SpeechSegment {
  /** The text to speak. */
  readonly text: string;
  /** Language code used to pick the voice/accent for this segment. */
  readonly lang: string;
}

/** A trailing comma reads as a short, natural pause in speech synthesis. */
const PAUSE = ',';

/** Replace the cloze gap with a brief spoken pause; tidy spacing/punctuation. */
function gapToPause(text: string): string {
  return text
    .replace(BLANK_PATTERN, ` ${PAUSE} `)
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Build one non-empty, pause-normalized segment (or none if it is just a gap). */
function toSegment(text: string, lang: string): SpeechSegment[] {
  const spoken = gapToPause(text);
  return spoken && spoken !== PAUSE ? [{ text: spoken, lang }] : [];
}

/** Single-language prompt (instruction OR target). The gap becomes a pause. */
export function singleLangSegments(prompt: string, lang: string): SpeechSegment[] {
  return toSegment(prompt, lang);
}

/**
 * Authored "instruction: target-fragment" prompt (e.g. grammar practice).
 * Speaks the instruction in the instruction language, then the target fragment
 * in the target language. When no "<colon><space>" separator is present the
 * whole prompt is treated as the instruction language.
 */
export function instructionThenTargetSegments(
  prompt: string,
  instructionLang: string,
  targetLang: string,
): SpeechSegment[] {
  const sep = prompt.indexOf(': ');
  if (sep < 0) return toSegment(prompt, instructionLang);
  return [
    ...toSegment(prompt.slice(0, sep), instructionLang),
    ...toSegment(prompt.slice(sep + 2), targetLang),
  ];
}

/**
 * Cloze-sentence prompt: spoken in the target language, EXCEPT the meaning-hint
 * fallback ("____ — definition") whose gloss is in the instruction language.
 */
export function clozeSentenceSegments(
  prompt: string,
  targetLang: string,
  instructionLang: string,
): SpeechSegment[] {
  if (prompt.includes(' — ')) return toSegment(prompt, instructionLang);
  return toSegment(prompt, targetLang);
}
