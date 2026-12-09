import { render, screen } from '@testing-library/react';
import type { UnifiedGameSession } from '@/services/game/UnifiedSessionService';
import { RecentActivityCard, type RecentSessionData } from '../widgets/RecentActivityCard';

function makeSession(language: 'en' | 'es', supportLanguage: 'en' | 'es'): RecentSessionData {
  const timestamp = '2026-01-01T00:00:00.000Z';
  const rawSession: UnifiedGameSession = {
    id: 'languagebee-session',
    profileId: 'profile-1',
    gameId: 'languagebee-flashcard',
    gameName: 'Word Match',
    gameCategory: 'language',
    startedAt: timestamp,
    completedAt: timestamp,
    durationSeconds: 60,
    score: 0,
    scoreType: 'percentage',
    skillsPracticed: [],
    metadata: { language: { language, supportLanguage } },
  };

  return {
    id: rawSession.id,
    gameType: 'languagebee-flashcard',
    date: timestamp,
    score: 0,
    duration: 60,
    skillsPracticed: [],
    rawSession,
  };
}

describe('RecentActivityCard language direction', () => {
  it('labels English practice with Spanish help', () => {
    render(<RecentActivityCard session={makeSession('en', 'es')} />);
    expect(screen.getByText('English practice with Spanish help')).toBeInTheDocument();
  });

  it('labels Spanish practice with English help', () => {
    render(<RecentActivityCard session={makeSession('es', 'en')} />);
    expect(screen.getByText('Spanish practice with English help')).toBeInTheDocument();
  });
});
