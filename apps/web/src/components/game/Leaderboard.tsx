import { Button } from '@/components/ui/button';
import { GameSession } from '@/hooks/usePlayerProfile';
import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface LeaderboardProps {
  leaderboard: GameSession[];
  currentPlayerId?: string;
  onClose: () => void;
  getLeaderboard: (difficulty?: 'easy' | 'medium' | 'hard') => GameSession[];
}

const Leaderboard = ({ leaderboard, currentPlayerId, onClose, getLeaderboard }: LeaderboardProps) => {
  const [filter, setFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const { t } = useLanguage();

  const filteredLeaderboard = filter === 'all' 
    ? leaderboard 
    : getLeaderboard(filter);

  const difficultyColors = {
    easy: 'bg-success/20 text-success',
    medium: 'bg-warning/20 text-warning-foreground',
    hard: 'bg-primary/20 text-primary',
  };

  const difficultyEmojis = {
    easy: '🌱',
    medium: '⭐',
    hard: '🏆',
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="game-card max-w-lg w-full slide-up">
        <div className="text-center mb-6">
          <span className="text-5xl emoji-bounce inline-block">🏆</span>
          <h2 className="text-kid-xl md:text-kid-2xl font-black text-foreground mt-2">
            {t('game.leaderboard.title')}
          </h2>
          <p className="text-kid-sm text-muted-foreground">
            {t('game.leaderboard.subtitle')}
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {(['all', 'easy', 'medium', 'hard'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`
                px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all
                ${filter === level 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted hover:bg-muted/80'}
              `}
            >
              {level === 'all' ? `🎯 ${t('game.filter.all')}` : `${difficultyEmojis[level]} ${t(`game.filter.${level}`)}`}
            </button>
          ))}
        </div>

        {/* Leaderboard list */}
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {filteredLeaderboard.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <span className="text-4xl block mb-2">📊</span>
              <p>{t('game.leaderboard.noGames')}</p>
              <p className="text-sm">{t('game.leaderboard.beFirst')}</p>
            </div>
          ) : (
            filteredLeaderboard.map((session, index) => (
              <div
                key={session.id}
                className={`
                  flex items-center gap-3 p-3 rounded-xl
                  ${session.playerId === currentPlayerId 
                    ? 'bg-primary/10 border-2 border-primary/30' 
                    : 'bg-muted/50'}
                `}
              >
                {/* Rank */}
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center font-black text-lg
                  ${index === 0 ? 'bg-warning text-warning-foreground' : 
                    index === 1 ? 'bg-muted-foreground/30' : 
                    index === 2 ? 'bg-primary/30 text-primary' : 
                    'bg-muted text-muted-foreground'}
                `}>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                </div>

                {/* Player info */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold truncate">
                    {session.playerName}
                    {session.playerId === currentPlayerId && (
                      <span className="text-primary ml-2 text-sm">(You)</span>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(session.date).toLocaleDateString()}
                  </p>
                </div>

                {/* Difficulty badge */}
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${difficultyColors[session.difficulty]}`}>
                  {difficultyEmojis[session.difficulty]}
                </span>

                {/* Score */}
                <div className="text-right">
                  <p className="text-kid-base font-black text-primary">{session.score}</p>
                  <p className="text-xs text-muted-foreground">{session.correctAnswers}/{session.totalQuestions}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <Button
          onClick={onClose}
          className="w-full mt-6 py-5 rounded-2xl bg-primary hover:bg-primary/90"
        >
          {t('common.back')}
        </Button>
      </div>
    </div>
  );
};

export default Leaderboard;
