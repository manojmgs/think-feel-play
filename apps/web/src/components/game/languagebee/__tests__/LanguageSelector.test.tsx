// @languagebee-mode
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { LanguageSelector } from '../LanguageSelector';
import { defaultLanguageCEFRProgress } from '../engine/adaptiveLevel';

describe('LanguageSelector — age-independent CEFR progress', () => {
  it('shows the same language progress without an age-defined ceiling', () => {
    const visibleText: string[] = [];

    for (const ageBand of ['3-5', '6-7', '8-10', '11-13', '14-18'] as const) {
      const { container, unmount } = render(
        <LanguageSelector
          ageBand={ageBand}
          activeLanguage="es"
          selectedLanguage="es"
          languageProgress={{ es: defaultLanguageCEFRProgress('es') }}
          onSelectLanguage={vi.fn()}
          onClose={vi.fn()}
        />,
      );
      visibleText.push(container.textContent ?? '');
      expect(container.querySelector('.lucide-star')).toBeNull();
      unmount();
    }

    expect(new Set(visibleText).size).toBe(1);
    expect(visibleText[0]).toContain('A1');
    expect(visibleText[0]).toContain('Available learning levels: A1');
    expect(visibleText[0]).not.toMatch(/up to|for your age/i);
  });
});
