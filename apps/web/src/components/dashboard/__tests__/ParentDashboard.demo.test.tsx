// @vitest-environment jsdom
/* eslint-disable */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const useParentDashboardMock = vi.fn();
const isParentPinSetMock = vi.fn(() => false);
const isParentPinVerifiedRecentlyMock = vi.fn(() => false);

vi.mock('@/components/dashboard/hooks/useParentDashboard', () => ({
  useParentDashboard: (...args: unknown[]) => useParentDashboardMock(...args),
}));

vi.mock('@/services/parent/parentPinService', () => ({
  isParentPinSet: () => isParentPinSetMock(),
  isParentPinVerifiedRecently: () => isParentPinVerifiedRecentlyMock(),
  PARENT_PIN_STATUS_CHANGED_EVENT: 'pequemente:parent-pin-status-changed',
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({
    user: { role: 'anonymous', displayName: 'Parent Demo' },
  }),
}));

vi.mock('@/contexts/CloudSyncContext', () => ({
  useCloudSyncContext: () => ({
    syncStatus: 'synced',
    lastSyncedAt: null,
    forceSync: vi.fn(),
    isOffline: false,
  }),
}));

vi.mock('@/components/ftue/ParentPinSetup', () => ({
  ParentPinSetup: () => <div data-testid="parent-pin-setup">PIN setup</div>,
}));

vi.mock('@/components/auth/PinGate', () => ({
  PinGate: () => <div data-testid="parent-pin-gate">PIN gate</div>,
}));

vi.mock('@/components/dashboard/ChildSettingsModal', () => ({
  ChildSettingsModal: () => null,
}));

vi.mock('@/components/dashboard/EditChildProfileModal', () => ({
  default: () => null,
}));

vi.mock('@/components/privacy/ParentDataRights', () => ({
  ParentDataRights: () => null,
}));

vi.mock('@/components/dashboard/widgets/ParentDashboardWidgets', () => ({
  FocusModeCarouselWidget: () => <div>focus</div>,
  ChildStoryBubbles: () => <div>stories</div>,
  PillarRingGrid: () => <div>pillars</div>,
  RecentActivityCard: () => <div>recent</div>,
  ConversationStartersWidget: ({ childName, starters }: { childName: string; starters: string[] }) => (
    <div>
      <h2>{`Conversation Starters for ${childName}`}</h2>
      <p>{starters[0] ?? 'default starter'}</p>
    </div>
  ),
  BottomNav: () => <div>bottom-nav</div>,
}));

vi.mock('../widgets/BottomNav', () => ({
  BottomNav: () => <div data-testid="bottom-nav" />,
}));

vi.mock('@/components/dashboard/widgets/highlights/HighlightsWidget', () => ({
  HighlightsWidget: () => <div>highlights</div>,
}));

vi.mock('@/components/dashboard/parent/MissionAuthorModal', () => ({
  MissionAuthorModal: () => null,
}));

vi.mock('@/components/ui/SyncIndicator', () => ({
  default: () => <div>sync</div>,
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn(),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

import { ParentDashboard } from '../ParentDashboard';

const buildDashboardState = (overrides: Record<string, unknown> = {}) => ({
  loading: false,
  allChildren: [],
  selectedChildId: null,
  setSelectedChildId: vi.fn(),
  recentSessions: [],
  showEditChild: false,
  setShowEditChild: vi.fn(),
  showPrivacySettings: false,
  setShowPrivacySettings: vi.fn(),
  showChildSettings: false,
  setShowChildSettings: vi.fn(),
  showPinSetup: true,
  hasChildren: false,
  confirmOpen: false,
  setConfirmOpen: vi.fn(),
  childName: 'Demo Child',
  childAvatar: '🧒',
  childAge: 6,
  childAgeBand: '6-7',
  focusCards: [],
  pillarsData: [],
  weekHighlights: [],
  highlightsRange: 'week',
  setHighlightsRange: vi.fn(),
  syncStatus: { state: 'synced', text: 'synced' },
  emailVerificationRequiredForSync: false,
  handleRefresh: vi.fn(),
  handleDeleteProfile: vi.fn(),
  handleCreateChildProfile: vi.fn(),
  handleSaveChildProfile: vi.fn(),
  handlePinSetupComplete: vi.fn(),
  ...overrides,
});

describe('ParentDashboard demo parent access', () => {
  beforeEach(() => {
    window.localStorage.clear();
    isParentPinSetMock.mockReturnValue(false);
    isParentPinVerifiedRecentlyMock.mockReturnValue(false);
    useParentDashboardMock.mockReturnValue(buildDashboardState());
  });

  it('skips the PIN setup overlay for an active demo parent session', () => {
    window.localStorage.setItem('pequemente_demo_metadata', JSON.stringify({ isDemo: true, role: 'parent' }));

    render(<ParentDashboard />);

    expect(screen.queryByTestId('parent-pin-setup')).toBeNull();
    expect(screen.getByText(/Add your first child/i)).toBeTruthy();
  });

  it('shows an add-child empty state instead of a fake default child when no children exist', () => {
    useParentDashboardMock.mockReturnValueOnce(buildDashboardState({ showPinSetup: false }));

    render(<ParentDashboard />);

    expect(screen.getByText(/Add your first child/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Add Child Profile/i })).toBeTruthy();
    expect(screen.queryByText(/Age 6/i)).toBeNull();
  });

  it('shows conversation starters once the child has real session data', () => {
    useParentDashboardMock.mockReturnValueOnce(buildDashboardState({
      showPinSetup: false,
      hasChildren: true,
      allChildren: [{ id: 'child-1', name: 'Demo Child', avatar: '🧒', age: 6, ageBand: '6-7' }],
      selectedChildId: 'child-1',
      recentSessions: [{ id: 'session-1', gameType: 'think-feel', date: '2026-05-23T10:00:00.000Z', duration: 300, score: 9 }],
      conversationStarters: ['What was Demo Child’s favorite part of the game today?'],
    }));

    render(<ParentDashboard />);

    expect(screen.getByText(/Conversation Starters for Demo Child/i)).toBeTruthy();
    expect(screen.getByText(/favorite part of the game/i)).toBeTruthy();
  });

  it('shows the PIN gate before dashboard content when a parent PIN exists', () => {
    isParentPinSetMock.mockReturnValue(true);
    useParentDashboardMock.mockReturnValueOnce(buildDashboardState({ showPinSetup: false }));

    render(<ParentDashboard />);

    expect(screen.getByTestId('parent-pin-gate')).toBeTruthy();
    expect(screen.queryByText(/Add your first child/i)).toBeNull();
  });
});


