// @vitest-environment jsdom

import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { subscribeMock, onMock, channelMock, removeChannelMock, updateSpy } = vi.hoisted(() => ({
  subscribeMock: vi.fn(),
  onMock: vi.fn(),
  channelMock: vi.fn(),
  removeChannelMock: vi.fn(),
  updateSpy: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    channel: channelMock,
    removeChannel: removeChannelMock,
  },
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({ user: { subscriptionStatus: 'active' } }),
}));

import { useClassRealtime } from '../useClassRealtime';

function Harness({ classId }: { classId: string | null }) {
  useClassRealtime(classId, updateSpy);
  return null;
}

describe('useClassRealtime', () => {
  beforeEach(() => {
    channelMock.mockClear();
    onMock.mockClear();
    subscribeMock.mockClear();
    removeChannelMock.mockClear();
    updateSpy.mockClear();
    channelMock.mockImplementation(() => ({ on: onMock, subscribe: subscribeMock }));
    onMock.mockImplementation((_event, _config, callback) => {
      callback({ new: { id: 'answer-1', class_id: 'class-abc', child_profile_id: 'child-1', created_at: new Date().toISOString() } });
      return { subscribe: subscribeMock };
    });
    subscribeMock.mockReturnValue({});
  });

  it('subscribes to class-scoped inserts for premium users', () => {
    const { unmount } = render(<Harness classId="class-abc" />);

    expect(channelMock).toHaveBeenCalledWith('class-realtime-class-abc');
    expect(onMock).toHaveBeenCalledWith(
      'postgres_changes',
      expect.objectContaining({
        table: 'session_answers',
        filter: 'class_id=eq.class-abc',
      }),
      expect.any(Function),
    );
    expect(subscribeMock).toHaveBeenCalled();
    expect(updateSpy).toHaveBeenCalledWith(expect.objectContaining({ class_id: 'class-abc' }));

    unmount();
    expect(removeChannelMock).toHaveBeenCalled();
  });
});

