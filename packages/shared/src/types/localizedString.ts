/**
 * LocalizedString — canonical multi-language string type.
 *
 * MANDATORY RULE (MODULE_BIBLE §13.2 + copilot-instructions):
 *   ALL user-facing text in question/scenario data MUST use this type.
 *   `en` is strictly REQUIRED.
 *   `hi` and `es` are REQUIRED by policy for all authored content.
 *   They are typed optional here to support gradual migration,
 *   but compliance tests enforce their presence (MODULE_BIBLE §14).
 *
 * NEVER write plain `string` for user-facing content in data files.
 * NEVER use inline ternary: `lang === 'hi' ? '...' : '...'`
 * ALWAYS use `tField(field, lang)` from the module's i18n.ts.
 *
 * @example
 * const title: LocalizedString = {
 *   en: 'What does Teddy Bear do?',
 *   hi: 'टेडी बेयर क्या करता है?',
 *   es: '¿Qué hace el oso de peluche?',
 * };
 */
export type LocalizedString = {
  /** English — REQUIRED */
  en: string;
  /**
   * Hindi — REQUIRED by policy for all authored content.
   * Optional in type to allow gradual migration.
   * @compliance Missing hi = compliance failure (enforced by tests)
   */
  hi?: string;
  /**
   * Spanish — REQUIRED by policy for all authored content.
   * Optional in type to allow gradual migration.
   * @compliance Missing es = compliance failure (enforced by tests)
   */
  es?: string;
  /**
   * French — REQUIRED for content authored via concept4().
   * Optional in type to allow gradual migration of older content.
   */
  fr?: string;
  /** Arabic — optional extended locale */
  ar?: string;
  /** German — optional extended locale */
  de?: string;
};

/**
 * Helper: resolve a LocalizedString to the requested language.
 * Falls back to English if the requested locale is missing.
 */
export function tField(
  field: LocalizedString,
  lang: string,
): string {
  return (field as Record<string, string>)[lang] ?? field.en;
}

/** All supported locales — ordered by priority. */
export type SupportedLocale = 'en' | 'hi' | 'es' | 'fr' | 'ar' | 'de';

/** Minimum required locales for any authored content (enforced by compliance tests). */
export const REQUIRED_LOCALES: readonly SupportedLocale[] = ['en', 'hi', 'es'] as const;

/**
 * Check if a LocalizedString has all required locales.
 * Used by compliance tests and validators.
 */
export function isLocalizationComplete(field: LocalizedString): boolean {
  return REQUIRED_LOCALES.every(locale => {
    const val = (field as Record<string, string>)[locale];
    return typeof val === 'string' && val.trim().length > 0;
  });
}


