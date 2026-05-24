import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { ThemeProvider, ThemeSwitcherFloat, AGE_BANDS } from '@/modules/kid-theme';

describe('Kid Theme integration', () => {
  beforeEach(() => {
    // Reset document classes/attributes
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-kid-theme');
    localStorage.clear();
  });

  it('ThemeProvider applies theme class to document', () => {
    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.EARLY_EXPLORERS}>
        <div>inside</div>
      </ThemeProvider>
    );

    // Expect one of the theme classes to be present
    const classList = document.documentElement.className;
    expect(classList).toMatch(/theme-(island|cyber|academic)/);
  });

  it('ThemeSwitcherFloat renders and opens picker', () => {
    render(
      <ThemeProvider>
        <ThemeSwitcherFloat position="bottom-left" />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /Change theme|change theme/i });
    expect(button).toBeInTheDocument();

    // Open the picker
    fireEvent.click(button);
    // After opening, the heading "Choose Your World" should be visible
    expect(screen.getByText(/Choose Your World/i)).toBeInTheDocument();
  });
});


