/**
 * PuzzleCompletionReflection - Post-Game Reflection for Puzzle Games
 *
 * Child Psychology Approach:
 * - Ages 3-5: No time pressure, celebrate all attempts, focus on engagement
 * - Ages 5-7: Gentle encouragement, process over outcome
 * - Ages 8+: Can handle mild challenge, growth mindset language
 *
 * Skill Awarding Logic:
 * - Award based on completion, not perfection
 * - Younger children get full credit for engagement
 * - Older children can earn bonus for efficiency
 *
 * Supported Games:
 * - Tower of Hanoi → Strategic Thinking, Problem Solving, Sequencing
 * - Sudoku → Pattern Recognition, Logical Deduction, Attention to Detail
 * - Santa Delivery → Planning, Route Optimization, Decision Making
 */

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Brain, ArrowRight, Volume2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { speakText, stopSpeaking } from '@/lib/tts';

// =============================================================================
// TYPES
// =============================================================================

export type PuzzleGameType = 'tower-hanoi' | 'sudoku' | 'santa-delivery';
export type AgeBand = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

export interface PuzzleResult {
  gameType: PuzzleGameType;
  completed: boolean;
  score: number; // 0-100 (efficiency/accuracy)
  timeSeconds: number;
  difficulty: 'easy' | 'medium' | 'hard';

  // Game-specific metrics
  moves?: number;
  optimalMoves?: number;
  hintsUsed?: number;
  errorsCount?: number;
}

export interface SkillAward {
  skillId: string;
  skillName: string;
  emoji: string;
  points: number;
  maxPoints: number;
  description: string;
}

export interface ReflectionQuestion {
  id: string;
  question: string;
  emoji: string;
  options: { id: string; text: string; emoji: string }[];
}

export interface PuzzleReflectionResponse {
  skillsAwarded: SkillAward[];
  reflectionAnswers: Record<string, string>;
  totalPoints: number;
  celebrationLevel: 'bronze' | 'silver' | 'gold' | 'perfect';
  engagementTimeMs: number;
}

interface PuzzleCompletionReflectionProps {
  result: PuzzleResult;
  playerName: string;
  playerAge: number;
  profileId: string;
  onComplete: (response: PuzzleReflectionResponse) => void;
  onSkip?: () => void;
}

// =============================================================================
// SKILL DEFINITIONS BY GAME
// =============================================================================

const GAME_SKILLS: Record<PuzzleGameType, { id: string; name: string; emoji: string; description: string }[]> = {
  'tower-hanoi': [
    { id: 'LOGIC_STRATEGIC', name: 'Strategic Thinking', emoji: '🎯', description: 'Planning moves ahead' },
    { id: 'LOGIC_PROBLEM_SOLVING', name: 'Problem Solving', emoji: '🧩', description: 'Finding solutions step by step' },
    { id: 'LOGIC_PATTERNS', name: 'Pattern Recognition', emoji: '🔄', description: 'Seeing the repeating pattern' },
  ],
  'sudoku': [
    { id: 'LOGIC_PATTERNS', name: 'Pattern Recognition', emoji: '🔢', description: 'Finding number patterns' },
    { id: 'LOGIC_DEDUCTIVE', name: 'Logical Deduction', emoji: '🔍', description: 'Figuring out what must be true' },
    { id: 'LOGIC_CRITICAL', name: 'Attention to Detail', emoji: '👁️', description: 'Checking carefully' },
  ],
  'santa-delivery': [
    { id: 'LOGIC_STRATEGIC', name: 'Route Planning', emoji: '🗺️', description: 'Finding the best path' },
    { id: 'LIFE_DAILY_PLANNING', name: 'Decision Making', emoji: '🤔', description: 'Choosing wisely' },
    { id: 'LOGIC_PROBLEM_SOLVING', name: 'Problem Solving', emoji: '🎁', description: 'Delivering all presents' },
  ],
};

// =============================================================================
// AGE-APPROPRIATE MESSAGES
// =============================================================================

