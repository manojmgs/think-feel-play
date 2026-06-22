import { useLanguage } from '@/contexts/LanguageContext';

/**
 * ScoreBoard Component - REDESIGNED per MASTER_DESIGN_FRAMEWORK
 *
 * REMOVED: Numeric score display (violates Commandment #3: "No points for actions")
 * ADDED: Skill development badges showing progress through patterns
 *
 * Framework Quote: "celebrate thinking patterns, not speed"
 */

interface SkillProgress {
  emotion: number;
  logic: number;
  empathy: number;
  'problem-solving': number;
}

interface ScoreBoardProps {
  player1Name: string;
  player2Name: string;
  player1Score: number;        // Kept for internal tracking only, NOT displayed
  player2Score: number;        // Kept for internal tracking only, NOT displayed
  currentRound: number;
  totalRounds: number;
  isSinglePlayer: boolean;
  // NEW: Optional skill progress for badge display
  player1Skills?: SkillProgress;
  player2Skills?: SkillProgress;
}

// Skill icons per MASTER_DESIGN_FRAMEWORK skill clusters
// labelKey will be translated in-place so labels are localized.
const SKILL_ICONS: Record<keyof SkillProgress, { emoji: string; labelKey: string }> = {
  emotion: { emoji: '😊', labelKey: 'game.skill.emotion' },
  logic: { emoji: '🧠', labelKey: 'game.skill.logic' },
  empathy: { emoji: '❤️', labelKey: 'game.skill.empathy' },
  'problem-solving': { emoji: '🔧', labelKey: 'game.skill.problemSolving' },
};

// Render skill badges instead of numeric score
const SkillBadges = ({ skills, totalQuestions: _totalQuestions }: { skills?: SkillProgress; totalQuestions: number }) => {
  const { t } = useLanguage();
  if (!skills) return null;

  const activeSkills = Object.entries(skills).filter(([_, count]) => count > 0);

  if (activeSkills.length === 0) {
    return (
      <div className="flex items-center gap-1 text-muted-foreground text-xs">
        <span>🌱</span>
        <span>{t('game.skillsGrowing')}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap justify-end">
      {activeSkills.map(([skill, count]) => {
        const skillInfo = SKILL_ICONS[skill as keyof SkillProgress];
        return (
          <div
            key={skill}
            className="flex items-center gap-1 px-2 py-1 bg-primary/10 rounded-full text-xs font-bold"
            title={`${t(skillInfo.labelKey)}: ${count} ${t('game.patternsDiscovered')}`}
          >
            <span>{skillInfo.emoji}</span>
            <span className="text-primary">{count}</span>
          </div>
        );
      })}
    </div>
  );
};

const ScoreBoard = ({
  player1Name,
  player2Name,
  player1Score: _player1Score,      // Internal only - not displayed per framework
  player2Score: _player2Score,      // Internal only - not displayed per framework
  currentRound,
  totalRounds,
  isSinglePlayer,
  player1Skills,
  player2Skills,
}: ScoreBoardProps) => {
  const { t } = useLanguage();

  if (isSinglePlayer) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b-4 border-border shadow-kid p-4 no-print">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🦁</span>
              <span className="font-bold text-player1 text-kid-base">{player1Name}</span>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-muted-foreground font-semibold">{t('question')}</p>
              <p className="text-kid-xl font-black text-foreground">
                {currentRound}/{totalRounds}
              </p>
            </div>
            
            {/* CHANGED: Show skill badges instead of numeric score */}
            <div className="text-right">
              <p className="text-sm text-muted-foreground font-semibold mb-1">
                {t('game.skillsGrowing') || 'Skills Growing'}
              </p>
              <SkillBadges skills={player1Skills} totalQuestions={totalRounds} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b-4 border-border shadow-kid p-4 no-print">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-4">
          {/* Player 1 */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🦁</span>
              <span className="font-bold text-player1 truncate max-w-[80px] md:max-w-none">
                {player1Name}
              </span>
            </div>
            {/* CHANGED: Show skill badges instead of score bar */}
            <SkillBadges skills={player1Skills} totalQuestions={totalRounds} />
          </div>

          {/* Center - Round indicator */}
          <div className="text-center px-4">
            <p className="text-sm text-muted-foreground font-semibold">{t('round')}</p>
            <p className="text-kid-xl font-black text-foreground">
              {currentRound}/{totalRounds}
            </p>
          </div>

          {/* Player 2 */}
          <div className="flex-1 text-right">
            <div className="flex items-center justify-end gap-2 mb-2">
              <span className="font-bold text-player2 truncate max-w-[80px] md:max-w-none">
                {player2Name}
              </span>
              <span className="text-2xl">🦊</span>
            </div>
            {/* CHANGED: Show skill badges instead of score bar */}
            <SkillBadges skills={player2Skills} totalQuestions={totalRounds} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreBoard;
