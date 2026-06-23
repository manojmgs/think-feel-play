// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const navigateMock = vi.fn();
const pinState = vi.hoisted(() => ({
  isSet: false,
  isVerified: false,
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('@/components/admin/eq-question-upload/EQQuestionUploadWizard', () => ({
  EQQuestionUploadWizard: () => <div data-testid="eq-wizard" />,
}));

vi.mock('@/components/auth/PinGate', () => ({
  PinGate: () => <div data-testid="pin-gate" />,
}));

vi.mock('@/services/parent/parentPinService', () => ({
  isParentPinSet: () => pinState.isSet,
  isParentPinVerifiedRecently: () => pinState.isVerified,
  PARENT_PIN_STATUS_CHANGED_EVENT: 'pequemente:parent-pin-status-changed',
}));

import ParentEQUploadPage from '../ParentEQUploadPage';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/parent/eq-upload?childId=child-1"]}>
      <ParentEQUploadPage />
    </MemoryRouter>,
  );
}

describe('ParentEQUploadPage PIN gate', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    window.localStorage.clear();
    pinState.isSet = false;
    pinState.isVerified = false;
    window.localStorage.setItem('childProfiles', JSON.stringify([{ id: 'child-1', name: 'Ava', age: 7, avatar: 'fox' }]));
  });

  it('redirects direct access to parent dashboard when parent PIN is not set', async () => {
    renderPage();

    expect(screen.queryByTestId('eq-wizard')).toBeNull();
    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/parent', { replace: true });
    });
  });

  it('requires PIN verification before showing the parent authoring wizard', () => {
    pinState.isSet = true;

    renderPage();

    expect(screen.getByTestId('pin-gate')).toBeTruthy();
    expect(screen.queryByTestId('eq-wizard')).toBeNull();
  });

  it('shows the parent authoring wizard after recent PIN verification', () => {
    pinState.isSet = true;
    pinState.isVerified = true;

    renderPage();

    expect(screen.getByTestId('eq-wizard')).toBeTruthy();
    expect(screen.queryByTestId('pin-gate')).toBeNull();
  });
});
