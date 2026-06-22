/**
 * App language registry.
 *
 * Architecture rule:
 * - App-shell translations are registered centrally.
 * - Module content can opt into the same base languages while keeping
 *   translation packs co-located inside the module.
 * - Regional tags (e.g. fr-CA, es-MX) resolve to a supported base language
 *   today, and can gain dedicated overrides later without changing callers.
 */
export type SupportedLanguageCode = 'en' | 'es' | 'fr' | 'ar' | 'hi' | 'de';

export type LanguageDirection = 'ltr' | 'rtl';

export interface LanguageDefinition {
  readonly code: SupportedLanguageCode;
  readonly baseLanguage: SupportedLanguageCode;
  readonly name: string;
  readonly nativeName: string;
  readonly flag: string;
  readonly direction: LanguageDirection;
  readonly fallbackChain: readonly SupportedLanguageCode[];
}

export const DEFAULT_LANGUAGE: SupportedLanguageCode = 'en';

export const LANGUAGE_REGISTRY: Record<SupportedLanguageCode, LanguageDefinition> = {
  en: {
    code: 'en',
    baseLanguage: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    direction: 'ltr',
    fallbackChain: ['en'],
  },
  es: {
    code: 'es',
    baseLanguage: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    direction: 'ltr',
    fallbackChain: ['es', 'en'],
  },
  fr: {
    code: 'fr',
    baseLanguage: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    direction: 'ltr',
    fallbackChain: ['fr', 'en'],
  },
  ar: {
    code: 'ar',
    baseLanguage: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇦🇪',
    direction: 'rtl',
    fallbackChain: ['ar', 'en'],
  },
  hi: {
    code: 'hi',
    baseLanguage: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    flag: '🇮🇳',
    direction: 'ltr',
    fallbackChain: ['hi', 'en'],
  },
  de: {
    code: 'de',
    baseLanguage: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    direction: 'ltr',
    fallbackChain: ['de', 'en'],
  },
};

export const SUPPORTED_LANGUAGE_CODES = Object.keys(LANGUAGE_REGISTRY) as SupportedLanguageCode[];

export const SUPPORTED_LANGUAGE_DEFINITIONS = SUPPORTED_LANGUAGE_CODES.map(
  (code) => LANGUAGE_REGISTRY[code],
);

function normalizeLanguageTag(raw: string): string {
  return raw.trim().replace(/_/g, '-').toLowerCase();
}

/** Returns true only for supported base language codes. */
export function isSupportedLanguageCode(raw: unknown): raw is SupportedLanguageCode {
  return typeof raw === 'string' && SUPPORTED_LANGUAGE_CODES.includes(raw as SupportedLanguageCode);
}

/**
 * Resolve any locale tag to the currently supported base language.
 * Examples: fr-CA -> fr, es_MX -> es, unknown -> en.
 */
export function resolveSupportedLanguage(
  raw?: string | null,
  fallback: SupportedLanguageCode = DEFAULT_LANGUAGE,
): SupportedLanguageCode {
  if (!raw) {
    return fallback;
  }

  const normalized = normalizeLanguageTag(raw);
  if (isSupportedLanguageCode(normalized)) {
    return normalized;
  }

  const [baseCandidate] = normalized.split('-');
  return isSupportedLanguageCode(baseCandidate) ? baseCandidate : fallback;
}

/**
 * Get the ordered fallback chain for a locale.
 * Regional tags first resolve to their base language, then fall back to English.
 */
export function getLanguageFallbackChain(raw?: string | null): readonly SupportedLanguageCode[] {
  const baseLanguage = resolveSupportedLanguage(raw);
  return LANGUAGE_REGISTRY[baseLanguage].fallbackChain;
}

