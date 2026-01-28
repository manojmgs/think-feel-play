/**
 * Parent Dashboard Widget Components
 *
 * Modular, extensible components for the Parent Dashboard.
 * Each widget is self-contained and can be easily added/removed.
 *
 * Architecture:
 * - Each widget receives standardized props
 * - Widgets are age-band aware
 * - New widgets can be added without modifying the main dashboard
 */

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Brain, Target, Clock,
  Check, AlertTriangle, ChevronRight, Star
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  MAIN_SKILLS,
  EQ_SUB_SKILL_DETAILS,
  LOGIC_SUB_SKILL_DETAILS,
  type EQSubSkillId,
  type LogicSubSkillId,
} from '@/config/skillsConfig';

// ============================================================================
// TYPES
// ============================================================================

export interface ChildData {
  id: string | number;
  name: string;
  avatar: string;
  age: number;
  ageBand: string;
}

export interface SkillProgress {
  skillId: string;
  name: string;
  emoji: string;
  progress: number; // 0-100
  trend: 'up' | 'down' | 'stable';
  sessionsCount: number;
}

export interface WeekHighlight {
  title: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: ReactNode;
}

export interface ThinkingPattern {
  id: string;
  label: string;
  emoji: string;
  description: string;
  status: 'achieved' | 'emerging' | 'needs-prompting';
  confidence: number;
}

export interface RecentSession {
  id: string;
  date: string;
  gameType: string;
  score: number;
  duration: number;
  skillsPracticed: string[];
}

// ============================================================================
// CHILD SELECTOR WIDGET
// ============================================================================

interface ChildSelectorProps {
  children: ChildData[];
  selectedChildId: string | number | null;
  onSelectChild: (childId: string | number) => void;
}

