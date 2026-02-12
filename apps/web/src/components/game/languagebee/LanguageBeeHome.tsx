// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * LanguageBee Home - Game Launcher
 *
 * Shows available language games for the child's age band
 * Displays progress overview and word mastery stats
 * Mobile-first, child-friendly design
 *
 * Age-gates games based on LANGUAGE_AGE_RULES.md
 *
 * @see doc/languagebee/README.md
 */

import { Sparkles, Star, BookOpen, Heart, Zap, Trophy } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';

import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import { TIER_0_WORD_COUNT } from '@/data/languagebee/foundationWords';

interface GameMetadata {
  id: LanguageGameType;
  name: string;
  emoji: string;
  description: string;
  minAge: number;
  primarySkill: string;
  available: boolean;
}

const ALL_GAMES: GameMetadata[] = [
  {
    id: 'pronunciation',
    name: 'Speak & Learn',
    emoji: '🎤',
    description: 'Listen and say words - practice pronunciation!',
    minAge: 3,  // Available for all ages
    primarySkill: 'Speaking',
    available: true,
  },
  {
    id: 'flashcard',
    name: 'Word Match',
    emoji: '🎴',
    description: 'Match words to their meanings',
    minAge: 3,  // Available for all ages
    primarySkill: 'Classification',
    available: true,
  },
  {
    id: 'meaning-to-word',
    name: 'Word Recall',
    emoji: '🧠',
    description: 'Remember and find the right word',
    minAge: 5,  // Needs some reading ability
    primarySkill: 'Memory',
    available: true,
  },
  {
    id: 'sentence-to-word',
    name: 'Fill the Blank',
    emoji: '📝',
    description: 'Complete sentences with the right words',
    minAge: 6,  // Needs sentence comprehension
    primarySkill: 'Context',
    available: true,
  },
  {
    id: 'emotion-matching',
    name: 'Feeling Words',
    emoji: '😊',
    description: 'Match feeling words to situations',
    minAge: 3,  // Emotions are age-appropriate
    primarySkill: 'Emotions',
    available: true,
  },
  {
    id: 'mixed-practice',
    name: 'Word Challenge',
    emoji: '⚡',
    description: 'Mix of all word games you know',
    minAge: 8,
    primarySkill: 'Confidence',
    available: false,  // Coming soon
  },
  {
    id: 'timed-practice',
    name: 'Speed Round',
    emoji: '⏱️',
    description: 'Quick word challenges against the clock',
    minAge: 8,
    primarySkill: 'Speed',
    available: false,  // Coming soon
  },
  {
    id: 'sentence-builder',
    name: 'Sentence Builder',
    emoji: '🏗️',
    description: 'Build sentences from word blocks',
    minAge: 7,
    primarySkill: 'Grammar',
    available: false,  // Coming soon
  },
];

interface LanguageBeeHomeProps {
  profileId: string;
  childName: string;
  ageBand: AgeBand;
  unlockedThroughAgeBand?: AgeBand;
  onSelectGame: (gameType: LanguageGameType) => void;
  onExit: () => void;
  // Progress data (simplified for Phase 1, will connect to service in Phase 2)
  wordsMastered?: number;
  totalSessions?: number;
  streakDays?: number;
  // Best accuracy for unlock tracking
  bestAccuracyByGame?: Partial<Record<LanguageGameType, number>>;
}

// Map of required games per age band to unlock next band
// These should be games available AT the current band that need mastery
const UNLOCK_REQUIREMENTS: Record<AgeBand, LanguageGameType[]> = {
  '3-5': ['pronunciation'],      // Need to master Speak & Learn to unlock 5-7
  '5-7': ['flashcard'],          // Need to master Word Match to unlock 8-10
  '8-10': ['meaning-to-word'],   // Need to master Word Recall to unlock 11-13
  '11-13': ['sentence-to-word'], // Need to master Fill the Blank to unlock 14-17
  '14-17': [],                   // No next level
};

// Human-friendly game names
const GAME_NAMES: Record<LanguageGameType, string> = {
  'flashcard': 'Word Match',
  'meaning-to-word': 'Word Recall',
  'sentence-to-word': 'Fill the Blank',
  'pronunciation': 'Speak & Learn',
  'emotion-matching': 'Emotion Match',
  'mixed-practice': 'Word Challenge',
  'timed-practice': 'Timed Practice',
  'rewrite-tone': 'Rewrite & Tone',
  'argument-debate': 'Argument & Debate',
  'sentence-builder': 'Sentence Builder',
};

