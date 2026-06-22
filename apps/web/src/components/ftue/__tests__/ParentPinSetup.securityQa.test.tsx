import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import { ParentPinSetup } from '../ParentPinSetup';

let currentLanguage: 'en' | 'hi' = 'en';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: currentLanguage }),
}));

vi.mock('@/services/parent/parentPinApi', () => ({
  getSecurityQuestionsFromServer: async ({ language }: { language: string }) => ({
    data: [
      { id: 1, question: { en: 'e.g., What is my favorite food?' } },
      { id: 2, question: { en: 'e.g., What is my childhood nickname?' } },
    ],
  }),
}));

const setSecurityQuestionsMock = vi.fn(async () => undefined);
vi.mock('@/services/parent/parentPinService', () => ({
  setSecurityQuestions: (...args: unknown[]) => setSecurityQuestionsMock(...args),
  PARENT_PIN_STATUS_CHANGED_EVENT: 'pequemente:parent-pin-status-changed',
  getSecurityQuestions: async () => [
    { question: 'e.g., What is my favorite food?' },
    { question: 'e.g., What is my childhood nickname?' },
  ],
}));

describe('ParentPinSetup security questions', () => {
  beforeEach(() => {
    currentLanguage = 'en';
    setSecurityQuestionsMock.mockClear();
  });

  it('requires 2 security questions before enabling Save PIN', async () => {
    const onComplete = vi.fn();
    render(<ParentPinSetup onComplete={onComplete} />);

    const saveBtn = screen.getByRole('button', { name: /save pin/i });
    expect(saveBtn).toBeDisabled();

    const pinInputs = screen.getAllByPlaceholderText('••••');
    fireEvent.change(pinInputs[0], { target: { value: '1234' } });
    fireEvent.change(pinInputs[1], { target: { value: '1234' } });

    const answerInputs = await screen.findAllByPlaceholderText('Your answer (optional)');
    fireEvent.change(answerInputs[0], { target: { value: 'A1' } });
    fireEvent.change(answerInputs[1], { target: { value: 'A2' } });

    expect(saveBtn).not.toBeDisabled();
  });

  it('renders the PIN helper copy in Hindi', async () => {
    currentLanguage = 'hi';

    render(<ParentPinSetup onComplete={vi.fn()} />);

    expect(screen.getByText('वैकल्पिक — पिन भूल जाने पर उसे वापस पाने में मदद करता है')).toBeTruthy();
    expect((await screen.findAllByPlaceholderText('आपका उत्तर (वैकल्पिक)')).length).toBe(2);
  });
});
