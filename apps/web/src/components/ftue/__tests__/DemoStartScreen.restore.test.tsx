// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const { lookupDemoSessionMock } = vi.hoisted(() => ({
  lookupDemoSessionMock: vi.fn(),
}));
const onStartMock = vi.fn();
const onBackMock = vi.fn();

vi.mock('@/services/demo/demoSessionApi', async () => {
  const actual = await vi.importActual('@/services/demo/demoSessionApi');
  return {
    ...actual,
    lookupDemoSession: lookupDemoSessionMock,
  };
});

import { DemoStartScreen } from '../demo/DemoStartScreen';

describe('DemoStartScreen restore flow', () => {
  beforeEach(() => {
    lookupDemoSessionMock.mockReset();
    onStartMock.mockReset();
    onBackMock.mockReset();
  });

  it('shows the welcome-back state when an active demo exists for the consented email', async () => {
    lookupDemoSessionMock.mockResolvedValue({
      data: {
        found: true,
        childNickname: 'Maya',
        insightGenerated: 'Connector',
        questionsAnswered: 6,
        ageBand: '8-10',
      },
      error: null,
    });

    render(<DemoStartScreen onStart={onStartMock} onBack={onBackMock} />);

    fireEvent.change(screen.getByLabelText('Child nickname'), { target: { value: 'Maya' } });
    fireEvent.change(screen.getByLabelText('Parent email (optional)'), { target: { value: 'parent@example.com' } });
    fireEvent.click(screen.getByLabelText('I want this demo to be restorable on another device with this email.'));

    await waitFor(() => {
      expect(lookupDemoSessionMock).toHaveBeenCalledWith('parent@example.com');
    });

    await waitFor(() => {
      expect(screen.getByText('Welcome back')).toBeTruthy();
      expect(screen.getByText(/We found an active demo for/)).toBeTruthy();
      expect(screen.getByText('Connector')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Continue demo' }));

    expect(onStartMock).toHaveBeenCalledWith(expect.objectContaining({
      childNickname: 'Maya',
      ageBand: '8-10',
      email: 'parent@example.com',
      crossDeviceConsent: true,
      restoredSession: expect.objectContaining({ found: true, childNickname: 'Maya' }),
    }));
  });

  it('starts a fresh demo when no restore row exists', async () => {
    lookupDemoSessionMock.mockResolvedValue({ data: { found: false }, error: null });

    render(<DemoStartScreen onStart={onStartMock} onBack={onBackMock} />);

    fireEvent.change(screen.getByLabelText('Child nickname'), { target: { value: 'Aria' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ages 11–13' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start demo' }));

    expect(onStartMock).toHaveBeenCalledWith({
      childNickname: 'Aria',
      ageBand: '11-13',
      email: undefined,
      crossDeviceConsent: false,
      marketingConsent: false,
    });
  });
});

