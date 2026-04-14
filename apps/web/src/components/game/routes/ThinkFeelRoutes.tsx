import type { ReactNode } from 'react';

import QuestionCard from '../QuestionCard';
import RoundReview from '../RoundReview';
import GameResults from '../GameResults';
import ReflectionGate, { type ReflectionResponse } from '../ReflectionGate';
import ConsequenceCard from '../ConsequenceCard';
import ScenarioCard from '../ScenarioCard';
import ParentInsightsCard from '../ParentInsightsCard';
import SuccessAnimation from '../SuccessAnimation';

import type { Question, GameSettings } from '@/data/questions';
import type { DifficultyLevel, GameModeId } from '@/data/contentTemplates';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { PlayerAnswer, PlayerStats } from '../domain/thinkFeelTypes';

type AgeGroup = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

export interface ThinkFeelRoutesProps {
  // playing
  questions: Question[];
  currentQuestionIndex: number;
  currentPlayer: 1 | 2;
  player1Name: string;
  player2Name: string;
  difficulty: DifficultyLevel;
  gameMode: GameModeId;
  gameSettings: GameSettings;
  timeLimit: number;

  feedback: unknown; // passed through to SuccessAnimation
  showReflectionGate: boolean;

  onAnswer: (correct: boolean, timeLeft: number, selectedIndex: number | null) => void;
  onQuit: () => void;
  onReflectionContinue: (response: ReflectionResponse) => void;

  // review
  playerAnswers: PlayerAnswer[];
  onContinueFromReview: () => void;

  // results
  player1Stats: PlayerStats;
  player2Stats: PlayerStats;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  onGoHome: () => void;
  isSinglePlayer: boolean;
  insightsUserId?: string;

  // consequence
  consequenceQuestions: ConsequenceQuestion[];
  currentConsequenceIndex: number;
  onConsequenceComplete: (result: {
    questionId: string;
    choiceId: string;
    helpfulness: number;
    thinkingPattern: string;
    decisionTimeMs: number;
    helpful: boolean;
  }) => void;

  // scenario
  scenarioQuestions: ScenarioQuestion[];
  currentScenarioIndex: number;
  onScenarioComplete: (result: unknown) => void;

  /** Child's age — passed to ConsequenceCard for adaptive timing */
  playerAge?: number;
}

const mapDifficultyToAgeGroup = (difficulty: DifficultyLevel): AgeGroup => {
  if (difficulty === 'easy') return '5-7';
  if (difficulty === 'medium') return '8-10';
  if (difficulty === 'hard') return '11-13';
  return '14-17';
};

export function ThinkFeelRoutes(props: ThinkFeelRoutesProps): {
  playing: ReactNode;
  review: ReactNode;
  results: ReactNode;
  consequencePlaying: ReactNode;
  scenarioPlaying: ReactNode;
} {
  const {
    questions,
    currentQuestionIndex,
    currentPlayer,
    player1Name,
    player2Name,
    difficulty,
    gameSettings,
    timeLimit,
    feedback,
    showReflectionGate,
    onAnswer,
    onQuit,
    onReflectionContinue,
    playerAnswers,
    onContinueFromReview,
    player1Stats,
    player2Stats,
    onPlayAgain,
    onChangeDifficulty,
    onGoHome,
    isSinglePlayer,
    insightsUserId,
    consequenceQuestions,
    currentConsequenceIndex,
    onConsequenceComplete,
    scenarioQuestions,
    currentScenarioIndex,
    onScenarioComplete,
    playerAge,
  } = props;

  const currentQuestion = questions[currentQuestionIndex];

  return {
    playing:
      questions.length > 0 && currentQuestion ? (
        <>
          <SuccessAnimation feedback={feedback as any} />
          <QuestionCard
            key={`${currentQuestionIndex}-${currentPlayer}`}
            question={currentQuestion}
            currentPlayer={currentPlayer}
            playerName={currentPlayer === 1 ? player1Name : player2Name}
            timeLimit={timeLimit}
            onAnswer={onAnswer}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={gameSettings.questionsPerRound}
            onQuit={onQuit}
            ageGroup={mapDifficultyToAgeGroup(difficulty)}
          />

          {showReflectionGate && (
            <ReflectionGate
              recentChoices={[]}
              onContinue={onReflectionContinue}
              playerName={currentPlayer === 1 ? player1Name : player2Name}
              currentSkill={currentQuestion?.skill}
              profileId={insightsUserId ? String(insightsUserId) : undefined}
            />
          )}
        </>
      ) : null,

    consequencePlaying:
      consequenceQuestions.length > 0 ? (
        <div className="pt-8">
          <div className="max-w-2xl mx-auto px-4 mb-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
              <span className="font-medium">{player1Name}</span>
              <span>
                {currentConsequenceIndex + 1} / {consequenceQuestions.length}
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${((currentConsequenceIndex + 1) / consequenceQuestions.length) * 100}%` }}
              />
            </div>
          </div>

          <ConsequenceCard
            key={consequenceQuestions[currentConsequenceIndex].id}
            question={consequenceQuestions[currentConsequenceIndex]}
            onComplete={onConsequenceComplete}
            onQuit={onQuit}
            showReflection={difficulty !== 'easy'}
            playerAge={playerAge}
          />
        </div>
      ) : null,

    review: (
      <RoundReview
        questions={questions.slice(0, gameSettings.questionsPerRound)}
        playerAnswers={playerAnswers}
        playerName={player1Name}
        onContinue={onContinueFromReview}
      />
    ),

    results: (
      <div className="space-y-6">
        <GameResults
          player1Stats={player1Stats}
          player2Stats={player2Stats}
          difficulty={difficulty as 'easy' | 'medium' | 'hard'}
          onPlayAgain={onPlayAgain}
          onChangeDifficulty={onChangeDifficulty}
          onGoHome={onGoHome}
          isSinglePlayer={isSinglePlayer}
        />

        {isSinglePlayer && insightsUserId && (
          <div className="max-w-2xl mx-auto px-4 pb-8">
            <ParentInsightsCard userId={insightsUserId} playerName={player1Name} />
          </div>
        )}
      </div>
    ),

    scenarioPlaying:
      scenarioQuestions.length > 0 && scenarioQuestions[currentScenarioIndex] ? (
        <ScenarioCard
          question={scenarioQuestions[currentScenarioIndex]}
          onComplete={onScenarioComplete}
          onQuit={onQuit}
        />
      ) : null,
  };
}
