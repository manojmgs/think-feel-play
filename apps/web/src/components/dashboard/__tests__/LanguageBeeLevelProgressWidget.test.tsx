// @languagebee-mode
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LanguageBeeLevelProgressWidget } from '../widgets/LanguageBeeLevelProgressWidget';
import {
  defaultMultiLangState,
  type LanguageProgressStoragePort,
  type MultiLangProgressState,
} from '@/components/game/languagebee/domain/multiLangProgressRepository';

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

  it('shows current level, next level and words-to-go for a started language', () => {
    const state = defaultMultiLangState('child-1', 'es');
    state.languageProgress.es!.wordsAtLevel = 18; // 30 needed at A1 → 12 to go
    render(
      <LanguageBeeLevelProgressWidget profileId="child-1" ageBand="8-10" storage={memoryStorage(state)} />,
    );
    expect(screen.getByText('🇪🇸 Spanish')).toBeTruthy();
    expect(screen.getByText('A1 → A2')).toBeTruthy();
    expect(screen.getByText(/12 more words to reach A2/)).toBeTruthy();
  });
});
