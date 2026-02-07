/**
 * SkillTree Component
 *
 * Adaptive skill tree visualization that changes based on age group:
 * - Ages 3-5: Path of Lights (linear stepping stones)
 * - Ages 6-9: Island Bridges (soft branching, max 2 choices)
 * - Ages 10-13: Node Constellations (connected nodes)
 * - Ages 14-17: Cyber Skill Graph (tech dependency graph)
 *
 * Part of Design System v2.0
 *
 * @example
 * <SkillTree
 *   ageGroup="6-9"
 *   skills={skillNodes}
 *   onSkillSelect={(id) => console.log('Selected:', id)}
 *   currentProgress={{ 'skill-1': 100, 'skill-2': 50 }}
 * />
 */

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTheme, type AgeGroup } from '@/contexts/ThemeContext';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { Star, Lock, Zap, ChevronRight } from 'lucide-react';

// ============================================
// Types
// ============================================

export interface SkillNode {
  id: string;
  name: string;
  icon: string; // Emoji or icon name
  description?: string;
  prerequisites: string[];
  category?: string;
}

export interface SkillTreeProps {
  /** Age group determines visual metaphor */
  ageGroup?: AgeGroup;
  /** List of skill nodes */
  skills: SkillNode[];
  /** Callback when a skill is selected */
  onSkillSelect: (skillId: string) => void;
  /** Current progress for each skill (0-100) */
  currentProgress: Record<string, number>;
  /** Optional className */
  className?: string;
}

// ============================================
// Helper Functions
// ============================================

function isUnlocked(skill: SkillNode, progress: Record<string, number>): boolean {
  if (skill.prerequisites.length === 0) return true;
  return skill.prerequisites.every(prereq => (progress[prereq] ?? 0) >= 100);
}

function getMasteryStars(progress: number): number {
  if (progress >= 100) return 3;
  if (progress >= 66) return 2;
  if (progress >= 33) return 1;
  return 0;
}

// ============================================
// Path of Lights (Ages 3-5)
// Linear stepping stones with glowing orbs
// ============================================

interface PathOfLightsProps {
  skills: SkillNode[];
  onSkillSelect: (skillId: string) => void;
  currentProgress: Record<string, number>;
}

function PathOfLights({ skills, onSkillSelect, currentProgress }: PathOfLightsProps) {
  const { feedbackClick } = useDeviceFeedback();

  return (
    <div className="flex flex-col items-center gap-2 py-8">
      {/* Home base */}
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-200 to-amber-400
                      flex items-center justify-center text-4xl shadow-lg border-4 border-amber-300">
        🏠
      </div>

      {skills.map((skill, index) => {
        const unlocked = isUnlocked(skill, currentProgress);
        const progress = currentProgress[skill.id] ?? 0;
        const completed = progress >= 100;

        return (
          <React.Fragment key={skill.id}>
            {/* Connecting line */}
            <div className={cn(
              "w-1 h-8 rounded-full transition-colors duration-500",
              completed ? "bg-gradient-to-b from-yellow-400 to-amber-500" : "bg-muted"
            )} />

            {/* Skill orb */}
            <motion.button
              whileHover={unlocked ? { scale: 1.1 } : {}}
              whileTap={unlocked ? { scale: 0.95 } : {}}
              onClick={() => {
                if (unlocked) {
                  feedbackClick();
                  onSkillSelect(skill.id);
                }
              }}
              disabled={!unlocked}
              className={cn(
                "relative w-20 h-20 rounded-full flex items-center justify-center text-3xl",
                "transition-all duration-300 border-4",
                unlocked
                  ? completed
                    ? "bg-gradient-to-br from-yellow-300 to-amber-500 border-yellow-400 shadow-lg shadow-yellow-400/50"
                    : "bg-gradient-to-br from-sky-200 to-sky-400 border-sky-300 shadow-lg animate-pulse-subtle"
                  : "bg-muted border-muted-foreground/20 opacity-50"
              )}
            >
              {unlocked ? (
                <>
                  <span>{skill.icon}</span>
                  {completed && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full
                                 flex items-center justify-center text-white text-sm"
                    >
                      ✓
                    </motion.div>
                  )}
                </>
              ) : (
                <div className="opacity-40">✨</div>
              )}
            </motion.button>
          </React.Fragment>
        );
      })}

      {/* Goal */}
      <div className="w-1 h-8 bg-muted rounded-full" />
      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-300 to-purple-500
                      flex items-center justify-center text-5xl shadow-xl border-4 border-purple-400
                      animate-bounce-soft">
        ⭐
      </div>
    </div>
  );
}

// ============================================
// Island Bridges (Ages 5-7)
// Bridges between islands with stars for mastery
// ============================================

interface IslandBridgesProps {
  skills: SkillNode[];
  onSkillSelect: (skillId: string) => void;
  currentProgress: Record<string, number>;
}

