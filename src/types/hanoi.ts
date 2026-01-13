// filepath: src/types/hanoi.ts
export type HanoiTheme = 'winter' | 'space' | 'pirate' | 'jungle';
export type PenguinSize = number; // 1 = smallest, increases with size
export type PenguinEmotion = 'normal' | 'happy' | 'sad' | 'warning' | 'proud';

export interface ThemeColors {
  background: string;
  base: string;
  rod: string;
  highlight: string;
  body: string;
  belly: string;
  feet: string;
  beak: string;
}

export const THEME_COLORS: Record<HanoiTheme, ThemeColors> = {
  winter: {
    background: '#ebf8ff',
    base: '#90cdf4',
    rod: '#63b3ed',
    highlight: '#4299e1',
    body: '#2d3748',
    belly: '#f7fafc',
    feet: '#ed8936',
    beak: '#ed8936',
  },
  space: {
    background: '#1a202c',
    base: '#2d3748',
    rod: '#4a5568',
    highlight: '#63b3ed',
    body: '#ffffff',
    belly: '#edf2f7',
    feet: '#4fd1c5',
    beak: '#7f9cf5',
  },
  pirate: {
    background: '#fff5f5',
    base: '#fc8181',
    rod: '#f56565',
    highlight: '#e53e3e',
    body: '#2d3748',
    belly: '#e2e8f0',
    feet: '#f6ad55',
    beak: '#ed8936',
  },
  jungle: {
    background: '#f0fff4',
    base: '#68d391',
    rod: '#48bb78',
    highlight: '#38a169',
    body: '#2f855a',
    belly: '#c6f6d5',
    feet: '#f6ad55',
    beak: '#ed8936',
  },
};

export type HanoiState = {
  rods: PenguinSize[][];
  moveCount: number;
  isSolved: boolean;
};

