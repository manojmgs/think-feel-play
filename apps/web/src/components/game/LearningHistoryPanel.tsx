import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useLearningHistory, StruggleArea } from '@/hooks/useLearningHistory';
import { Progress } from '@/components/ui/progress';

interface LearningHistoryPanelProps {
  onClose: () => void;
}

const LearningHistoryPanel = ({ onClose }: LearningHistoryPanelProps) => {
  const { t } = useLanguage();
  const { sessions, struggleAreas, getSkillSummary, getImprovementTrend } = useLearningHistory();
  
  const skillSummary = getSkillSummary();
  const trend = getImprovementTrend();

  const skillEmojis: Record<string, string> = {
    emotion: '💝',
    logic: '🧠',
    empathy: '🤝',
    'problem-solving': '💡',
  };

  const skillNames: Record<string, string> = {
    emotion: 'Emotions',
    logic: 'Logic',
    empathy: 'Empathy',
    'problem-solving': 'Problem Solving',
  };

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-background via-muted to-background safe-area-inset">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="game-card mb-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-4xl">📚</span>
              <div>
                <h1 className="text-kid-xl font-bold text-foreground">{t('learningHistory')}</h1>
                <p className="text-kid-sm text-muted-foreground">
                  Last {sessions.length} games
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={onClose}
              className="h-12 px-6 text-kid-base rounded-2xl"
            >
              ← {t('back')}
            </Button>
          </div>
        </motion.div>

        {/* Improvement Trend */}
        {trend && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="game-card mb-6"
          >
            <div className="flex items-center gap-4">
              <span className="text-5xl">{trend.improving ? '📈' : '💪'}</span>
              <div>
                <h2 className="text-kid-lg font-bold text-foreground">
                  {trend.improving ? 'Great Progress!' : t('keepPracticing')}
                </h2>
                <p className="text-kid-base text-muted-foreground">
                  {trend.improving 
                    ? `Your recent average is ${trend.recentAvg}% - up from ${trend.olderAvg}%!`
                    : "You're learning! Keep playing to improve!"
                  }
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Skill Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="game-card mb-6"
        >
          <h2 className="text-kid-lg font-bold text-foreground mb-4">
            🎯 {t('skillAnalysis')}
          </h2>
          
          {skillSummary.length === 0 ? (
            <p className="text-kid-base text-muted-foreground text-center py-8">
              Play some games to see your skills! 🎮
            </p>
          ) : (
            <div className="space-y-4">
              {skillSummary.map((skill) => (
                <div key={skill.skill} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-kid-base font-bold flex items-center gap-2">
                      <span>{skillEmojis[skill.skill] || '⭐'}</span>
                      {skillNames[skill.skill] || skill.skill}
                    </span>
                    <span className="text-kid-sm text-muted-foreground">
                      {skill.correct}/{skill.total} ({skill.percentage}%)
                    </span>
                  </div>
                  <Progress 
                    value={skill.percentage} 
                    className="h-3 rounded-full"
                  />
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Practice Areas (Struggles) */}
        {struggleAreas.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="game-card mb-6"
          >
            <h2 className="text-kid-lg font-bold text-foreground mb-4">
              🌟 {t('practiceAreas')}
            </h2>
            <p className="text-kid-sm text-muted-foreground mb-4">
              These questions need more practice - you can do it!
            </p>
            
            <div className="space-y-3">
              {struggleAreas.slice(0, 3).map((area: StruggleArea, index: number) => (
                <div 
                  key={area.questionId}
                  className="p-4 bg-muted rounded-2xl border-2 border-border"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{skillEmojis[area.skill] || '📝'}</span>
                    <div className="flex-1">
                      <p className="text-kid-sm font-medium text-foreground line-clamp-2">
                        {area.questionText}
                      </p>
                      <p className="text-kid-xs text-muted-foreground mt-1">
                        Missed {area.incorrectCount} time{area.incorrectCount > 1 ? 's' : ''} • {skillNames[area.skill]}
                      </p>
                    </div>
                    <span className="text-lg">
                      {index === 0 ? '🎯' : index === 1 ? '⭐' : '💫'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Games */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="game-card"
        >
          <h2 className="text-kid-lg font-bold text-foreground mb-4">
            🎮 Recent Games
          </h2>
          
          {sessions.length === 0 ? (
            <p className="text-kid-base text-muted-foreground text-center py-8">
              No games played yet. Let's start learning! 🚀
            </p>
          ) : (
            <div className="space-y-3">
              {sessions.map((session, index) => (
                <div 
                  key={session.id}
                  className="flex items-center gap-4 p-3 bg-muted rounded-2xl"
                >
                  <span className="text-2xl">
                    {session.correctAnswers >= session.totalQuestions * 0.8 ? '🏆' :
                     session.correctAnswers >= session.totalQuestions * 0.5 ? '⭐' : '💪'}
                  </span>
                  <div className="flex-1">
                    <p className="text-kid-sm font-bold text-foreground">
                      {session.correctAnswers}/{session.totalQuestions} correct
                    </p>
                    <p className="text-kid-xs text-muted-foreground">
                      {new Date(session.date).toLocaleDateString()} • {session.difficulty}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-kid-base font-bold text-primary">{session.score}</p>
                    <p className="text-kid-xs text-muted-foreground">points</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default LearningHistoryPanel;