export function ChildSelectorWidget({ children, selectedChildId, onSelectChild }: ChildSelectorProps) {
  if (children.length <= 1) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl p-4 border border-border shadow-sm"
    >
      <p className="text-sm font-medium text-muted-foreground mb-3">👨‍👩‍👧‍👦 Your Children</p>
      <div className="flex flex-wrap gap-2">
        {children.map((child) => (
          <button
            key={String(child.id)}
            onClick={() => onSelectChild(child.id)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
              String(selectedChildId) === String(child.id)
                ? 'border-primary bg-primary/10 shadow-md scale-105'
                : 'border-border hover:border-primary/50 hover:bg-muted'
            }`}
          >
            <span className="text-2xl">{child.avatar}</span>
            <div className="text-left">
              <p className="font-bold text-sm">{child.name}</p>
              <p className="text-xs text-muted-foreground">
                {child.age}y • {child.ageBand}
              </p>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================================
// WEEK HIGHLIGHTS WIDGET
// ============================================================================

interface WeekHighlightsProps {
  highlights: WeekHighlight[];
  animationDelay?: number;
}

export function WeekHighlightsWidget({ highlights, animationDelay = 0.1 }: WeekHighlightsProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
        📊 This Week's Highlights
      </h2>
      <div className="grid grid-cols-3 gap-3">
        {highlights.map((item, index) => (
          <Card key={index} className="text-center hover:shadow-md transition-shadow">
            <CardContent className="pt-4 pb-3">
              <div className="text-primary mb-1">{item.icon}</div>
              <p className="text-2xl font-black text-foreground">{item.value}</p>
              <p className="text-xs text-muted-foreground">{item.title}</p>
              <p className={`text-xs mt-1 flex items-center justify-center gap-1 ${
                item.trend === 'up' ? 'text-green-600' :
                item.trend === 'down' ? 'text-amber-600' : 'text-muted-foreground'
              }`}>
                {item.trend === 'up' && <TrendingUp className="w-3 h-3" />}
                {item.trend === 'down' && <TrendingDown className="w-3 h-3" />}
                {item.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </motion.section>
  );
}

// ============================================================================
// MAIN SKILLS OVERVIEW WIDGET
// ============================================================================

interface MainSkillsOverviewProps {
  eqProgress: number;
  eqTrend: 'up' | 'down' | 'stable';
  logicProgress: number;
  logicTrend: 'up' | 'down' | 'stable';
  animationDelay?: number;
}

export function MainSkillsOverviewWidget({
  eqProgress,
  eqTrend,
  logicProgress,
  logicTrend,
  animationDelay = 0.2,
}: MainSkillsOverviewProps) {
  const getProgressColor = (progress: number) => {
    if (progress >= 70) return 'bg-green-500';
    if (progress >= 40) return 'bg-amber-500';
    return 'bg-red-400';
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            🎯 Main Skills Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* EQ */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">❤️</span>
                <span className="font-bold">Emotional Intelligence</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg">{eqProgress}%</span>
                {eqTrend === 'up' && <TrendingUp className="w-4 h-4 text-green-600" />}
                {eqTrend === 'down' && <TrendingDown className="w-4 h-4 text-red-600" />}
              </div>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full ${getProgressColor(eqProgress)} transition-all duration-500`}
                style={{ width: `${eqProgress}%` }}
              />
            </div>
          </div>

          {/* Logic */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🧩</span>
                <span className="font-bold">Logical Reasoning</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg">{logicProgress}%</span>
                {logicTrend === 'up' && <TrendingUp className="w-4 h-4 text-green-600" />}
                {logicTrend === 'down' && <TrendingDown className="w-4 h-4 text-red-600" />}
              </div>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full ${getProgressColor(logicProgress)} transition-all duration-500`}
                style={{ width: `${logicProgress}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
}

// ============================================================================
// SUB-SKILLS BREAKDOWN WIDGET (Age-Aware)
// ============================================================================

interface SubSkillsBreakdownProps {
  childAge: number;
  skills: SkillProgress[];
  mainSkillType: 'eq' | 'logic';
  animationDelay?: number;
}

export function SubSkillsBreakdownWidget({
  childAge,
  skills,
  mainSkillType,
  animationDelay = 0.3,
}: SubSkillsBreakdownProps) {
  // Filter skills appropriate for child's age
  const skillDetails = mainSkillType === 'eq' ? EQ_SUB_SKILL_DETAILS : LOGIC_SUB_SKILL_DETAILS;

  const ageAppropriateSkills = skills.filter(skill => {
    const detail = Object.values(skillDetails).find(d => d.name === skill.name);
    if (!detail) return true;
    return childAge >= detail.minAge && childAge <= detail.maxAge;
  });

  const getStatusBadge = (progress: number) => {
    if (progress >= 80) return { label: 'Mastered', variant: 'default' as const, color: 'bg-green-100 text-green-700' };
    if (progress >= 60) return { label: 'Strong', variant: 'secondary' as const, color: 'bg-blue-100 text-blue-700' };
    if (progress >= 30) return { label: 'Developing', variant: 'outline' as const, color: 'bg-amber-100 text-amber-700' };
    return { label: 'Building', variant: 'outline' as const, color: 'bg-gray-100 text-gray-600' };
  };

  const title = mainSkillType === 'eq' ? '❤️ Emotional Skills' : '🧩 Reasoning Skills';

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            {title}
            <Badge variant="secondary" className="text-xs">
              {ageAppropriateSkills.length} skills for age {childAge}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {ageAppropriateSkills.length > 0 ? (
            <div className="space-y-4">
              {ageAppropriateSkills.map((skill, index) => {
                const status = getStatusBadge(skill.progress);
                return (
                  <div key={skill.skillId || index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{skill.emoji}</span>
                        <span className="font-medium text-sm">{skill.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${status.color}`}>
                          {status.label}
                        </Badge>
                        <span className="text-sm font-bold">{skill.progress}%</span>
                        {skill.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-600" />}
                        {skill.trend === 'down' && <TrendingDown className="w-3 h-3 text-red-600" />}
                      </div>
                    </div>
                    <Progress value={skill.progress} className="h-2" />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Brain className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Start playing to track skill development!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.section>
  );
}

// ============================================================================
// THINKING PATTERNS WIDGET
// ============================================================================

interface ThinkingPatternsProps {
  patterns: ThinkingPattern[];
  animationDelay?: number;
}

export function ThinkingPatternsWidget({ patterns, animationDelay = 0.4 }: ThinkingPatternsProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            🧠 Thinking Patterns
            <Badge variant="secondary" className="text-xs">AI Detected</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {patterns.length > 0 ? (
            <div className="space-y-3">
              {patterns.map((pattern, index) => (
                <div
                  key={pattern.id || index}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <span className="text-2xl">{pattern.emoji}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{pattern.label}</p>
                    <p className="text-xs text-muted-foreground">{pattern.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {pattern.status === 'achieved' && (
                      <Badge className="bg-green-100 text-green-700">
                        <Check className="w-3 h-3 mr-1" /> Strong
                      </Badge>
                    )}
                    {pattern.status === 'emerging' && (
                      <Badge className="bg-blue-100 text-blue-700">
                        <Star className="w-3 h-3 mr-1" /> Emerging
                      </Badge>
                    )}
                    {pattern.status === 'needs-prompting' && (
                      <Badge className="bg-amber-100 text-amber-700">
                        <AlertTriangle className="w-3 h-3 mr-1" /> Building
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Brain className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Play more games to discover thinking patterns!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.section>
  );
}

// ============================================================================
// RECENT ACTIVITY WIDGET
// ============================================================================

interface RecentActivityProps {
  sessions: RecentSession[];
  animationDelay?: number;
}

export function RecentActivityWidget({ sessions, animationDelay = 0.5 }: RecentActivityProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const gameTypeEmoji: Record<string, string> = {
    'think-feel': '❤️',
    'logic-detectives': '🧩',
    'language-games': '🌍',
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            📅 Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length > 0 ? (
            <div className="space-y-3">
              {sessions.slice(0, 5).map((session, index) => (
                <div
                  key={session.id || index}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <span className="text-2xl">
                    {gameTypeEmoji[session.gameType] || '🎮'}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-sm capitalize">
                      {session.gameType.replace('-', ' ')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(session.date)} • {Math.round(session.duration / 60)}min
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{session.score}</p>
                    <p className="text-xs text-muted-foreground">points</p>
                  </div>
                </div>
              ))}
              <Button variant="ghost" className="w-full text-muted-foreground">
                View all sessions <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">No recent sessions yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.section>
  );
}

// ============================================================================
// CONVERSATION STARTERS WIDGET
// ============================================================================

interface ConversationStartersProps {
  childName: string;
  starters: string[];
  animationDelay?: number;
}

export function ConversationStartersWidget({
  childName,
  starters,
  animationDelay = 0.6,
}: ConversationStartersProps) {
  const defaultStarters = [
    `What was ${childName}'s favorite game today? Ask about a tricky decision they made.`,
    `Did ${childName} learn any new tricks or strategies? Ask them to teach you!`,
    `How did ${childName} feel when they solved a hard problem? Celebrate the effort!`,
  ];

  const displayStarters = starters.length > 0 ? starters : defaultStarters;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            💬 Conversation Starters
            <Badge variant="secondary" className="text-xs">Research-backed</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {displayStarters.map((starter, index) => (
            <div
              key={index}
              className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl text-sm text-slate-700 italic hover:from-amber-100 hover:to-orange-100 transition-colors cursor-pointer shadow-sm"
            >
              "{starter}"
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.section>
  );
}

// ============================================================================
// RECOMMENDATIONS WIDGET
// ============================================================================

interface Recommendation {
  emoji: string;
  title: string;
  description: string;
  action?: string;
}

interface RecommendationsProps {
  recommendations: Recommendation[];
  animationDelay?: number;
}

export function RecommendationsWidget({ recommendations, animationDelay = 0.7 }: RecommendationsProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-slate-800">
            ✨ Recommended Next Steps
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recommendations.length > 0 ? (
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-sm"
                >
                  <span className="text-2xl">{rec.emoji}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-slate-800">{rec.title}</p>
                    <p className="text-xs text-slate-600">{rec.description}</p>
                  </div>
                  {rec.action && (
                    <Button variant="default" size="sm" className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white">
                      {rec.action}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600 text-center py-4">
              Keep playing to get personalized recommendations!
            </p>
          )}
        </CardContent>
      </Card>
    </motion.section>
  );
}

// ============================================================================
// GAME PROGRESS WIDGET (Shows progress per game type)
// ============================================================================

export interface GameProgress {
  gameId: string;
  name: string;
  emoji: string;
  sessionsPlayed: number;
  avgScore: number;
  bestScore: number;
  skillsTargeted: string[];
  trend: 'up' | 'down' | 'stable';
  lastPlayedAt?: string;
}

interface GameProgressWidgetProps {
  games: GameProgress[];
  animationDelay?: number;
}

export function GameProgressWidget({ games, animationDelay = 0.45 }: GameProgressWidgetProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-amber-600 bg-amber-100';
    return 'text-gray-600 bg-gray-100';
  };

  const formatLastPlayed = (dateStr?: string) => {
    if (!dateStr) return 'Never played';
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  // Define all games with their metadata for display
  const allGamesInfo: Record<string, { name: string; emoji: string; skills: string[] }> = {
    'think-feel': { name: 'Think & Feel', emoji: '❤️', skills: ['Emotion Awareness', 'Empathy'] },
    'logic-detectives': { name: 'Logic Detectives', emoji: '🔍', skills: ['Deductive', 'Problem Solving'] },
    'tower-of-hanoi': { name: 'Tower of Hanoi', emoji: '🗼', skills: ['Strategic', 'Problem Solving'] },
    'spanish-sudoku': { name: 'Language Sudoku', emoji: '🌍', skills: ['Patterns', 'Classification'] },
    'santa-delivery': { name: "Santa's Delivery", emoji: '🎅', skills: ['Strategic', 'Planning'] },
    'pattern-recognition': { name: 'Pattern Master', emoji: '🔢', skills: ['Patterns', 'Classification'] },
    'logic-puzzle': { name: 'Logic Puzzles', emoji: '🧩', skills: ['Problem Solving', 'Deductive'] },
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            🎮 Game Progress
            <Badge variant="secondary" className="text-xs">
              {games.length} games played
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {games.length > 0 ? (
            <div className="space-y-4">
              {games.map((game, index) => {
                const gameInfo = allGamesInfo[game.gameId] || {
                  name: game.name,
                  emoji: game.emoji,
                  skills: game.skillsTargeted,
                };
                return (
                  <div
                    key={game.gameId || index}
                    className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-3xl">{gameInfo.emoji}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold">{gameInfo.name}</h4>
                          <div className="flex items-center gap-1">
                            <Badge className={`text-xs ${getScoreColor(game.avgScore)}`}>
                              Avg: {game.avgScore}%
                            </Badge>
                            {game.trend === 'up' && <TrendingUp className="w-4 h-4 text-green-600" />}
                            {game.trend === 'down' && <TrendingDown className="w-4 h-4 text-red-600" />}
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {gameInfo.skills.map((skill, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                          <span>{game.sessionsPlayed} sessions</span>
                          <span>Best: {game.bestScore}%</span>
                          <span>{formatLastPlayed(game.lastPlayedAt)}</span>
                        </div>
                        <Progress value={game.avgScore} className="h-2 mt-2" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium mb-2">No games played yet</p>
              <p className="text-xs">
                Try these games to develop skills:
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {Object.entries(allGamesInfo).slice(0, 4).map(([id, info]) => (
                  <Badge key={id} variant="outline" className="text-sm">
                    {info.emoji} {info.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.section>
  );
}

// ============================================================================
// SKILLS BY GAME WIDGET (Shows which skills each game develops)
// ============================================================================

interface SkillsByGameWidgetProps {
  childAge: number;
  animationDelay?: number;
}

export function SkillsByGameWidget({ childAge, animationDelay = 0.55 }: SkillsByGameWidgetProps) {
  // Games appropriate for child's age with skill mappings
  const gamesWithSkills = [
    {
      id: 'think-feel',
      name: 'Think & Feel',
      emoji: '❤️',
      category: 'EQ',
      minAge: 3,
      maxAge: 17,
      skills: ['Emotion Awareness', 'Empathy', 'Self-Regulation'],
    },
    {
      id: 'tower-of-hanoi',
      name: 'Tower of Hanoi',
      emoji: '🗼',
      category: 'Logic',
      minAge: 5,
      maxAge: 17,
      skills: ['Strategic Planning', 'Problem Solving', 'Pattern Recognition'],
    },
    {
      id: 'spanish-sudoku',
      name: 'Language Sudoku',
      emoji: '🌍',
      category: 'Language',
      minAge: 5,
      maxAge: 17,
      skills: ['Patterns', 'Classification', 'Vocabulary'],
    },
    {
      id: 'santa-delivery',
      name: "Santa's Delivery",
      emoji: '🎅',
      category: 'Strategy',
      minAge: 5,
      maxAge: 17,
      skills: ['Route Planning', 'Systems Thinking', 'Problem Solving'],
    },
    {
      id: 'logic-detectives',
      name: 'Logic Detectives',
      emoji: '🔍',
      category: 'Logic',
      minAge: 5,
      maxAge: 17,
      skills: ['Deductive Reasoning', 'Cause & Effect', 'Critical Thinking'],
    },
    {
      id: 'pattern-recognition',
      name: 'Pattern Master',
      emoji: '🔢',
      category: 'Logic',
      minAge: 3,
      maxAge: 13,
      skills: ['Pattern Recognition', 'Sequences', 'Classification'],
    },
  ];

  const ageAppropriateGames = gamesWithSkills.filter(
    g => childAge >= g.minAge && childAge <= g.maxAge
  );

  const categoryColors: Record<string, string> = {
    'EQ': 'bg-rose-100 text-rose-700',
    'Logic': 'bg-blue-100 text-blue-700',
    'Language': 'bg-purple-100 text-purple-700',
    'Strategy': 'bg-amber-100 text-amber-700',
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            📚 Games & Skills Guide
            <Badge variant="secondary" className="text-xs">
              {ageAppropriateGames.length} games for age {childAge}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {ageAppropriateGames.map((game) => (
              <div
                key={game.id}
                className="p-3 rounded-lg border border-border hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{game.emoji}</span>
                  <div>
                    <p className="font-bold text-sm">{game.name}</p>
                    <Badge className={`text-xs ${categoryColors[game.category] || 'bg-gray-100'}`}>
                      {game.category}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {game.skills.map((skill, i) => (
                    <span
                      key={i}
                      className="text-xs bg-muted px-2 py-0.5 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
}

