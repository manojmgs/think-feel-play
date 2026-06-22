import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ParentPinPromptDialog } from '../ParentPinPromptDialog';

const toastMock = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
}));

const verifyParentPinMock = vi.hoisted(() => vi.fn());

vi.mock('sonner', () => ({
  toast: toastMock,
}));

vi.mock('@/services/parent/parentPinService', () => ({
  isParentPinSet: () => true,
  verifyParentPin: (...args: unknown[]) => verifyParentPinMock(...args),
}));

vi.mock('@/components/parent/ForgotPinDialog', () => ({
  ForgotPinDialog: () => null,
}));

describe('ParentPinPromptDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading while verifying and unlocks after success', async () => {
    let resolveVerify!: (value: boolean) => void;
    verifyParentPinMock.mockReturnValueOnce(new Promise<boolean>((resolve) => {
      resolveVerify = resolve;
    }));

    const onVerified = vi.fn();

    render(
      <ParentPinPromptDialog
        open={true}
        onOpenChange={vi.fn()}
        onVerified={onVerified}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('4 digits'), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    const loadingButton = await screen.findByRole('button', { name: 'Verifying...' });
    expect(loadingButton.disabled).toBe(true);

    await act(async () => {
      resolveVerify(true);
    });

    await waitFor(() => {
      expect(onVerified).toHaveBeenCalledTimes(1);
    });
    expect(toastMock.success).toHaveBeenCalledWith('Access granted');
  });

  it('shows an error and does not unlock on invalid PIN', async () => {
    verifyParentPinMock.mockResolvedValueOnce(false);
    const onVerified = vi.fn();

    render(
      <ParentPinPromptDialog
        open={true}
        onOpenChange={vi.fn()}
        onVerified={onVerified}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('4 digits'), { target: { value: '9999' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() => {
      expect(toastMock.error).toHaveBeenCalledWith('Incorrect PIN');
    });
    expect(onVerified).not.toHaveBeenCalled();
    expect((screen.getByPlaceholderText('4 digits') as HTMLInputElement).value).toBe('');
  });

  it('shows a failure message when verification throws', async () => {
    verifyParentPinMock.mockRejectedValueOnce(new Error('boom'));
    const onVerified = vi.fn();

    render(
      <ParentPinPromptDialog
        open={true}
        onOpenChange={vi.fn()}
        onVerified={onVerified}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('4 digits'), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() => {
      expect(toastMock.error).toHaveBeenCalledWith('Unable to verify PIN right now');
    });
    expect(onVerified).not.toHaveBeenCalled();
  });
});
