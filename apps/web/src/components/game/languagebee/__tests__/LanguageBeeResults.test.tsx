import { render, screen } from '@testing-library/react';
import { LanguageBeeResults } from '../LanguageBeeResults';

const results = {
  sessionId: 'session-1',
  profileId: 'profile-1',
  gameType: 'flashcard' as const,
  totalQuestions: 5,
  correctAnswers: 5,
  accuracyPercent: 100,
  totalTimeSpent: 65,
  wordsLearned: [],
  skillProgress: {},
  questionResults: [],
  completedAt: new Date('2026-01-01T00:00:00.000Z'),
};

describe('LanguageBeeResults', () => {
  it('localizes results and avoids child-facing score language', () => {
    const { container } = render(
      <LanguageBeeResults
        results={results}
        gameName="Word Match"
        uiLang="es"
        onPlayAgain={() => undefined}
        onChooseGame={() => undefined}
        onExit={() => undefined}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Sesión terminada' })).toBeInTheDocument();
    expect(screen.getByText('palabras practicadas')).toBeInTheDocument();
    expect(container.textContent?.toLowerCase()).not.toMatch(
      /\b(accuracy|score|correct|incorrect|stars|trophy)\b/,
    );
  });
});
