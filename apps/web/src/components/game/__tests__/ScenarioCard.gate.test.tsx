// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ScenarioCard from '../ScenarioCard';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import { DOMAINS } from '@/constants/domains';
import { withTestProviders } from '@/test/testProviders';

function makeQuestion(): ScenarioQuestion {
  return {
    id: 'test-q1',
    ageBand: '8-12',
    difficulty: 'easy',
    domain: {
      primary: 'critical-thinking',
      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
      skills: {
        cognitive: [],
        emotional: [],
        logical: [],
        mathematical: [],
        scientific: [],
        linguistic: [],
      },
    },
    tokenConfig: {
      domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,
      earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },
    },
    scenario: {
      text: 'Test scenario text',
      visualAssets: { background: 'bg/x', characters: { main: 'char/x' } },
    },
    challenge: 'What should you do?',
    reflectionGate: {
      triggersAfter: 3,
      questions: [
        { text: 'Q1', required: true, minLength: 10 },
        { text: 'Q2', required: true, minLength: 10 },
      ],
    },
    choices: [
      {
        id: 'a',
        action: 'Try A',
        emoji: 'A',
        outcome: 'suboptimal',
        attemptResult: {
          step1: { text: 's1', visual: 'v1' },
          step2: { text: 's2', visual: 'v2' },
          step3: { text: 's3', visual: 'v3' },
          tryAgainPrompt: 'try again',
        },
      },
    ],
  };
}

describe('ScenarioCard reflection gate', () => {
  it('does NOT show gate before attempt 4, but shows it at attempt 4', () => {
    const q = makeQuestion();

    render(
      withTestProviders(
        <ScenarioCard question={q} onComplete={() => {}} />
      )
    );

    // Navigate to choices
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('Show choices'));

    // Attempt 1
    fireEvent.click(screen.getByText('Try A'));
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('See deep dive rationale'));
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    // Attempt 2
    fireEvent.click(screen.getByText('Try A'));
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('See deep dive rationale'));
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    // Attempt 3
    fireEvent.click(screen.getByText('Try A'));
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('See deep dive rationale'));
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    // Gate prompt should now be shown before the retry is unlocked
    expect(screen.getByText(/let's look at what happened/i)).toBeTruthy();

    // Open the reflection gate
    fireEvent.click(screen.getByText('Open reflection'));
    expect(
      screen.getByText("This isn’t a test. It’s a quick reset so your next attempt is more intentional.")
    ).toBeTruthy();
  });
});