export function LanguageBeeHome({
  profileId: _profileId,
  childName,
  ageBand,
  unlockedThroughAgeBand,
  onSelectGame,
  onExit,
  wordsMastered = 0,
  totalSessions = 0,
  streakDays = 0,
  bestAccuracyByGame = {},
}: LanguageBeeHomeProps) {
  // Parse max age from band (e.g., "8-10" → 10)
  const childMaxAge = parseInt(ageBand.split('-')[1] || ageBand.split('-')[0]);

  const AGE_BANDS_ORDER: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];
  const currentBandIndex = AGE_BANDS_ORDER.indexOf(ageBand);
  const nextBand = currentBandIndex >= 0 ? AGE_BANDS_ORDER[currentBandIndex + 1] : undefined;

  const unlockedIndex = unlockedThroughAgeBand ? AGE_BANDS_ORDER.indexOf(unlockedThroughAgeBand) : -1;
  const isNextBandUnlocked = nextBand ? unlockedIndex >= AGE_BANDS_ORDER.indexOf(nextBand) : false;

  // Filter games by age - show games appropriate for child's max age
  const baseAgeCap = isNextBandUnlocked && nextBand
    ? parseInt(nextBand.split('-')[1] || nextBand.split('-')[0])
    : childMaxAge;

  // Available games: implemented + age appropriate
  const availableGames = ALL_GAMES.filter(game =>
    game.minAge <= baseAgeCap && game.available
  );

  // Coming soon games: not yet implemented but would be available at this age
  const comingSoonGames = ALL_GAMES.filter(game =>
    game.minAge <= baseAgeCap && !game.available
  );

  // Locked games: age-gated (require next band unlock)
  const lockedNextBandGames = !isNextBandUnlocked && nextBand
    ? ALL_GAMES.filter(game => game.available && game.minAge > childMaxAge)
    : [];

  const masteryPercent = Math.round((wordsMastered / TIER_0_WORD_COUNT) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 pb-8">
      {/* Header */}
      <div className="max-w-4xl mx-auto pt-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <Sparkles className="w-10 h-10 text-purple-600" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              LanguageBee
            </h1>
            <Sparkles className="w-10 h-10 text-pink-600" />
          </div>
          <p className="text-lg md:text-xl text-gray-600 font-medium">
            Hi {childName}! Ready to learn new words? 🎉
          </p>
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="mb-8 bg-white/80 backdrop-blur border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Trophy className="w-6 h-6 text-yellow-500" />
                Your Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {/* Words Mastered */}
                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border-2 border-green-200">
                  <Star className="w-8 h-8 text-green-600 mx-auto mb-2 fill-current" />
                  <div className="text-3xl font-bold text-green-700">{wordsMastered}</div>
                  <div className="text-sm text-green-600 font-medium">Words Mastered</div>
                </div>

                {/* Sessions Played */}
                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border-2 border-blue-200">
                  <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-blue-700">{totalSessions}</div>
                  <div className="text-sm text-blue-600 font-medium">Games Played</div>
                </div>

                {/* Streak */}
                <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border-2 border-orange-200">
                  <Zap className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-orange-700">{streakDays}</div>
                  <div className="text-sm text-orange-600 font-medium">Day Streak 🔥</div>
                </div>
              </div>

              {/* Mastery Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600 font-medium">
                  <span>Overall Progress</span>
                  <span>{wordsMastered} / {TIER_0_WORD_COUNT} words</span>
                </div>
                <Progress value={masteryPercent} className="h-3" />
                <p className="text-xs text-gray-500 text-center italic">
                  {masteryPercent < 10 && "Just getting started! 🌱"}
                  {masteryPercent >= 10 && masteryPercent < 30 && "You're making progress! 🌿"}
                  {masteryPercent >= 30 && masteryPercent < 60 && "Great work! Keep it up! 🌳"}
                  {masteryPercent >= 60 && masteryPercent < 90 && "Almost there! You're amazing! ⭐"}
                  {masteryPercent >= 90 && "Wow! You're a word master! 🏆"}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Games Grid */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Heart className="w-6 h-6 text-pink-500 fill-current" />
            Choose a Game
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableGames.map((game, idx) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-purple-300 bg-white"
                  onClick={() => onSelectGame(game.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2 text-xl mb-1">
                          <span className="text-4xl">{game.emoji}</span>
                          <span>{game.name}</span>
                        </CardTitle>
                        <CardDescription className="text-base">
                          {game.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-purple-600 font-medium bg-purple-50 px-3 py-1 rounded-full">
                        {game.primarySkill}
                      </span>
                      <Button
                        variant="default"
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                      >
                        Play Now! →
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {lockedNextBandGames.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Next Level (Locked)</h3>
              {/* Show specific unlock requirements */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-purple-700 font-medium mb-2">
                  🎯 To unlock the next level, get <span className="font-bold">80%</span> in:
                </p>
                <ul className="text-sm text-purple-600 space-y-1">
                  {(UNLOCK_REQUIREMENTS[ageBand] || []).map((gameType) => {
                    const bestScore = bestAccuracyByGame[gameType] ?? 0;
                    const isComplete = bestScore >= 80;
                    return (
                      <li key={gameType} className="flex items-center gap-2">
                        {isComplete ? (
                          <span className="text-green-600">✅</span>
                        ) : (
                          <span className="text-orange-500">🔸</span>
                        )}
                        <span className={isComplete ? 'line-through text-gray-400' : ''}>
                          {GAME_NAMES[gameType]}
                        </span>
                        {bestScore > 0 && (
                          <span className={`text-xs px-2 py-0.5 rounded ${isComplete ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                            Best: {bestScore}%
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lockedNextBandGames.map((game) => (
                  <Card
                    key={game.id}
                    className="bg-gray-50 border-dashed border-2 border-gray-300 opacity-70"
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-xl">
                        <span className="text-4xl">{game.emoji}</span>
                        <span>{game.name}</span>
                        <span className="ml-auto text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">Locked</span>
                      </CardTitle>
                      <CardDescription className="text-base">{game.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button disabled className="w-full">
                        Locked (need 80%)
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Coming Soon Games */}
          {comingSoonGames.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-500 mb-3">Coming Soon 🚀</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {comingSoonGames.map((game) => (
                  <Card
                    key={game.id}
                    className="bg-gray-50/50 border-dashed border-2 border-gray-200 opacity-60"
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-lg text-gray-500">
                        <span className="text-3xl grayscale">{game.emoji}</span>
                        <span>{game.name}</span>
                        <span className="ml-auto text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">Soon</span>
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-400">{game.description}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Exit Button */}
        <div className="text-center">
          <Button
            variant="outline"
            onClick={onExit}
            className="border-2 hover:bg-gray-50"
          >
            Back to Main Menu
          </Button>
        </div>
      </div>
    </div>
  );
}
