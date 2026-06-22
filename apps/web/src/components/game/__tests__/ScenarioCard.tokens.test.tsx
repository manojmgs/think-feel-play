// @vitest-environment jsdom
import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ScenarioCard from '../ScenarioCard';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { PlanningTokensSession } from '../ScenarioCard';
import { DOMAINS } from '@/constants/domains';
import { withTestProviders } from '@/test/testProviders';

function makeTeenQuestion(): ScenarioQuestion {
  return {
    id: 'test-teen-q1',
    ageBand: '12-15',
    difficulty: 'medium',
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
      text: 'Teen scenario',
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

describe('ScenarioCard planning tokens (12-15)', () => {
  it('shows token badge and spends 1 token on retry after gate completion', () => {
    const q = makeTeenQuestion();

    // Session-scoped tokens (simulates ThinkFeelGame state)
    let available = 5;
    let spent = 0;
    const planningTokens: PlanningTokensSession = {
      enabled: true,
      available,
      max: 10,
      spent,
      message: null,
      setMessage: () => {},
      spend: (cost) => {
        if (available < cost) return false;
        available -= cost;
        spent += cost;
        return true;
      },
    };

    const { rerender } = render(
      withTestProviders(<ScenarioCard question={q} onComplete={() => {}} planningTokens={planningTokens} />)
    );

    const sync = () => {
      planningTokens.available = available;
      planningTokens.spent = spent;
      rerender(withTestProviders(<ScenarioCard question={q} onComplete={() => {}} planningTokens={planningTokens} />));
    };

    // Token badge visible (shows emoji + count format like "🪙 5/10")
    expect(screen.getByText('5/10')).toBeTruthy();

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

    // Gate presents
    fireEvent.click(screen.getByText('Open reflection'));

    // Fill answers
    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: '1234567890' } });
    fireEvent.change(screen.getAllByRole('textbox')[1], { target: { value: 'abcdefghij' } });
    fireEvent.click(screen.getByText('Unlock retry'));

    // Now retry costs 1 token
    expect(screen.getByText('Retry costs tokens')).toBeTruthy();

    // Attempt 4 should spend 1 token
    fireEvent.click(screen.getByText('Try A'));
    sync();

    // Token badge should update to 4/10
    expect(screen.getByText('4/10')).toBeTruthy();
  });
});