function IslandBridges({ skills, onSkillSelect, currentProgress }: IslandBridgesProps) {
  const { feedbackClick } = useDeviceFeedback();

  return (
    <div className="relative py-8 px-4">
      {/* Home base */}
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-300 to-green-500
                        flex items-center justify-center text-3xl shadow-lg border-2 border-green-400">
          🏠
        </div>
      </div>

      {/* Skills grid */}
      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
        {skills.map((skill) => {
          const unlocked = isUnlocked(skill, currentProgress);
          const progress = currentProgress[skill.id] ?? 0;
          const stars = getMasteryStars(progress);

          return (
            <motion.button
              key={skill.id}
              whileHover={unlocked ? { scale: 1.05, y: -4 } : {}}
              whileTap={unlocked ? { scale: 0.95 } : {}}
              onClick={() => {
                if (unlocked) {
                  feedbackClick();
                  onSkillSelect(skill.id);
                }
              }}
              disabled={!unlocked}
              className={cn(
                "relative p-4 rounded-2xl flex flex-col items-center gap-2",
                "transition-all duration-300 border-2",
                unlocked
                  ? "bg-card shadow-kid border-border hover:shadow-kid-lg"
                  : "bg-muted/50 border-muted opacity-60"
              )}
            >
              {/* Bridge connector (visual only) */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-4
                              flex items-center justify-center text-lg">
                🌉
              </div>

              {/* Icon */}
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center text-2xl",
                unlocked
                  ? "bg-gradient-to-br from-sky-100 to-sky-200"
                  : "bg-muted"
              )}>
                {unlocked ? skill.icon : <Lock className="w-5 h-5 text-muted-foreground" />}
              </div>

              {/* Name */}
              <span className={cn(
                "text-sm font-bold text-center",
                unlocked ? "text-foreground" : "text-muted-foreground"
              )}>
                {skill.name}
              </span>

              {/* Stars */}
              <div className="flex gap-0.5">
                {[1, 2, 3].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "w-4 h-4",
                      star <= stars
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-muted-foreground/30"
                    )}
                  />
                ))}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Castle goal */}
      <div className="flex justify-center mt-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-300 to-purple-500
                        flex items-center justify-center text-4xl shadow-xl border-2 border-purple-400">
          🏰
        </div>
      </div>
    </div>
  );
}

// ============================================
// Node Constellations (Ages 10-13)
// Connected constellation of nodes
// ============================================

interface NodeConstellationsProps {
  skills: SkillNode[];
  onSkillSelect: (skillId: string) => void;
  currentProgress: Record<string, number>;
}

