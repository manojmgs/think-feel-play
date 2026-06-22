// @vitest-environment jsdom

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const setLanguageMock = vi.fn();

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    setLanguage: setLanguageMock,
    t: (key: string) => (key === 'common.back' ? 'Back' : key),
  }),
}));

import LanguageSelector from '../LanguageSelector';

describe('LanguageSelector', () => {
  it('sets the selected language and closes when onClose is provided', () => {
    const onClose = vi.fn();

    render(<LanguageSelector onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /english/i }));

    expect(setLanguageMock).toHaveBeenCalledWith('en');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

