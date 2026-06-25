// @languagebee-mode
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BeeCafeFeaturedTile } from '../home-v2/BeeCafeFeaturedTile';
import { LANGUAGE_WORLDS } from '../domain/worldRegistry';

const beeCafe = LANGUAGE_WORLDS.find((w) => w.id === 'bee-cafe')!;

describe('BeeCafeFeaturedTile — home-v2 flagship spotlight', () => {
  it('renders the Bee Café featured tile on home-v2', () => {
    render(
      <BeeCafeFeaturedTile world={beeCafe} lang="en" large={false} highMotion={false} onPlay={() => {}} />,
    );
    expect(screen.getByTestId('lb-bee-cafe-featured')).toBeTruthy();
    expect(screen.getByText('Bee Café: try, retry, your way')).toBeTruthy();
  });

  it('links to the Bee Café route (launches the bee-cafe world on tap)', () => {
    const onPlay = vi.fn();
    render(
      <BeeCafeFeaturedTile world={beeCafe} lang="en" large={false} highMotion={false} onPlay={onPlay} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Bee Café/i }));
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(onPlay.mock.calls[0][0].id).toBe('bee-cafe');
  });
});
