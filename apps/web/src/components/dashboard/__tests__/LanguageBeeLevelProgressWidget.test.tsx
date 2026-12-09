// @languagebee-mode
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LanguageBeeLevelProgressWidget } from '../widgets/LanguageBeeLevelProgressWidget';
import {
  defaultMultiLangState,
  type LanguageProgressStoragePort,
  type MultiLangProgressState,
} from '@/components/game/languagebee/domain/multiLangProgressRepository';
import { defaultLanguageCEFRProgress } from '@/components/game/languagebee/engine/adaptiveLevel';

function memoryStorage(state: MultiLangProgressState | null): LanguageProgressStoragePort {
  const store = new Map<string, string>();
  if (state) store.set(`languagebee_lang_progress_v1:${state.profileId}`, JSON.stringify(state));
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => void store.set(k, v),
  };
}

describe('LanguageBeeLevelProgressWidget — parent CEFR readout', () => {
  it('renders nothing when the child has no LanguageBee progress', () => {
    const { container } = render(
      <LanguageBeeLevelProgressWidget profileId="child-1" ageBand="8-10" storage={memoryStorage(null)} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('shows learning level, next available level, and evidence without claiming proficiency', () => {
    const state = defaultMultiLangState('child-1', 'es');
    state.languageProgress.es!.wordsAtLevel = 18; // 30 needed at A1 → 12 to go
    const storedState = JSON.stringify(state);

    for (const ageBand of ['3-5', '6-7', '8-10', '11-13', '14-18']) {
      const storage = memoryStorage(state);
      const { unmount } = render(
        <LanguageBeeLevelProgressWidget profileId="child-1" ageBand={ageBand} storage={storage} />,
      );
      expect(screen.getByText('🇪🇸 Spanish')).toBeTruthy();
      expect(screen.getByText('Current learning level: A1')).toBeTruthy();
      expect(screen.getByText('Next available level: A2')).toBeTruthy();
      expect(screen.getByText(/12 more practice words toward A2/)).toBeTruthy();
      expect(screen.getByText(/not proof of demonstrated CEFR proficiency/)).toBeTruthy();
      expect(storage.getItem('languagebee_lang_progress_v1:child-1')).toBe(storedState);
      unmount();
    }
  });

  it('labels both pilot directions distinctly for parents', () => {
    const state = defaultMultiLangState('child-1', 'es');
    state.startedLanguages.push('en');
    state.languageProgress.en = defaultLanguageCEFRProgress('en');

    render(
      <LanguageBeeLevelProgressWidget
        profileId="child-1"
        ageBand="8-10"
        storage={memoryStorage(state)}
      />,
    );

    expect(screen.getByText('Spanish practice with English help')).toBeTruthy();
    expect(screen.getByText('English practice with Spanish help')).toBeTruthy();
  });
});
