import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import { ForgotPinDialog } from '../ForgotPinDialog';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en' }),
}));

vi.mock('@/services/parent/parentPinService', async () => {
  const actual = await vi.importActual<typeof import('@/services/parent/parentPinService')>(
    '@/services/parent/parentPinService'
  );
  return {
    ...actual,
    getSecurityQuestions: () => [{ question: 'Q1' }],
    canAttemptRecovery: () => false,
    getRecoveryAttempsRemaining: () => 0,
  };
});

describe('ForgotPinDialog lockout banner', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows lockout banner when both methods are locked', () => {
    render(<ForgotPinDialog open={true} onOpenChange={() => {}} onRecovered={() => {}} />);

    expect(screen.getByText('Too many recovery attempts')).toBeTruthy();
    expect(screen.getByText('Try again in 24 hours')).toBeTruthy();
  });
});
