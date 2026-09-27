// @languagebee-mode
/**
 * LanguageBee — shared helpers and context for content compliance. Pure.
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { TaskResponseMode } from '../types/skillEvidence';
import type { CanDoCatalogue, Cast } from '../types/contentCatalogue';

export interface ComplianceIssue {
  /** Task / statement / cast member id, or '*' for container-level issues. */
  readonly taskId: string;
  readonly rule: string;
  readonly message: string;
}

export interface ContentComplianceContext {
  /** Every support/UI locale (from LanguageBee i18n). */
  readonly supportLocales: readonly string[];
  /** Instruction template id → response modes it fits. */
  readonly instructionTemplates: Readonly<Record<string, { readonly responseModes: readonly TaskResponseMode[] }>>;
  readonly canDo: CanDoCatalogue;
  readonly cast: Cast;
}

export const hasText = (value: string | undefined): boolean =>
  typeof value === 'string' && value.trim().length > 0;

/** Locales from `locales` that `value` does not provide as non-empty text. */
export function missingLocales(value: LocalizedString | undefined, locales: readonly string[]): string[] {
  const record = (value ?? {}) as Record<string, string | undefined>;
  return locales.filter((locale) => !hasText(record[locale]));
}

/** Support languages a child can have for this target (support never equals target). */
export function supportLocalesFor(targetLanguage: string, supportLocales: readonly string[]): string[] {
  return supportLocales.filter((locale) => locale !== targetLanguage);
}

export function duplicateIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) duplicates.push(id);
    seen.add(id);
  }
  return duplicates;
}
