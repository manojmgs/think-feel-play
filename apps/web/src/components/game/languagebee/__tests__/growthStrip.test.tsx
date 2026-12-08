// @languagebee-mode
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GrowthStrip } from '../home-v2/GrowthStrip';
import { defaultLanguageCEFRProgress } from '../engine/adaptiveLevel';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';

function progress(overrides: Partial<LanguageCEFRProgress>): LanguageCEFRProgress {
  return { ...defaultLanguageCEFRProgress('es'), ...overrides };
}

describe('GrowthStrip — neutral learning-level information', () => {
  it('labels current and next levels without reward counters or progress tokens', () => {
    const { container } = render(
      <GrowthStrip progress={progress({ wordsAtLevel: 18 })} ageBand="8-10" lang="en" />,
    );

    expect(screen.getByText('Current learning level:')).toBeTruthy();
    expect(screen.getByText('A1')).toBeTruthy();
    expect(screen.getByText('Next learning step:')).toBeTruthy();
    expect(screen.getByText('A2')).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByText(/words to level up|flowers grown|plants to tend/i)).toBeNull();
    expect(container.querySelector('.lucide-star')).toBeNull();
  });

  it('keeps the next step informational when progression criteria are met', () => {
    render(
      <GrowthStrip
        progress={progress({ wordsAtLevel: 30, recentAccuracies: [80, 80, 80] })}
        ageBand="8-10"
        lang="en"
      />,
    );

    expect(screen.getByText('A1')).toBeTruthy();
    expect(screen.getByText('A2')).toBeTruthy();
    expect(screen.queryByText(/take on the next level|unlock|champion/i)).toBeNull();
  });

  it('provides a neutral continue-learning action', () => {
    const onContinueLearning = vi.fn();
    render(
      <GrowthStrip
        progress={progress({ wordsAtLevel: 18 })}
        ageBand="8-10"
        lang="en"
        onContinueLearning={onContinueLearning}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /continue learning/i }));
    expect(onContinueLearning).toHaveBeenCalledTimes(1);
  });

  it('identifies the current level without claiming overall proficiency at C2', () => {
    render(
      <GrowthStrip progress={progress({ currentLevel: 'C2' })} ageBand="3-5" lang="en" />,
    );

    expect(screen.getByText('Current learning level:')).toBeTruthy();
    expect(screen.getByText('C2')).toBeTruthy();
    expect(screen.getByText('This is the highest learning level available for this language.')).toBeTruthy();
    expect(screen.queryByText('Next learning step:')).toBeNull();
    expect(screen.queryByText(/mastery|proficien/i)).toBeNull();
  });
});
