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
    expect(visibleText[0]).not.toMatch(/\bA1\b|Available learning levels/i);
    expect(visibleText[0]).not.toMatch(/up to|for your age/i);
  });

  it('lets English be selected as a target and excludes non-pilot languages', () => {
    const { container } = render(
      <LanguageSelector
        ageBand="8-10"
        activeLanguage="es"
        selectedLanguage="es"
        languageProgress={{ es: defaultLanguageCEFRProgress('es') }}
        onSelectLanguage={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    const languageButtons = [...container.querySelectorAll('button')];
    const englishButton = languageButtons.find(button => button.textContent?.includes('English'));

    expect(englishButton).toBeDefined();
    expect(englishButton?.disabled).toBe(false);
    expect(container.textContent).not.toMatch(/French|Hindi/);
  });

  it('marks Spanish as the support language when Spanish UI is selecting a target', () => {
    const { container } = render(
      <LanguageSelector
        ageBand="8-10"
        activeLanguage="en"
        selectedLanguage="en"
        selectionMode="target"
        disabledLanguage="es"
        languageProgress={{}}
        onSelectLanguage={vi.fn()}
        onClose={vi.fn()}
        uiLang="es"
      />,
    );
    const buttons = [...container.querySelectorAll('button')];
    const spanishButton = buttons.find(button => button.textContent?.includes('Spanish'));
    const englishButton = buttons.find(button => button.textContent?.includes('English'));

    expect(spanishButton?.disabled).toBe(true);
    expect(spanishButton?.textContent).toContain('Tu idioma');
    expect(englishButton?.disabled).toBe(false);
    expect(englishButton?.textContent).not.toContain('Tu idioma');
  });

  it('marks English as the support language when English UI is selecting a target', () => {
    const { container } = render(
      <LanguageSelector
        ageBand="8-10"
        activeLanguage="es"
        selectedLanguage="es"
        selectionMode="target"
        disabledLanguage="en"
        languageProgress={{}}
        onSelectLanguage={vi.fn()}
        onClose={vi.fn()}
        uiLang="en"
      />,
    );
    const buttons = [...container.querySelectorAll('button')];
    const englishButton = buttons.find(button => button.textContent?.includes('English'));
    const spanishButton = buttons.find(button => button.textContent?.includes('Spanish'));

    expect(englishButton?.disabled).toBe(true);
    expect(englishButton?.textContent).toContain('Your language');
    expect(spanishButton?.disabled).toBe(false);
    expect(spanishButton?.textContent).not.toContain('Your language');
  });

  it('localizes the target language name in the onboarding confirmation', () => {
    const cases = [
      { uiLang: 'en', selectedLanguage: 'es', expected: 'Start learning Spanish!' },
      { uiLang: 'es', selectedLanguage: 'en', expected: 'Empezar a aprender inglés!' },
    ] as const;

    for (const { uiLang, selectedLanguage, expected } of cases) {
      const { container, unmount } = render(
        <LanguageSelector
          ageBand="8-10"
          activeLanguage={selectedLanguage}
          selectedLanguage={selectedLanguage}
          selectionMode="target"
          languageProgress={{}}
          onSelectLanguage={vi.fn()}
          onClose={vi.fn()}
          isOnboarding
          uiLang={uiLang}
        />,
      );
      const confirmButton = [...container.querySelectorAll('button')]
        .find(button => button.textContent?.includes(expected));

      expect(confirmButton).toBeDefined();
      unmount();
    }
  });
});
