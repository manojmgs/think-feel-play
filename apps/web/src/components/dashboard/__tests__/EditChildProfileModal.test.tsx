// @vitest-environment jsdom

import * as React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import EditChildProfileModal from '../EditChildProfileModal';

const { toastMock } = vi.hoisted(() => ({
  toastMock: vi.fn(),
}));

vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: (_target, prop: string) => {
      return ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
        React.createElement(prop, props as Record<string, unknown>, children);
    },
  }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: toastMock,
}));

describe('EditChildProfileModal', () => {
  beforeEach(() => {
    toastMock.mockClear();
  });

  it('blocks blank child creation instead of defaulting to Child', async () => {
    const onCreate = vi.fn();
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <EditChildProfileModal
        open
        child={null}
        avatars={['🦁']}
        onClose={onClose}
        onSave={onSave}
        onCreate={onCreate}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Create Child' }));

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalled();
    });

    expect(onCreate).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});