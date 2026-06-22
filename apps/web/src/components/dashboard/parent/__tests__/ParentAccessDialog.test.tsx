import type { ChildProfile } from '@pequemente/shared/types/parentQuestions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ParentAccessDialog } from '../ParentAccessDialog';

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

function buildChildProfile(): ChildProfile {
  return {
    id: 'child-1',
    name: 'Casey',
    age: 8,
    avatar: '🧒',
    allowedMenuItems: {
      games: true,
      tutorials: true,
      achievements: true,
      leaderboard: true,
      settings: true,
      profile: true,
    },
    voiceSettings: {
      enabled: true,
      autoPlay: true,
      speed: 1,
    },
  } as ChildProfile;
}

describe('ParentAccessDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading while verifying and unlocks after success', async () => {
    let resolveVerify!: (value: boolean) => void;
    verifyParentPinMock.mockReturnValueOnce(new Promise<boolean>((resolve) => {
      resolveVerify = resolve;
    }));

    const onUpdateProfile = vi.fn();

    render(
      <ParentAccessDialog
        open={true}
        onOpenChange={vi.fn()}
        childProfile={buildChildProfile()}
        onUpdateProfile={onUpdateProfile}
        onExitToParent={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('Enter 4-digit PIN'), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Unlock' }));

    const checkingButton = await screen.findByRole('button', { name: 'Checking...' });
    expect(checkingButton.disabled).toBe(true);

    await act(async () => {
      resolveVerify(true);
    });

    await waitFor(() => {
      expect(screen.getByText('Menu Access')).toBeTruthy();
    });
    expect(toastMock.success).toHaveBeenCalledWith('Access granted');
    expect(onUpdateProfile).not.toHaveBeenCalled();
  });

  it('shows an error and keeps the dialog locked on invalid PIN', async () => {
    verifyParentPinMock.mockResolvedValueOnce(false);

    render(
      <ParentAccessDialog
        open={true}
        onOpenChange={vi.fn()}
        childProfile={buildChildProfile()}
        onUpdateProfile={vi.fn()}
        onExitToParent={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('Enter 4-digit PIN'), { target: { value: '9999' } });
    fireEvent.click(screen.getByRole('button', { name: 'Unlock' }));

    await waitFor(() => {
      expect(toastMock.error).toHaveBeenCalledWith('Incorrect PIN');
    });
    expect(screen.queryByText('Menu Access')).toBeNull();
    expect((screen.getByPlaceholderText('Enter 4-digit PIN') as HTMLInputElement).value).toBe('');
  });
});

