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

  it('creates a child with a DOB-derived exact age from the birthday picker', async () => {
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

    const currentYear = new Date().getFullYear();
    const birthYear = currentYear - 10;

    fireEvent.change(screen.getByPlaceholderText("Enter child's name"), { target: { value: 'Maya' } });
    // January birthday has always passed within the current year → exact age = 10.
    fireEvent.change(screen.getByLabelText('Birth month'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Birth year'), { target: { value: String(birthYear) } });

    fireEvent.click(screen.getByRole('button', { name: 'Create Child' }));

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledTimes(1);
    });

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Maya', age: 10, dob: `${birthYear}-01-01` }),
      expect.anything(),
    );
  });
});