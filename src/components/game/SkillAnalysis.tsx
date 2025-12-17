import { Button } from '@/components/ui/button';

interface SkillData {
  skill: string;
  correct: number;
  total: number;
  percentage: number;
}

interface SkillAnalysisData {
  analysis: SkillData[];
  strengths: SkillData[];
  weaknesses: SkillData[];
  totalGames: number;
  totalScore: number;
  avgScore: number;
}

interface SkillAnalysisProps {
  playerName: string;
  data: SkillAnalysisData | null;
  onClose: () => void;
  onPlayToImprove?: (skill: string) => void;
}

const skillLabels: Record<string, { label: string; emoji: string; description: string }> = {
  emotion: { 
    label: 'Understanding Feelings', 
    emoji: '❤️', 
    description: 'Recognizing how people feel' 
  },
  logic: { 
    label: 'Smart Thinking', 
    emoji: '🧮', 
    description: 'Solving puzzles and problems' 
  },
  empathy: { 
    label: 'Being Kind', 
    emoji: '🤝', 
    description: 'Caring about others' 
  },
  'problem-solving': { 
    label: 'Finding Solutions', 
    emoji: '💡', 
    description: 'Making good decisions' 
  },
};

const SkillAnalysis = ({ playerName, data, onClose, onPlayToImprove }: SkillAnalysisProps) => {
  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="game-card max-w-lg w-full text-center slide-up">
          <span className="text-5xl block mb-4">📊</span>
          <h2 className="text-kid-xl font-black mb-2">No Data Yet!</h2>
          <p className="text-muted-foreground mb-6">
            Play some games to see your skills analysis, {playerName}!
          </p>
          <Button onClick={onClose} className="py-5 px-8 rounded-2xl">
            ← Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const getProgressColor = (percentage: number): string => {
    if (percentage >= 80) return 'bg-success';
    if (percentage >= 60) return 'bg-accent';
    if (percentage >= 40) return 'bg-warning';
    return 'bg-destructive';
  };

  const getStrengthLevel = (percentage: number): string => {
    if (percentage >= 80) return 'Super Star!';
    if (percentage >= 60) return 'Great Job!';
    if (percentage >= 40) return 'Getting Better!';
    return 'Keep Practicing!';
  };

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="game-card mb-6 text-center slide-up">
          <span className="text-5xl emoji-bounce inline-block">📊</span>
          <h1 className="text-kid-xl md:text-kid-2xl font-black text-foreground mt-2">
            {playerName}'s Skills
          </h1>
          <p className="text-kid-sm text-muted-foreground">
            See what you're great at and where to improve!
          </p>

          {/* Stats summary */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="bg-muted/50 rounded-xl p-3">
              <p className="text-2xl font-black text-primary">{data.totalGames}</p>
              <p className="text-sm text-muted-foreground">Games</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-3">
              <p className="text-2xl font-black text-success">{data.totalScore}</p>
              <p className="text-sm text-muted-foreground">Total Points</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-3">
              <p className="text-2xl font-black text-accent">{data.avgScore}</p>
              <p className="text-sm text-muted-foreground">Avg Score</p>
            </div>
          </div>
        </div>

        {/* Strengths */}
        {data.strengths.length > 0 && (
          <div className="game-card mb-6 slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">💪</span>
              <h2 className="text-kid-lg font-black text-success">Your Strengths</h2>
            </div>
            <div className="space-y-3">
              {data.strengths.map((skill) => (
                <div key={skill.skill} className="p-3 bg-success/10 rounded-xl border-2 border-success/30">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{skillLabels[skill.skill]?.emoji}</span>
                    <div className="flex-1">
                      <p className="font-bold">{skillLabels[skill.skill]?.label}</p>
                      <p className="text-sm text-muted-foreground">{skillLabels[skill.skill]?.description}</p>
                    </div>
                    <span className="text-kid-base font-black text-success">{skill.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Areas to Improve */}
        {data.weaknesses.length > 0 && (
          <div className="game-card mb-6 slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🌱</span>
              <h2 className="text-kid-lg font-black text-warning-foreground">Keep Practicing</h2>
            </div>
            <div className="space-y-3">
              {data.weaknesses.map((skill) => (
                <div key={skill.skill} className="p-3 bg-warning/10 rounded-xl border-2 border-warning/30">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{skillLabels[skill.skill]?.emoji}</span>
                    <div className="flex-1">
                      <p className="font-bold">{skillLabels[skill.skill]?.label}</p>
                      <p className="text-sm text-muted-foreground">You got {skill.correct} out of {skill.total} right</p>
                    </div>
                    <span className="text-kid-sm font-black text-warning-foreground">{skill.percentage}%</span>
                  </div>
                  {onPlayToImprove && (
                    <Button
                      onClick={() => onPlayToImprove(skill.skill)}
                      size="sm"
                      className="mt-2 w-full bg-warning hover:bg-warning/90 text-warning-foreground"
                    >
                      🎯 Practice This Skill
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Skills Progress */}
        <div className="game-card mb-6 slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">📈</span>
            <h2 className="text-kid-lg font-black">All Skills</h2>
          </div>
          <div className="space-y-4">
            {data.analysis.map((skill) => (
              <div key={skill.skill}>
                <div className="flex justify-between mb-1">
                  <span className="flex items-center gap-2">
                    <span>{skillLabels[skill.skill]?.emoji}</span>
                    <span className="font-bold text-sm">{skillLabels[skill.skill]?.label}</span>
                  </span>
                  <span className="text-sm">
                    <span className="font-bold">{skill.percentage}%</span>
                    <span className="text-muted-foreground ml-2">({skill.correct}/{skill.total})</span>
                  </span>
                </div>
                <div className="h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${getProgressColor(skill.percentage)}`}
                    style={{ width: `${skill.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{getStrengthLevel(skill.percentage)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="game-card mb-6 slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="text-center">
            <span className="text-3xl">💡</span>
            <h3 className="font-bold mt-2">Tips to Improve</h3>
            <ul className="text-left mt-4 space-y-2 text-kid-sm text-muted-foreground">
              <li>• Play more games to practice different skills</li>
              <li>• Take your time to read each question carefully</li>
              <li>• Think about how others might feel</li>
              <li>• Don't worry about making mistakes - that's how we learn!</li>
            </ul>
          </div>
        </div>

        <Button
          onClick={onClose}
          className="w-full py-5 rounded-2xl bg-primary hover:bg-primary/90"
        >
          ← Back to Home
        </Button>
      </div>
    </div>
  );
};

export default SkillAnalysis;
