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
  it('hides child-facing CEFR codes while keeping the learning-progress section', () => {
    const { container } = render(
      <GrowthStrip progress={progress({ wordsAtLevel: 18 })} ageBand="8-10" lang="en" />,
    );

    expect(screen.getByText('Learning levels')).toBeTruthy();
    expect(screen.queryByText(/\bA1\b|\bA2\b|\bC2\b|CEFR/i)).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByText(/words to level up|flowers grown|plants to tend/i)).toBeNull();
    expect(container.querySelector('.lucide-star')).toBeNull();
  });

  it('keeps CEFR levels hidden even when progress is ready for the next level', () => {
    render(
      <GrowthStrip
        progress={progress({ wordsAtLevel: 30, recentAccuracies: [80, 80, 80] })}
        ageBand="8-10"
        lang="en"
      />,
    );

    expect(screen.queryByText(/\bA1\b|\bA2\b|next level|unlock|champion/i)).toBeNull();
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

  it('hides the highest level code rather than implying proficiency', () => {
    render(
      <GrowthStrip progress={progress({ currentLevel: 'C2' })} ageBand="3-5" lang="en" />,
    );

    expect(screen.getByText('Learning levels')).toBeTruthy();
    expect(screen.queryByText(/\bC2\b|highest CEFR level/i)).toBeNull();
    expect(screen.queryByText(/mastery|proficien/i)).toBeNull();
  });
});
