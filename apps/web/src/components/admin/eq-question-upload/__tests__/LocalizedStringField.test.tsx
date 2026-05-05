/**
 * LocalizedStringField component tests.
 *
 * P0: Badge shows "Incomplete" when hi or es is empty.
 * P0: Badge shows "All locales" when en+hi+es are filled.
 * P1: Tab navigation updates the correct locale.
 *
 * @file LocalizedStringField.test.tsx
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocalizedStringField } from '../LocalizedStringField';

describe('LocalizedStringField — localization completeness', () => {
  it('shows Incomplete badge when hi is missing', () => {
    render(
      <LocalizedStringField
        label="Test Field"
        value={{ en: 'Hello', es: 'Hola' }}
        onChange={vi.fn()}
      />
    );
    expect(screen.getByText(/Incomplete/i)).toBeInTheDocument();
  });

  it('shows Incomplete badge when es is empty string', () => {
    render(
      <LocalizedStringField
        label="Test Field"
        value={{ en: 'Hello', hi: 'नमस्ते', es: '' }}
        onChange={vi.fn()}
      />
    );
    expect(screen.getByText(/Incomplete/i)).toBeInTheDocument();
  });

  it('shows All locales badge when en+hi+es are filled', () => {
    render(
      <LocalizedStringField
        label="Test Field"
        value={{ en: 'Hello', hi: 'नमस्ते', es: 'Hola' }}
        onChange={vi.fn()}
      />
    );
    expect(screen.getByText(/All locales/i)).toBeInTheDocument();
  });

  it('calls onChange with all three locales when typing in en tab', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <LocalizedStringField
        label="Test Field"
        value={{ en: '', hi: 'नमस्ते', es: 'Hola' }}
        onChange={onChange}
      />
    );
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Hello');
    expect(onChange).toHaveBeenCalled();
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0];
    expect(lastCall).toHaveProperty('en');
    expect(lastCall).toHaveProperty('hi', 'नमस्ते');
    expect(lastCall).toHaveProperty('es', 'Hola');
  });

  it('shows required asterisk when required=true', () => {
    render(
      <LocalizedStringField
        label="Required Field"
        value={{}}
        onChange={vi.fn()}
        required
      />
    );
    expect(screen.getByText('*')).toBeInTheDocument();
  });
});

