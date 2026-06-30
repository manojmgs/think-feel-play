// @languagebee-mode
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextLevelStrip } from '../home-v2/NextLevelStrip';
import { defaultLanguageCEFRProgress } from '../engine/adaptiveLevel';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';

function progress(overrides: Partial<LanguageCEFRProgress>): LanguageCEFRProgress {
  return { ...defaultLanguageCEFRProgress('es'), ...overrides };
}

describe('NextLevelStrip — child home level climb', () => {
  it('shows words remaining and the climb to the next level', () => {
    render(<NextLevelStrip progress={progress({ wordsAtLevel: 18 })} ageBand="8-10" lang="en" />);
    expect(screen.getByText('12')).toBeTruthy(); // 30 - 18
    expect(screen.getByText('words to level up')).toBeTruthy();
    expect(screen.getByText('A1')).toBeTruthy();
    expect(screen.getByText('A2')).toBeTruthy();
  });

  it('shows a motivating challenge line when ready to promote', () => {
    render(
      <NextLevelStrip
        progress={progress({ wordsAtLevel: 30, recentAccuracies: [80, 80, 80] })}
        ageBand="8-10"
        lang="en"
      />,
    );
    expect(screen.getByText(/take on the next level/i)).toBeTruthy();
  });

  it('celebrates the champion state at the ceiling, with no "words to go"', () => {
    render(
      <NextLevelStrip
        progress={progress({ currentLevel: 'C2', wordsAtLevel: 150 })}
        ageBand="14-18"
        lang="en"
      />,
    );
    expect(screen.getByText(/champion/i)).toBeTruthy();
    expect(screen.queryByText('words to level up')).toBeNull();
  });
});
