export const SUPPORTED_CONTENT_LOCALES = ["en","es","fr","de","hi","ar"] as const;

export type SupportedContentLocale = typeof SUPPORTED_CONTENT_LOCALES[number];

export function isSupportedContentLocale(locale: string): boolean {
  return (SUPPORTED_CONTENT_LOCALES as readonly string[]).includes(locale);
}

export function getSupportedContentLocales(): SupportedContentLocale[] {
  return Array.from(SUPPORTED_CONTENT_LOCALES) as SupportedContentLocale[];
}
