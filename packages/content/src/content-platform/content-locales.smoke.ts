import { SUPPORTED_CONTENT_LOCALES, isSupportedContentLocale, getSupportedContentLocales } from "./content-locales";

const expected = ["en", "es", "fr", "de", "hi", "ar"];
for (const loc of expected) {
  if (!SUPPORTED_CONTENT_LOCALES.includes(loc as any)) throw new Error(`${loc} missing from SUPPORTED_CONTENT_LOCALES`);
  if (!isSupportedContentLocale(loc)) throw new Error(`isSupportedContentLocale failed for ${loc}`);
}

if (isSupportedContentLocale("xx")) throw new Error("isSupportedContentLocale returned true for unknown locale");

const copy = getSupportedContentLocales();
if ((copy as unknown) === (SUPPORTED_CONTENT_LOCALES as unknown)) throw new Error("getSupportedContentLocales returned original reference");
(copy as unknown as string[]).push("xx");
if ((SUPPORTED_CONTENT_LOCALES as readonly string[]).includes("xx")) throw new Error("getSupportedContentLocales returned live reference");

void 0;
