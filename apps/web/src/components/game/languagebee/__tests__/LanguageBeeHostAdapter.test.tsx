import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LanguageBeeHostAdapter } from '../LanguageBeeHostAdapter';

vi.mock('../LanguageBee', () => ({
  LanguageBee: ({
    profileId,
    childName,
    ageBand,
  }: {
    profileId: string;
    childName: string;
    ageBand: string;
    onExit: () => void;
  }) => (
    <div
      data-testid="languagebee-adapter"
      data-profile-id={profileId}
      data-child-name={childName}
      data-age-band={ageBand}
    />
  ),
}));

describe('LanguageBee host adapter', () => {
  it('maps platform player props to the LanguageBee domain contract', () => {
    render(
      <LanguageBeeHostAdapter
        profileId="child-1"
        playerName="Ari"
        playerAge={9}
        onQuit={vi.fn()}
        onComplete={vi.fn()}
      />,
    );

    expect(screen.getByTestId('languagebee-adapter')).toHaveAttribute('data-profile-id', 'child-1');
    expect(screen.getByTestId('languagebee-adapter')).toHaveAttribute('data-child-name', 'Ari');
    expect(screen.getByTestId('languagebee-adapter')).toHaveAttribute('data-age-band', '8-10');
  });

  it('shows an explicit guard when host identity or age is absent', () => {
    render(
      <LanguageBeeHostAdapter
        playerName="Ari"
        onQuit={vi.fn()}
        onComplete={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('needs a learner profile and age');
  });
});
