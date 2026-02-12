/* @vitest-environment jsdom */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { AgePresetSelector } from './AgePresetSelector';
import { engine } from '../rules/RuleEngine';

describe('AgePresetSelector override form', () => {
  const teacherId = 'test-teacher';

  beforeEach(() => {
    // clear overrides
    if (typeof window !== 'undefined' && window.localStorage) window.localStorage.clear();
  });

  it('allows teacher to open editor, modify profile and save override', async () => {
    render(<AgePresetSelector teacherId={teacherId} />);

    // wait for age select to be present
    const select = await screen.findByRole('combobox');
    // choose a known age
    fireEvent.change(select, { target: { value: '6-10' } });

    // click Add override / Edit override button
    const addBtn = await screen.findByText(/Add override|Edit override/);
    fireEvent.click(addBtn);

    // find profile Cog input
    const cogInput = await screen.findByLabelText(/Cog:/i);
    fireEvent.change(cogInput, { target: { value: '12' } });

    // save override
    const saveBtn = await screen.findByText('Save override');
    fireEvent.click(saveBtn);

    await waitFor(() => {
      const ov = (engine as any).getTeacherOverride(teacherId, '6-10');
      expect(ov).toBeDefined();
      expect(ov.profile.Cog).toBe(12);
    });
  });
});
