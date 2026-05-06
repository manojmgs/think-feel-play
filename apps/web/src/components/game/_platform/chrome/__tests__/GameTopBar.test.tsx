// @vitest-environment jsdom

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

const { globalSoundMock } = vi.hoisted(() => {
  const module = {} as { useGlobalSound: () => { soundEnabled: boolean; toggleSound: ReturnType<typeof vi.fn> } };
  module.useGlobalSound = () => ({ soundEnabled: true, toggleSound: vi.fn() });
  return { globalSoundMock: module };
});

vi.mock('@/contexts/GlobalSoundContext', () => ({
  ...globalSoundMock,
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => (key === 'common.changeLanguage' ? 'Change Language' : key) }),
}));

import { GameTopBar } from '../GameTopBar';

describe('GameTopBar language button', () => {
  it('shows the translated change-language title and aria label', () => {
    render(<GameTopBar onQuit={vi.fn()} onPickLanguage={vi.fn()} />);

    const langButton = screen.getByRole('button', { name: 'Change Language' });
    expect(langButton.getAttribute('title')).toBe('Change Language');
  });

  it('calls the supplied opener when the language button is clicked', () => {
    const onPickLanguage = vi.fn();
    render(<GameTopBar onQuit={vi.fn()} onPickLanguage={onPickLanguage} />);

    screen.getByRole('button', { name: 'Change Language' }).click();

    expect(onPickLanguage).toHaveBeenCalledTimes(1);
  });
});




