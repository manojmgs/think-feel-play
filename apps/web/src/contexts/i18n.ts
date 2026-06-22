/**
 * Stable app-level language type export.
 * Import this from non-context code instead of reaching into LanguageContext.
 */
import {
  SUPPORTED_LANGUAGE_DEFINITIONS,
  type SupportedLanguageCode,
} from '@/i18n/languageRegistry';

export type SupportedLanguage = SupportedLanguageCode;

export interface LanguageConfig {
  code: SupportedLanguage;
  baseLanguage: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
  direction: 'ltr' | 'rtl';
}

export const supportedLanguages: LanguageConfig[] = SUPPORTED_LANGUAGE_DEFINITIONS.map((language) => ({
  code: language.code,
  baseLanguage: language.baseLanguage,
  name: language.name,
  nativeName: language.nativeName,
  flag: language.flag,
  direction: language.direction,
}));

// Re-export translations from modular system
import { translations } from '@/locales';
export const uiStrings = translations;
