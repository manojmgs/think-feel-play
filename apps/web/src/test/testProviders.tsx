import React, { type ReactElement } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';

/**
 * Minimal shared test wrapper for components that require app providers.
 * Add providers here as needed (AuthProvider, QueryClientProvider, etc.).
 */
export function withTestProviders(ui: ReactElement) {
  return <LanguageProvider>{ui}</LanguageProvider>;
}
