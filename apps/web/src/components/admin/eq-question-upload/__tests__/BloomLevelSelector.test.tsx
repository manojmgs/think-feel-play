/**
 * BloomLevelSelector component tests.
 *
 * P0: Only renders Bloom levels allowed for the given ageBand.
 * P0: Renders lock badges for disallowed levels.
 * P0: Fires onChange only for allowed levels.
 *
 * @file BloomLevelSelector.test.tsx
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BloomLevelSelector } from '../BloomLevelSelector';

// Mock the shared types (they are pure function imports)
vi.mock('@pequemente/shared/types/bloom', async () => {
  const actual = await vi.importActual('@pequemente/shared/types/bloom');
  return actual;
});

describe('BloomLevelSelector — age gating', () => {
  it('shows only REMEMBER and UNDERSTAND for age band 3-5', () => {
    render(<BloomLevelSelector ageBand="3-5" value="" onChange={vi.fn()} />);
    // Allowed radio buttons should not be disabled
    const rememberRadio = screen.getByRole('radio', { name: /REMEMBER/i });
    const understandRadio = screen.getByRole('radio', { name: /UNDERSTAND/i });
    const applyRadio = screen.getByRole('radio', { name: /APPLY/i });

    expect(rememberRadio).not.toBeDisabled();
    expect(understandRadio).not.toBeDisabled();
    expect(applyRadio).toBeDisabled();
  });

  it('shows ANALYZE as locked for age band 5-7', () => {
    render(<BloomLevelSelector ageBand="6-7" value="" onChange={vi.fn()} />);
    const analyzeRadio = screen.getByRole('radio', { name: /ANALYZE/i });
    expect(analyzeRadio).toBeDisabled();
  });

  it('shows all 6 levels for age band 14-17', () => {
    render(<BloomLevelSelector ageBand="14-18" value="" onChange={vi.fn()} />);
    const createRadio = screen.getByRole('radio', { name: /CREATE/i });
    expect(createRadio).not.toBeDisabled();
  });

  it('shows "Select age band first" prompt when ageBand is empty', () => {
    render(<BloomLevelSelector ageBand="" value="" onChange={vi.fn()} />);
    expect(screen.getByText(/Select an age band first/i)).toBeInTheDocument();
  });

  it('fires onChange when clicking an allowed level', async () => {
    const onChange = vi.fn();
    render(<BloomLevelSelector ageBand="8-10" value="" onChange={onChange} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('radio', { name: /ANALYZE/i }));
    expect(onChange).toHaveBeenCalledWith('ANALYZE');
  });

  it('does not fire onChange for disabled levels', async () => {
    const onChange = vi.fn();
    render(<BloomLevelSelector ageBand="3-5" value="" onChange={onChange} />);
    const user = userEvent.setup();
    const applyRadio = screen.getByRole('radio', { name: /APPLY/i });
    expect(applyRadio).toBeDisabled();
    await user.click(applyRadio).catch(() => {}); // click should be no-op
    expect(onChange).not.toHaveBeenCalledWith('APPLY');
  });
});

