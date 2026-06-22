import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DemoConversionScreen, generateInsight } from '../DemoConversionScreen';
import { safeStorage } from '@/lib/safeStorage';

describe('DemoConversionScreen', () => {
  beforeEach(() => {
    safeStorage.remove('demo_converting');
    safeStorage.remove('pending_demo_migration');
    safeStorage.set('pequemente_demo_metadata', JSON.stringify({ isDemo: true, demo_session_id: 'demo-session-123' }));
  });

  it('renders a specific insight derived from the child answers', () => {
    const insight = generateInsight('Maya', [
      { helpfulness: 5, thinkingPattern: 'Active compassion', emotionalProximity: 'stranger' },
      { helpfulness: 4, thinkingPattern: 'Connector', emotionalProximity: 'friend' },
    ]);

    render(
      <DemoConversionScreen
        childNickname="Maya"
        insight={insight}
        onCreateAccount={() => undefined}
        onMaybeLater={() => undefined}
      />,
    );

    expect(screen.getByText('Thinking insight')).toBeInTheDocument();
    expect(screen.getByText('The Connector')).toBeInTheDocument();
    expect(screen.getByText(/Maya thought about other people first/i)).toBeInTheDocument();
    expect(screen.queryByText(/Great job|Well done|You did great/i)).toBeNull();
  });

  it('stores the pending demo migration marker when creating a free account', async () => {
    const user = userEvent.setup();
    const onCreateAccount = vi.fn();

    render(
      <DemoConversionScreen
        childNickname="Maya"
        insight={generateInsight('Maya', [
          { helpfulness: 5, thinkingPattern: 'Active compassion', emotionalProximity: 'stranger' },
        ])}
        onCreateAccount={onCreateAccount}
        onMaybeLater={() => undefined}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Create free account' }));

    expect(safeStorage.get('demo_converting')).toBe('true');
    expect(safeStorage.get('pending_demo_migration')).toBe('demo-session-123');
    expect(onCreateAccount).toHaveBeenCalledTimes(1);
  });
});

