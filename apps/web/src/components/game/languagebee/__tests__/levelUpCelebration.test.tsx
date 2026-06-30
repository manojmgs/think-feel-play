// @languagebee-mode
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LevelUpCelebration } from '../LevelUpCelebration';
import { TARGET_LANGUAGES } from '../types/languageBeeLanguage';

const { playVictory } = vi.hoisted(() => ({ playVictory: vi.fn() }));
vi.mock('@/hooks/useSoundEffects', () => ({
  useSoundEffects: () => ({ playVictory }),
}));

describe('LevelUpCelebration — the wow moment', () => {
  beforeEach(() => playVictory.mockClear());

  it('reveals the new level badge and language, as an accessible dialog', () => {
    render(<LevelUpCelebration level="A2" language="es" onDismiss={() => {}} uiLang="en" />);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getAllByText(/A2/).length).toBeGreaterThan(0);
    expect(screen.getByText(new RegExp(TARGET_LANGUAGES.es.name, 'i'))).toBeTruthy();
  });

  it('plays a celebratory sound on appear', () => {
    render(<LevelUpCelebration level="A2" language="es" onDismiss={() => {}} uiLang="en" />);
    expect(playVictory).toHaveBeenCalledTimes(1);
  });

  it('dismisses on the keep-going button', () => {
    const onDismiss = vi.fn();
    render(<LevelUpCelebration level="A2" language="es" onDismiss={onDismiss} uiLang="en" />);
    fireEvent.click(screen.getByRole('button', { name: /keep going/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('dismisses on Escape', () => {
    const onDismiss = vi.fn();
    render(<LevelUpCelebration level="A2" language="es" onDismiss={onDismiss} uiLang="en" />);
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