function getAgeBand(age: number): AgeBand {
  if (age <= 5) return '3-5';
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

const CELEBRATION_MESSAGES: Record<AgeBand, Record<'bronze' | 'silver' | 'gold' | 'perfect', string>> = {
  '3-5': {
    bronze: 'You did it! You finished the puzzle! 🎉',
    silver: 'Wow! You are a puzzle star! ⭐',
    gold: 'Amazing! You are super smart! 🌟',
    perfect: 'Perfect! You are a puzzle champion! 🏆',
  },
  '5-7': {
    bronze: 'Great job finishing the puzzle! Keep practicing! 🎉',
    silver: 'Wonderful work! You solved it really well! ⭐',
    gold: 'Fantastic! Your brain is getting stronger! 🌟',
    perfect: 'Incredible! That was perfect thinking! 🏆',
  },
  '8-10': {
    bronze: 'Good effort! Every puzzle makes you smarter.',
    silver: 'Nice work! You showed good problem-solving.',
    gold: 'Excellent! You used great strategy!',
    perfect: 'Outstanding! That was expert-level thinking!',
  },
  '11-13': {
    bronze: 'Completed! Each attempt builds your logical thinking.',
    silver: 'Well done! Your approach was solid.',
    gold: 'Impressive strategic thinking!',
    perfect: 'Masterful performance! Optimal solution achieved.',
  },
  '14-17': {
    bronze: 'Challenge completed. Analyze what could improve.',
    silver: 'Good execution. Strong logical reasoning shown.',
    gold: 'Excellent efficiency and planning.',
    perfect: 'Perfect optimization. Professional-level solving.',
  },
};

// =============================================================================
// REFLECTION QUESTIONS BY GAME + AGE
// =============================================================================

function getReflectionQuestions(gameType: PuzzleGameType, ageBand: AgeBand): ReflectionQuestion[] {
  // Ages 3-5: Simple, visual, single question
  if (ageBand === '3-5') {
    return [{
      id: 'feeling',
      question: 'How do you feel?',
      emoji: '😊',
      options: [
        { id: 'happy', text: 'Happy!', emoji: '😄' },
        { id: 'proud', text: 'Proud!', emoji: '🌟' },
        { id: 'tired', text: 'A bit tired', emoji: '😴' },
      ],
    }];
  }

  // Ages 5-7: Two simple questions
  if (ageBand === '5-7') {
    const questions: ReflectionQuestion[] = [
      {
        id: 'feeling',
        question: 'How do you feel about finishing?',
        emoji: '🎉',
        options: [
          { id: 'proud', text: 'Really proud!', emoji: '🌟' },
          { id: 'happy', text: 'Happy!', emoji: '😄' },
          { id: 'want-more', text: 'Want to do more!', emoji: '🚀' },
        ],
      },
      {
        id: 'learned',
        question: 'What helped you the most?',
        emoji: '💡',
        options: [
          { id: 'thinking', text: 'Thinking carefully', emoji: '🧠' },
          { id: 'trying', text: 'Trying different ways', emoji: '🔄' },
          { id: 'patience', text: 'Being patient', emoji: '🐢' },
        ],
      },
    ];
    return questions;
  }

  // Ages 8+: Game-specific reflection
  const gameQuestions: Record<PuzzleGameType, ReflectionQuestion[]> = {
    'tower-hanoi': [
      {
        id: 'strategy',
        question: 'What strategy did you use?',
        emoji: '🎯',
        options: [
          { id: 'planned', text: 'I planned my moves ahead', emoji: '📝' },
          { id: 'pattern', text: 'I found a pattern to follow', emoji: '🔄' },
          { id: 'tried', text: 'I tried different things', emoji: '🧪' },
        ],
      },
      {
        id: 'challenge',
        question: 'What was challenging?',
        emoji: '🤔',
        options: [
          { id: 'many-disks', text: 'Keeping track of all disks', emoji: '🔢' },
          { id: 'rules', text: 'Remembering the rules', emoji: '📋' },
          { id: 'moves', text: 'Finding the shortest way', emoji: '🛤️' },
        ],
      },
    ],
    'sudoku': [
      {
        id: 'approach',
        question: 'How did you solve it?',
        emoji: '🔍',
        options: [
          { id: 'elimination', text: 'Process of elimination', emoji: '❌' },
          { id: 'patterns', text: 'Looking for patterns', emoji: '🔢' },
          { id: 'rows-cols', text: 'Checking rows and columns', emoji: '📊' },
        ],
      },
      {
        id: 'difficulty',
        question: 'How did it feel?',
        emoji: '💭',
        options: [
          { id: 'easy', text: 'I could handle it', emoji: '💪' },
          { id: 'challenging', text: 'It made me think hard', emoji: '🧠' },
          { id: 'tricky', text: 'Some parts were tricky', emoji: '🎢' },
        ],
      },
    ],
    'santa-delivery': [
      {
        id: 'planning',
        question: 'How did you plan your route?',
        emoji: '🗺️',
        options: [
          { id: 'closest', text: 'Went to closest houses first', emoji: '📍' },
          { id: 'cluster', text: 'Grouped nearby houses', emoji: '🏘️' },
          { id: 'explored', text: 'Explored as I went', emoji: '🧭' },
        ],
      },
      {
        id: 'learning',
        question: 'What would you do differently?',
        emoji: '💡',
        options: [
          { id: 'better-plan', text: 'Plan the route first', emoji: '📋' },
          { id: 'same', text: 'Same thing - it worked!', emoji: '✅' },
          { id: 'faster', text: 'Move faster', emoji: '⚡' },
        ],
      },
    ],
  };

  return gameQuestions[gameType] || [];
}

// =============================================================================
// SKILL POINT CALCULATION
// =============================================================================

function calculateSkillAwards(
  result: PuzzleResult,
  ageBand: AgeBand
): SkillAward[] {
  const gameSkills = GAME_SKILLS[result.gameType];
  const maxPointsPerSkill = ageBand === '3-5' ? 10 : ageBand === '5-7' ? 15 : 20;

  return gameSkills.map(skill => {
    let points: number;

    // Ages 3-5: Full points just for completing (no time/efficiency pressure)
    if (ageBand === '3-5') {
      points = result.completed ? maxPointsPerSkill : Math.round(maxPointsPerSkill * 0.7);
    }
    // Ages 5-7: Mostly completion, small bonus for efficiency
    else if (ageBand === '5-7') {
      const completionPoints = result.completed ? maxPointsPerSkill * 0.8 : maxPointsPerSkill * 0.5;
      const efficiencyBonus = Math.round((result.score / 100) * (maxPointsPerSkill * 0.2));
      points = Math.round(completionPoints + efficiencyBonus);
    }
    // Ages 8+: Balance of completion and efficiency
    else {
      const completionPoints = result.completed ? maxPointsPerSkill * 0.6 : maxPointsPerSkill * 0.3;
      const efficiencyBonus = Math.round((result.score / 100) * (maxPointsPerSkill * 0.4));
      points = Math.round(completionPoints + efficiencyBonus);
    }

    // Clamp points
    points = Math.max(1, Math.min(maxPointsPerSkill, points));

    return {
      skillId: skill.id,
      skillName: skill.name,
      emoji: skill.emoji,
      points,
      maxPoints: maxPointsPerSkill,
      description: skill.description,
    };
  });
}

function getCelebrationLevel(score: number, completed: boolean): 'bronze' | 'silver' | 'gold' | 'perfect' {
  if (!completed) return 'bronze';
  if (score >= 95) return 'perfect';
  if (score >= 80) return 'gold';
  if (score >= 60) return 'silver';
  return 'bronze';
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function PuzzleCompletionReflection({
  result,
  playerName,
  playerAge,
  profileId: _profileId,
  onComplete,
  onSkip,
}: PuzzleCompletionReflectionProps) {
  const { language } = useLanguage();
  const { playVictory, playClick } = useSoundEffects();

  const ageBand = getAgeBand(playerAge);
  const shouldAutoPlayTts = playerAge <= 7;

  const [step, setStep] = useState<'celebration' | 'skills' | 'reflection' | 'complete'>('celebration');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [startTime] = useState(Date.now());

  const skillAwards = calculateSkillAwards(result, ageBand);
  const celebrationLevel = getCelebrationLevel(result.score, result.completed);
  const message = CELEBRATION_MESSAGES[ageBand][celebrationLevel];
  const questions = getReflectionQuestions(result.gameType, ageBand);

  const totalPoints = skillAwards.reduce((sum, s) => sum + s.points, 0);

  // Auto-play TTS for young children
  useEffect(() => {
    if (shouldAutoPlayTts && step === 'celebration') {
      const greeting = `Great job ${playerName}! ${message}`;
      speakText(greeting, language);
    }
    return () => stopSpeaking();
  }, [step, shouldAutoPlayTts, playerName, message, language]);

  // Play victory sound on mount
  useEffect(() => {
    if (result.completed) {
      playVictory();
    }
  }, [result.completed, playVictory]);

  const handleNextStep = useCallback(() => {
    playClick();
    if (step === 'celebration') {
      setStep('skills');
    } else if (step === 'skills') {
      if (questions.length > 0) {
        setStep('reflection');
      } else {
        setStep('complete');
      }
    } else if (step === 'reflection') {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setStep('complete');
      }
    }
  }, [step, currentQuestionIndex, questions.length, playClick]);

  const handleAnswerSelect = useCallback((answerId: string) => {
    playClick();
    const questionId = questions[currentQuestionIndex].id;
    setAnswers(prev => ({ ...prev, [questionId]: answerId }));

    // Auto-advance after selection (with delay for visual feedback)
    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setStep('complete');
      }
    }, 500);
  }, [currentQuestionIndex, questions, playClick]);

  // Complete and send response
  useEffect(() => {
    if (step === 'complete') {
      const response: PuzzleReflectionResponse = {
        skillsAwarded: skillAwards,
        reflectionAnswers: answers,
        totalPoints,
        celebrationLevel,
        engagementTimeMs: Date.now() - startTime,
      };

      // Small delay to show completion state
      const timer = setTimeout(() => {
        onComplete(response);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [step, skillAwards, answers, totalPoints, celebrationLevel, startTime, onComplete]);

  // ==========================================================================
  // RENDER CELEBRATION STEP
  // ==========================================================================
  if (step === 'celebration') {
    return (
      <div className="fixed inset-0 z-50 bg-gradient-to-br from-indigo-900/95 via-purple-900/95 to-pink-900/95 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="text-center max-w-md"
        >
          {/* Trophy/Star Animation */}
          <motion.div
            animate={{
              rotate: [0, -10, 10, -10, 0],
              scale: [1, 1.1, 1, 1.1, 1],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-8xl mb-6"
          >
            {celebrationLevel === 'perfect' ? '🏆' : celebrationLevel === 'gold' ? '🌟' : celebrationLevel === 'silver' ? '⭐' : '🎉'}
          </motion.div>

          {/* Player Name */}
          <h1 className="text-4xl font-black text-white mb-4">
            {playerName}!
          </h1>

          {/* Message */}
          <p className="text-xl text-white/90 mb-8 leading-relaxed">
            {message}
          </p>

          {/* Score Badge (hidden for 3-5) */}
          {ageBand !== '3-5' && (
            <Badge className="bg-white/20 text-white text-lg px-4 py-2 mb-8">
              {result.score}% Efficiency
            </Badge>
          )}

          {/* Continue Button */}
          <Button
            onClick={handleNextStep}
            size="lg"
            className="bg-white text-purple-700 hover:bg-white/90 font-bold text-lg px-8 py-6 rounded-2xl shadow-xl"
          >
            See What You Learned! <Sparkles className="ml-2 w-5 h-5" />
          </Button>

          {/* TTS Button for older kids */}
          {!shouldAutoPlayTts && (
            <button
              onClick={() => speakText(message, language)}
              className="mt-4 text-white/60 hover:text-white flex items-center justify-center gap-2 mx-auto"
            >
              <Volume2 className="w-4 h-4" /> Listen
            </button>
          )}
        </motion.div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER SKILLS STEP
  // ==========================================================================
  if (step === 'skills') {
    return (
      <div className="fixed inset-0 z-50 bg-gradient-to-br from-emerald-900/95 via-teal-900/95 to-cyan-900/95 flex items-center justify-center p-4">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center max-w-md w-full"
        >
          <h2 className="text-2xl font-bold text-white mb-2">
            <Brain className="inline-block w-8 h-8 mr-2" />
            Skills You Practiced!
          </h2>
          <p className="text-white/70 mb-6 text-sm">
            Every puzzle makes your brain stronger
          </p>

          <div className="space-y-3 mb-8">
            {skillAwards.map((skill, index) => (
              <motion.div
                key={skill.skillId}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.2 }}
              >
                <Card className="bg-white/10 border-white/20 p-4">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{skill.emoji}</span>
                    <div className="flex-1 text-left">
                      <h3 className="font-bold text-white">{skill.skillName}</h3>
                      <p className="text-xs text-white/60">{skill.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-yellow-400">
                        +{skill.points}
                      </div>
                      <div className="text-[10px] text-white/50">points</div>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(skill.points / skill.maxPoints) * 100}%` }}
                      transition={{ delay: index * 0.2 + 0.3, duration: 0.5 }}
                      className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full"
                    />
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Total Points */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: skillAwards.length * 0.2 + 0.5, type: 'spring' }}
            className="mb-6"
          >
            <Badge className="bg-yellow-400 text-yellow-900 text-xl px-6 py-3 font-black">
              Total: {totalPoints} Points! 🎯
            </Badge>
          </motion.div>

          <Button
            onClick={handleNextStep}
            size="lg"
            className="bg-white text-teal-700 hover:bg-white/90 font-bold text-lg px-8 py-6 rounded-2xl shadow-xl"
          >
            {questions.length > 0 ? 'Quick Reflection' : 'All Done!'} <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </motion.div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER REFLECTION QUESTIONS
  // ==========================================================================
  if (step === 'reflection' && questions.length > 0) {
    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
      <div className="fixed inset-0 z-50 bg-gradient-to-br from-blue-900/95 via-indigo-900/95 to-violet-900/95 flex items-center justify-center p-4">
        <motion.div
          key={currentQuestionIndex}
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -50, opacity: 0 }}
          className="max-w-md w-full"
        >
          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-white/60 mb-1">
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-white rounded-full"
              />
            </div>
          </div>

          {/* Question */}
          <Card className="bg-white/10 border-white/20 p-6 mb-6">
            <div className="text-center mb-6">
              <span className="text-5xl mb-4 block">{currentQuestion.emoji}</span>
              <h2 className="text-xl font-bold text-white">
                {currentQuestion.question}
              </h2>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option) => {
                const isSelected = answers[currentQuestion.id] === option.id;
                return (
                  <motion.button
                    key={option.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswerSelect(option.id)}
                    className={`w-full p-4 rounded-xl text-left flex items-center gap-3 transition-all ${
                      isSelected
                        ? 'bg-white text-indigo-900 shadow-lg'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="font-medium">{option.text}</span>
                  </motion.button>
                );
              })}
            </div>
          </Card>

          {/* Skip for older kids */}
          {onSkip && ageBand !== '3-5' && (
            <button
              onClick={onSkip}
              className="text-white/40 hover:text-white/70 text-sm mx-auto block"
            >
              Skip reflection
            </button>
          )}
        </motion.div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER COMPLETE STATE
  // ==========================================================================
  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-green-900/95 via-emerald-900/95 to-teal-900/95 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="text-8xl mb-6"
        >
          ✨
        </motion.div>
        <h2 className="text-3xl font-black text-white mb-4">
          All Done!
        </h2>
        <p className="text-white/70">
          Great thinking, {playerName}!
        </p>
      </motion.div>
    </div>
  );
}

export default PuzzleCompletionReflection;
