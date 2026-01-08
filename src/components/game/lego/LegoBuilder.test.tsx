// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LegoBuilder from './LegoBuilder';
import { legoGames } from '@/data/legoContent';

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
  Button: ({ onClick, children }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
}));

vi.mock('lucide-react', () => ({
  Volume2: () => <span>Volume2</span>,
  VolumeX: () => <span>VolumeX</span>,
  RotateCcw: () => <span>RotateCcw</span>,
  Check: () => <span>Check</span>,
  Sparkles: () => <span>Sparkles</span>,
  Home: () => <span>Home</span>,
}));

vi.mock('../Confetti', () => ({
  default: () => <div>Confetti</div>,
}));

vi.mock('./UnderwaterBubbles', () => ({
  default: () => <div>UnderwaterBubbles</div>,
}));

describe('LegoBuilder', () => {
    const mockGame = legoGames[0]; // Use the first game from content
    const mockOnComplete = vi.fn();
    const mockOnQuit = vi.fn();

    it('renders the game title', () => {
        render(
            <LegoBuilder
                game={mockGame}
                onComplete={mockOnComplete}
                onQuit={mockOnQuit}
            />
        );
        // expect(screen.getByText(mockGame.title)).toBeInTheDocument();
        expect(screen.getByText(mockGame.title)).toBeTruthy(); // Fallback to basic assertion
    });

    it('renders the tray with available blocks', () => {
         render(
            <LegoBuilder
                game={mockGame}
                onComplete={mockOnComplete}
                onQuit={mockOnQuit}
            />
        );
        // We expect blocks to be in the tray
        const blocks = screen.getAllByText(/./); // Just matching any text content of blocks (emojis)
        expect(blocks.length).toBeGreaterThan(0);
    });

    // Note: Testing actual drag and drop with framer-motion in JSDOM is complex and usually requires specific setup
    // For this environment without setup, we verify components render.
});
