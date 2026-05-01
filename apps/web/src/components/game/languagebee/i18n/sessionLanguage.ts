import { resolveSupportedLanguage, type SupportedLanguageCode } from '@/i18n/languageRegistry';
import type { LanguageSessionKey } from '../types/languageBeeLanguage';

/**
 * Resolve any incoming app locale to a supported base UI language for LanguageBee.
 * Regional tags fall back to their base language and then to English.
 */
export function resolveLanguageBeeUiLanguage(raw?: string | null): SupportedLanguageCode {
  return resolveSupportedLanguage(raw);
}

/**
 * Resolve the language that should drive definitions, prompts, and comfort text.
 * Prefers the session support language and otherwise falls back to the normalized UI language.
 */
export function resolveLanguageBeeInstructionLanguage(
  sessionKey?: Pick<LanguageSessionKey, 'supportLanguage'>,
  uiLang?: string | null,
): string {
  return sessionKey?.supportLanguage ?? resolveLanguageBeeUiLanguage(uiLang);
}

