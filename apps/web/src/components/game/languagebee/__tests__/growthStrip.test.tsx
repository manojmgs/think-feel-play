// @languagebee-mode
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GrowthStrip } from '../home-v2/GrowthStrip';
import { defaultLanguageCEFRProgress } from '../engine/adaptiveLevel';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';
import type { LivingProgress } from '../domain/livingProgress';

function progress(overrides: Partial<LanguageCEFRProgress>): LanguageCEFRProgress {
  return { ...defaultLanguageCEFRProgress('es'), ...overrides };
}

describe('GrowthStrip — child home level climb', () => {
  it('shows words remaining and the climb to the next level', () => {
    render(<GrowthStrip progress={progress({ wordsAtLevel: 18 })} ageBand="8-10" lang="en" />);
    expect(screen.getByText('12')).toBeTruthy(); // 30 - 18
    expect(screen.getByText('words to level up')).toBeTruthy();
    expect(screen.getByText('A1')).toBeTruthy();
    expect(screen.getByText('A2')).toBeTruthy();
  });

  it('shows a motivating challenge line when ready to promote', () => {
    render(
      <GrowthStrip
        progress={progress({ wordsAtLevel: 30, recentAccuracies: [80, 80, 80] })}
        ageBand="8-10"
        lang="en"
      />,
    );
    expect(screen.getByText(/take on the next level/i)).toBeTruthy();
  });

  it('renders a working call-to-action that launches play', () => {
    const onAccept = vi.fn();
    render(
      <GrowthStrip progress={progress({ wordsAtLevel: 18 })} ageBand="8-10" lang="en" onAccept={onAccept} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /take the challenge/i }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it('intensifies copy in the final stretch (goal-gradient)', () => {
    render(<GrowthStrip progress={progress({ wordsAtLevel: 28 })} ageBand="8-10" lang="en" />); // 2 left
    expect(screen.getByText(/finish strong/i)).toBeTruthy();
  });

  it('shows the accuracy gate when words are done but confidence is pending', () => {
    render(
      <GrowthStrip
        progress={progress({ wordsAtLevel: 30, recentAccuracies: [60, 60, 60] })}
        ageBand="8-10"
        lang="en"
      />,
    );
    expect(screen.getByText(/confident plays/i)).toBeTruthy();
  });

  it('encourages growth (not false champion) at an AGE-gated ceiling', () => {
    render(
      <GrowthStrip progress={progress({ currentLevel: 'A1', wordsAtLevel: 99 })} ageBand="3-5" lang="en" />,
    );
    expect(screen.getByText(/unlock as you grow/i)).toBeTruthy();
    expect(screen.queryByText(/champion/i)).toBeNull();
  });

  it('celebrates the champion state only at true mastery (C2)', () => {
    render(
      <GrowthStrip
        progress={progress({ currentLevel: 'C2', wordsAtLevel: 150 })}
        ageBand="14-18"
        lang="en"
      />,
    );
    expect(screen.getByText(/champion/i)).toBeTruthy();
    expect(screen.queryByText('words to level up')).toBeNull();
  });

  it('folds the living garden in as a footer (flowers grown + plants to tend)', () => {
    const living: LivingProgress = {
      wordsGrown: 24,
      currentLevel: 'A1',
      plantsNeedingCare: 3,
      daysSinceLastVisit: 0,
      absenceTone: 'fresh',
      hasAnyGrowth: true,
    };
    render(<GrowthStrip progress={progress({ wordsAtLevel: 18 })} ageBand="8-10" lang="en" living={living} />);
    expect(screen.getByText(/24/)).toBeTruthy();
    expect(screen.getByText(/flowers grown/i)).toBeTruthy();
    expect(screen.getByText(/plants to tend/i)).toBeTruthy();
  });
});
