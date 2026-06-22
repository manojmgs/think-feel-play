// @vitest-environment jsdom

import * as React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import EditChildProfileModal from '../EditChildProfileModal';

const currentYear = new Date().getFullYear();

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

    expect(screen.getByRole('button', { name: 'Create Child' })).toBeDisabled();

    expect(onCreate).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
    expect(toastMock).not.toHaveBeenCalled();
  });

  it('creates a child with a DOB-derived exact age from the shared birthday calendar', async () => {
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

    const birthYear = currentYear - 10;

    fireEvent.change(screen.getByLabelText('Child name'), { target: { value: 'Maya' } });
    fireEvent.change(screen.getByLabelText('Birthday'), { target: { value: `${birthYear}-01-01` } });

    fireEvent.click(screen.getByRole('button', { name: 'Create Child' }));

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledTimes(1);
    });

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Maya', age: 10, dob: `${birthYear}-01-01` }),
      expect.anything(),
    );
  });

  it('uses the shared birthday calendar form for editing an existing child', async () => {
    const onCreate = vi.fn();
    const onSave = vi.fn();
    const onClose = vi.fn();
    const birthYear = currentYear - 11;

    render(
      <EditChildProfileModal
        open
        child={{ id: 'child-1', name: 'Noah', avatar: '🦁', dob: `${birthYear + 1}-01-01` }}
        avatars={['🦁', '🐼']}
        onClose={onClose}
        onSave={onSave}
        onCreate={onCreate}
      />,
    );

    expect(screen.queryByLabelText('Birth month')).toBeNull();
    expect(screen.queryByLabelText('Birth year')).toBeNull();

    fireEvent.change(screen.getByLabelText('Child name'), { target: { value: 'Nora' } });
    fireEvent.change(screen.getByLabelText('Birthday'), { target: { value: `${birthYear}-01-01` } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
    });

    expect(onSave).toHaveBeenCalledWith(
      'child-1',
      expect.objectContaining({ name: 'Nora', age: 11, dob: `${birthYear}-01-01` }),
      expect.anything(),
    );
  });
});