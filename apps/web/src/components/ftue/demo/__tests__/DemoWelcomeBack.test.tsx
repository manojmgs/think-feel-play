import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DemoWelcomeBack } from '../DemoWelcomeBack';
import { safeStorage } from '@/lib/safeStorage';

describe('DemoWelcomeBack', () => {
  beforeEach(() => {
    safeStorage.remove('pequemente_demo_metadata');
    safeStorage.remove('pending_demo_migration');
    safeStorage.remove('demo_converting');
  });

  it('shows the 30-minute plan message and the CTA order from the spec', () => {
    render(
      <DemoWelcomeBack
        childNickname="Maya"
        insightGenerated="Maya looked for choices that worked for everyone."
        questionsAnswered={3}
        onContinue={() => undefined}
        onStartFresh={() => undefined}
      />,
    );

    expect(screen.getByText('👋 Welcome back!')).toBeInTheDocument();
    expect(
      screen.getByText((_, element) => element?.textContent === 'Maya already explored 3 thinking questions.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText((_, element) => element?.textContent === '✅ 30 minutes free every day'),
    ).toBeInTheDocument();

    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toHaveTextContent('Create free account');
    expect(buttons[1]).toHaveTextContent('Continue demo on this device');
  });
});

