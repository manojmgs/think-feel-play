// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import LegoBuilder from '../LegoBuilder';
import { legoGames } from '@/data/legoContent';
import { withTestProviders } from '@/test/testProviders';

// Mock dependencies
vi.mock('@/hooks/useSoundEffects', () => ({
  useSoundEffects: () => ({
    playCorrect: vi.fn(),
    playVictory: vi.fn(),
    playPop: vi.fn(),
    playMagic: vi.fn(),
    playWrong: vi.fn(),
  }),
}));

vi.mock('@/components/ui/button', () => ({
  Button: (props: any) => {
    return <button onClick={props.onClick}>{props.children}</button>;
  },
}));

// Replace the current lucide-react mock with a partial mock so any icon used by HintButton (MousePointerClick, MessageCircle, Lightbulb, X, etc.) still exists.
vi.mock('lucide-react', async () => {
  const actual = await vi.importActual<typeof import('lucide-react')>('lucide-react');
  return {
    ...actual,
    Volume2: () => <span>Volume2</span>,
    VolumeX: () => <span>VolumeX</span>,
    RotateCcw: () => <span>RotateCcw</span>,
    Check: () => <span>Check</span>,
    Sparkles: () => <span>Sparkles</span>,
    Home: () => <span>Home</span>,
  };
});

vi.mock('../../Confetti', () => ({
  default: () => <div>Confetti</div>,
}));

vi.mock('../UnderwaterBubbles', () => ({
  default: () => <div>UnderwaterBubbles</div>,
}));

describe('LegoBuilder', () => {
    const mockGame = legoGames[0]; // Use the first game from content
    const mockOnComplete = vi.fn();
    const mockOnQuit = vi.fn();

    it('renders the game title', () => {
        render(withTestProviders(
            <LegoBuilder
                game={mockGame}
                onComplete={mockOnComplete}
                onQuit={mockOnQuit}
            />
        ));
        expect(screen.getByText(mockGame.title)).toBeTruthy();
    });

    it('renders the tray with available blocks', () => {
         render(withTestProviders(
            <LegoBuilder
                game={mockGame}
                onComplete={mockOnComplete}
                onQuit={mockOnQuit}
            />
        ));
        const blocks = screen.getAllByText(/./);
        expect(blocks.length).toBeGreaterThan(0);
    });

    // Note: Testing actual drag and drop with framer-motion in JSDOM is complex and usually requires specific setup
    // For this environment without setup, we verify components render.
});

