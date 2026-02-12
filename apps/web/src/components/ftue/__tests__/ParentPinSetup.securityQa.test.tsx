import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import { ParentPinSetup } from '../ParentPinSetup';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en' }),
}));

const setSecurityQuestionsMock = vi.fn(async () => undefined);
vi.mock('@/services/parent/parentPinService', () => ({
  setSecurityQuestions: (...args: unknown[]) => setSecurityQuestionsMock(...args),
}));

describe('ParentPinSetup security questions', () => {
  beforeEach(() => {
    setSecurityQuestionsMock.mockClear();
  });

  it('requires 2 security questions before enabling Save PIN', () => {
    const onComplete = vi.fn();
    render(<ParentPinSetup onComplete={onComplete} />);

    const saveBtn = screen.getByRole('button', { name: /save pin/i });
    expect(saveBtn).toBeDisabled();

    const pinInputs = screen.getAllByPlaceholderText('••••');
    fireEvent.change(pinInputs[0], { target: { value: '1234' } });
    fireEvent.change(pinInputs[1], { target: { value: '1234' } });

    fireEvent.change(screen.getByPlaceholderText('e.g., What is my favorite food?'), { target: { value: 'Q1?' } });
    fireEvent.change(screen.getAllByPlaceholderText('Your answer')[0], { target: { value: 'A1' } });
    fireEvent.change(screen.getByPlaceholderText('e.g., What is my childhood nickname?'), { target: { value: 'Q2?' } });
    fireEvent.change(screen.getAllByPlaceholderText('Your answer')[1], { target: { value: 'A2' } });

    expect(saveBtn).not.toBeDisabled();
  });
});
