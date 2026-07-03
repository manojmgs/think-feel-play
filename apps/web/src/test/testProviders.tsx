import React, { type ReactElement } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/modules/kid-theme';

/**
 * Minimal shared test wrapper for components that require app providers.
 * Add providers here as needed (AuthProvider, QueryClientProvider, etc.).
 */
export function withTestProviders(ui: ReactElement) {
  return (
    <LanguageProvider>
      <ThemeProvider>{ui}</ThemeProvider>
    </LanguageProvider>
  );
}
