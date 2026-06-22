import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { UserProfile } from '../../contexts/AuthCore';
import { browserStorage } from '../../components/game/_platform/infra/BrowserLocalStorageAdapter';
import { clearParentPin, setParentPin } from '../../services/parent/parentPinService';

const setPinMock = vi.hoisted(() => vi.fn().mockResolvedValue({ data: { success: true }, error: null }));

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    parentPin: {
      setPin: setPinMock,
    },
  },
}));

import { useParentAccess } from '../useParentAccess';

describe('useParentAccess', () => {
  const user = { role: ['parent'], subscriptionStatus: 'active' } as unknown as UserProfile;

  beforeEach(() => {
    clearParentPin(browserStorage);
    setPinMock.mockClear();
  });

  it('refreshes pinSet after the parent PIN status change event', async () => {
    const { result } = renderHook(() => useParentAccess(user, true));

    expect(result.current.pinSet).toBe(false);

    await act(async () => {
      await setParentPin('1234', browserStorage);
    });

    await waitFor(() => {
      expect(result.current.pinSet).toBe(true);
    });
  });
});



