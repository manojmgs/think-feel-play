/**
 * Normalization utilities for security answers.
 *
 * Keep consistent to avoid i18n drift:
 * - Trim
 * - Lowercase
 * - Collapse internal whitespace
 */

export function normalizeSecurityAnswer(input: string): string {
  return input
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

