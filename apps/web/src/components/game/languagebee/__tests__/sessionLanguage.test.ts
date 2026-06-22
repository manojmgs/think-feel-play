import { describe, expect, it } from 'vitest';
import {
  resolveLanguageBeeInstructionLanguage,
  resolveLanguageBeeUiLanguage,
} from '../i18n/sessionLanguage';

describe('LanguageBee session language bridge', () => {
  it('normalizes regional app locales to supported base UI languages', () => {
    expect(resolveLanguageBeeUiLanguage('fr-CA')).toBe('fr');
    expect(resolveLanguageBeeUiLanguage('es_MX')).toBe('es');
    expect(resolveLanguageBeeUiLanguage('pt-BR')).toBe('en');
  });

  it('prefers the persisted support language for instructional content', () => {
    expect(
      resolveLanguageBeeInstructionLanguage({ supportLanguage: 'hi' }, 'fr-CA'),
    ).toBe('hi');
  });

  it('falls back to the normalized UI language when no support language is present', () => {
    expect(resolveLanguageBeeInstructionLanguage(undefined, 'de-DE')).toBe('de');
  });
});

