// @languagebee-mode
/**
 * LanguageBee — build-time audio asset ids (C3). Pure.
 *
 * The id is derived from the variety and the exact script, so the build-time
 * ElevenLabs script can find missing or changed audio and regenerate only that.
 */
import type { AudioLine } from '../types/taskPack';

/** FNV-1a 32-bit hash — stable across runtimes, not cryptographic. */
function fnv1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function audioAssetId(variety: string, lines: readonly AudioLine[]): string {
  const canonical = lines.map((line) => `${line.speakerId}\u241f${line.text.normalize('NFC').trim()}`).join('\u241e');
  return `${variety}/${fnv1a(canonical)}`;
}

/** Word count of a script (limits per level are enforced by content compliance). */
export function scriptWordCount(lines: readonly AudioLine[]): number {
  return lines.reduce((total, line) => total + line.text.trim().split(/\s+/).filter(Boolean).length, 0);
}
