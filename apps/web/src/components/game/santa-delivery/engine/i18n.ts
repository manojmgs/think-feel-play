/**
 * Santa's Delivery — Module-level i18n helpers.
 *
 * MODULE_BIBLE.md §13.2: NEVER plain `string` for user-facing content
 * in data files. Use `LocalizedString` and resolve via `tField`.
 *
 * This module owns the level-text resolution layer. Components call
 * `getLevelName(level, lang)` / `getLevelHint(level, lang)` instead of
 * touching `level.name` / `level.hint` directly.
 *
 * Backward-compatible: levels that have NOT yet been migrated to
 * `nameI18n` / `hintI18n` fall back to the plain English `name` / `hint`.
 * A compliance test enforces full coverage for the youngest age band
 * (3-5) where TTS auto-play is mandatory.
 */

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import { tField } from '@pequemente/shared/types/localizedString';
import type { SantaLevel } from '../types/core';
import type { SupportedLanguage } from '@/contexts/LanguageContext';

/** Extension to SantaLevel — additive, optional, backward-compatible. */
export interface LocalizedSantaLevel {
  readonly nameI18n?: LocalizedString;
  readonly hintI18n?: LocalizedString;
}

const lang = (l: SupportedLanguage): string => l;

/**
 * Resolve the level's display name in the given language.
 * Falls back to plain `name` (English) if `nameI18n` is missing.
 */
export const getLevelName = (
  level: SantaLevel & LocalizedSantaLevel,
  language: SupportedLanguage,
): string => {
  if (level.nameI18n) return tField(level.nameI18n, lang(language));
  return level.name;
};

/**
 * Resolve the level's hint in the given language. Empty string when no
 * hint is authored.
 */
export const getLevelHint = (
  level: SantaLevel & LocalizedSantaLevel,
  language: SupportedLanguage,
): string => {
  if (level.hintI18n) return tField(level.hintI18n, lang(language));
  return level.hint ?? '';
};