function NodeConstellations({ skills, onSkillSelect, currentProgress }: NodeConstellationsProps) {
  const { feedbackClick } = useDeviceFeedback();
  const [hoveredSkill, setHoveredSkill] = React.useState<string | null>(null);

  // Create a simple grid layout for constellation
  const gridCols = Math.min(3, Math.ceil(Math.sqrt(skills.length)));

  return (
    <div className="relative py-8 px-4">
      {/* SVG for connecting lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
        {/* Draw lines between prerequisites */}
        {skills.map((skill, i) =>
          skill.prerequisites.map(prereqId => {
            const prereqIndex = skills.findIndex(s => s.id === prereqId);
            if (prereqIndex === -1) return null;

            // Simple line calculation based on grid position
            const fromCol = prereqIndex % gridCols;
            const fromRow = Math.floor(prereqIndex / gridCols);
            const toCol = i % gridCols;
            const toRow = Math.floor(i / gridCols);

            return (
              <line
                key={`${prereqId}-${skill.id}`}
                x1={`${(fromCol + 0.5) * (100 / gridCols)}%`}
                y1={`${(fromRow + 0.5) * (100 / Math.ceil(skills.length / gridCols))}%`}
                x2={`${(toCol + 0.5) * (100 / gridCols)}%`}
                y2={`${(toRow + 0.5) * (100 / Math.ceil(skills.length / gridCols))}%`}
                stroke="hsl(var(--primary))"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            );
          })
        )}
      </svg>

      {/* Skills grid */}
      <div
        className="grid gap-6 relative z-10"
        style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
      >
        {skills.map((skill) => {
          const unlocked = isUnlocked(skill, currentProgress);
          const progress = currentProgress[skill.id] ?? 0;
          const isHovered = hoveredSkill === skill.id;

          return (
            <motion.button
              key={skill.id}
              whileHover={unlocked ? { scale: 1.1 } : {}}
              whileTap={unlocked ? { scale: 0.95 } : {}}
              onHoverStart={() => setHoveredSkill(skill.id)}
              onHoverEnd={() => setHoveredSkill(null)}
              onClick={() => {
                if (unlocked) {
                  feedbackClick();
                  onSkillSelect(skill.id);
                }
              }}
              disabled={!unlocked}
              className="relative flex flex-col items-center gap-2"
            >
              {/* Node */}
              <div className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center text-xl",
                "transition-all duration-300 border-2",
                unlocked
                  ? progress >= 100
                    ? "bg-gradient-to-br from-yellow-400 to-amber-500 border-yellow-300 shadow-lg"
                    : "bg-gradient-to-br from-indigo-400 to-purple-500 border-indigo-300 shadow-md"
                  : "bg-muted border-muted-foreground/20 opacity-40"
              )}>
                {unlocked ? skill.icon : <Lock className="w-4 h-4" />}
              </div>

              {/* Progress ring */}
              {unlocked && progress > 0 && progress < 100 && (
                <svg className="absolute w-16 h-16 -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="hsl(var(--primary) / 0.3)"
                    strokeWidth="3"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="3"
                    strokeDasharray={`${(progress / 100) * 176} 176`}
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {/* Label */}
              <span className={cn(
                "text-xs font-medium text-center max-w-[80px]",
                unlocked ? "text-foreground" : "text-muted-foreground"
              )}>
                {skill.name}
              </span>

              {/* Preview tooltip on hover */}
              <AnimatePresence>
                {isHovered && unlocked && skill.description && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute -bottom-16 left-1/2 -translate-x-1/2
                               bg-card p-2 rounded-lg shadow-lg border text-xs
                               max-w-[150px] z-20"
                  >
                    {skill.description}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// Cyber Skill Graph (Ages 14-17)
// Tech-style dependency graph
// ============================================

interface CyberSkillGraphProps {
  skills: SkillNode[];
  onSkillSelect: (skillId: string) => void;
  currentProgress: Record<string, number>;
}

function CyberSkillGraph({ skills, onSkillSelect, currentProgress }: CyberSkillGraphProps) {
  const { feedbackClick } = useDeviceFeedback();

  // Group by category if available
  const categories = useMemo(() => {
    const cats = new Map<string, SkillNode[]>();
    skills.forEach(skill => {
      const cat = skill.category || 'Core';
      if (!cats.has(cat)) cats.set(cat, []);
      cats.get(cat)!.push(skill);
    });
    return cats;
  }, [skills]);

  return (
    <div className="py-6 px-4 space-y-6">
      {Array.from(categories.entries()).map(([category, categorySkills]) => (
        <div key={category} className="space-y-3">
          {/* Category header */}
          <div className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-muted-foreground">
            <Zap className="w-4 h-4" />
            <span>{category}</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Skills in category */}
          <div className="space-y-2">
            {categorySkills.map((skill) => {
              const unlocked = isUnlocked(skill, currentProgress);
              const progress = currentProgress[skill.id] ?? 0;
              const completed = progress >= 100;

              return (
                <motion.button
                  key={skill.id}
                  whileHover={unlocked ? { x: 4 } : {}}
                  whileTap={unlocked ? { scale: 0.98 } : {}}
                  onClick={() => {
                    if (unlocked) {
                      feedbackClick();
                      onSkillSelect(skill.id);
                    }
                  }}
                  disabled={!unlocked}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg",
                    "transition-all duration-200 border",
                    "font-mono text-left",
                    unlocked
                      ? completed
                        ? "bg-primary/10 border-primary/30 text-foreground"
                        : "bg-card border-border hover:border-primary/50"
                      : "bg-muted/30 border-muted opacity-50"
                  )}
                >
                  {/* Status indicator */}
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    completed ? "bg-green-500" : unlocked ? "bg-primary animate-pulse" : "bg-muted-foreground"
                  )} />

                  {/* Icon */}
                  <div className={cn(
                    "w-8 h-8 rounded flex items-center justify-center text-lg",
                    unlocked ? "bg-primary/10" : "bg-muted"
                  )}>
                    {unlocked ? skill.icon : <Lock className="w-4 h-4" />}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{skill.name}</div>
                    {skill.prerequisites.length > 0 && (
                      <div className="text-xs text-muted-foreground truncate">
                        Requires: {skill.prerequisites.join(', ')}
                      </div>
                    )}
                  </div>

                  {/* Progress / Status */}
                  <div className="flex items-center gap-2">
                    {completed ? (
                      <span className="text-xs font-mono text-green-500">COMPLETE</span>
                    ) : unlocked ? (
                      <span className="text-xs font-mono text-muted-foreground">{progress}%</span>
                    ) : null}
                    <ChevronRight className={cn(
                      "w-4 h-4",
                      unlocked ? "text-primary" : "text-muted-foreground"
                    )} />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================
// Main SkillTree Component
// ============================================

export function SkillTree({
  ageGroup: propAgeGroup,
  skills,
  onSkillSelect,
  currentProgress,
  className
}: SkillTreeProps) {
  // Use context age group if not provided via props
  const themeContext = useTheme();
  const ageGroup = propAgeGroup ?? themeContext.ageGroup;

  const content = useMemo(() => {
    const props = { skills, onSkillSelect, currentProgress };

    switch (ageGroup) {
      case '3-5':
        return <PathOfLights {...props} />;
      case '5-7':
        return <IslandBridges {...props} />;
      case '8-10':
      case '11-13':
        return <NodeConstellations {...props} />;
      case '14-17':
        return <CyberSkillGraph {...props} />;
      default:
        return <IslandBridges {...props} />;
    }
  }, [ageGroup, skills, onSkillSelect, currentProgress]);

  return (
    <div className={cn("w-full", className)}>
      {content}
    </div>
  );
}

export default SkillTree;
