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
  Check, AlertTriangle, ChevronRight, Star, Trash2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  EQ_SUB_SKILL_DETAILS,
  LOGIC_SUB_SKILL_DETAILS,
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
  /** Canonical date of birth (`YYYY-MM-01`); age + band derive from it. */
  dob?: string;
  synced?: boolean;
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
  /** Full unified session for rich EQ parent report. Optional — only present for unified sessions. */
  rawSession?: import('@/services/game/UnifiedSessionService').UnifiedGameSession;
  /** Child display name for personalised report copy. */
  childName?: string;
}

// ============================================================================
// CHILD SELECTOR WIDGET
// ============================================================================

interface ChildSelectorProps {
  children: ChildData[];
  selectedChildId: string | number | null;
  onSelectChild: (childId: string | number) => void;
  onDeleteChild?: (childId: string | number) => void;
}

export function ChildSelectorWidget({ children, selectedChildId, onSelectChild, onDeleteChild }: ChildSelectorProps) {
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
          <div key={String(child.id)} className="relative">
            <button
              onClick={() => onSelectChild(child.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
                String(selectedChildId) === String(child.id)
                  ? 'border-primary bg-primary/10 shadow-md scale-105'
                  : 'border-border hover:border-primary/50 hover:bg-muted'
              }`}
            >
              <div className="relative">
                <span className="text-2xl">{child.avatar}</span>
                {child.synced === true && (
                  <span className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs">✓</span>
                )}
                {child.synced === false && (
                  <span className="absolute -bottom-1 -right-1 bg-amber-400 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs">!</span>
                )}
              </div>
              <div className="text-left">
                <p className="font-bold text-sm">{child.name}</p>
                <p className="text-xs text-muted-foreground">
                  {child.age}y • {child.ageBand}
                </p>
              </div>
            </button>
            {onDeleteChild && (
              <button
                onClick={(e) => { e.stopPropagation(); onDeleteChild(child.id); }}
                title={`Delete ${child.name}`}
                className="absolute -top-2 -right-2 bg-white p-1 rounded-full shadow-sm hover:bg-rose-50"
              >
                <Trash2 className="w-4 h-4 text-rose-600" />
              </button>
            )}
          </div>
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
  rangeLabel?: string;
  range?: 'week' | 'month' | 'year';
  onRangeChange?: (r: 'week' | 'month' | 'year') => void;
}

export function WeekHighlightsWidget({
  highlights,
  animationDelay = 0.1,
  rangeLabel = "This Week",
  range = 'week',
  onRangeChange,
}: WeekHighlightsProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          📊 {rangeLabel}'s Highlights
        </h2>
        {onRangeChange && (
          <div className="flex items-center gap-1 bg-white rounded-xl border border-slate-200 p-1">
            {(
              [
                { id: 'week', label: 'Week' },
                { id: 'month', label: 'Month' },
                { id: 'year', label: 'Year' },
              ] as const
            ).map(opt => (
              <button
                key={opt.id}
                onClick={() => onRangeChange(opt.id)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                  range === opt.id ? 'bg-primary text-primary-foreground shadow-sm' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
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
    'tower-hanoi': '🗼',
    'sudoku': '🔢',
    'santa-delivery': '🎅',
    'clock-quest': '🕐',
    'yoga-kids': '🧘',
    'consequences': '🔮',
    'languagebee-flashcard': '🎴',
    'languagebee-meaning-to-word': '🧠',
    'languagebee-sentence-to-word': '📝',
    'languagebee-pronunciation': '🎤',
    'languagebee-emotion-matching': '😊',
    'languagebee-mixed-practice': '⚡',
  };

  const gameTypeNames: Record<string, string> = {
    'think-feel': 'Think & Feel',
    'logic-detectives': 'Logic Detectives',
    'language-games': 'Language Games',
    'tower-hanoi': 'Tower of Hanoi',
    'sudoku': 'Sudoku',
    'santa-delivery': 'Santa Delivery',
    'clock-quest': 'Clock Quest',
    'yoga-kids': 'Yoga Kids',
    'consequences': 'Consequences',
    'languagebee-flashcard': 'Word Match',
    'languagebee-meaning-to-word': 'Word Recall',
    'languagebee-sentence-to-word': 'Fill the Blank',
    'languagebee-pronunciation': 'Speak & Learn',
    'languagebee-emotion-matching': 'Feeling Words',
    'languagebee-mixed-practice': 'Word Challenge',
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
                    <p className="font-medium text-sm">
                      {gameTypeNames[session.gameType] || session.gameType.replace(/-/g, ' ')}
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
  // Research-backed conversation starters based on:
  // - Carol Dweck's Growth Mindset research (praising effort over ability)
  // - Metacognition studies (helping children reflect on their thinking)
  // - Emotional Intelligence development (connecting feelings to experiences)
  const defaultStarters = [
    `"What was the hardest part of the game today? I'd love to hear how you figured it out!" (Growth Mindset - Dweck)`,
    `"Can you teach me one strategy you used? I want to learn from you!" (Metacognition - helps ${childName} reflect)`,
    `"How did you feel when you got stuck? What helped you keep trying?" (Emotional Regulation - Gottman)`,
  ];

  const displayStarters = starters.length > 0 ? starters : defaultStarters;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-slate-800">
            💬 Conversation Starters for {childName}
            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">Based on Child Development Research</Badge>
          </CardTitle>
          <p className="text-xs text-slate-500 mt-1">
            Questions designed to build growth mindset and emotional intelligence
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {displayStarters.map((starter, index) => (
            <div
              key={index}
              className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl text-sm text-slate-700 hover:from-amber-100 hover:to-orange-100 transition-colors cursor-pointer shadow-sm"
            >
              {starter}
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

// ============================================================================
// SKILL DEVELOPMENT JOURNEY WIDGET - WOW FACTOR FOR PARENTS
// ============================================================================

interface SubSkillData {
  id: string;
  name: string;
  icon: string;
  score: number; // 0-100
  mastery: 'not-started' | 'developing' | 'proficient' | 'mastered';
  trend: 'up' | 'down' | 'stable';
  sessionsCount: number;
  lastPracticed?: string;
}

interface SkillDevelopmentJourneyProps {
  childName: string;
  childAge: number;
  eqSubSkills: SubSkillData[];
  logicSubSkills: SubSkillData[];
  animationDelay?: number;
}

// Research-backed insights for each sub-skill
const SKILL_RESEARCH_INSIGHTS: Record<string, {
  futureImpact: string;
  researchSource: string;
  parentTip: string;
}> = {
  'EQ_EMOTION_AWARENESS': {
    futureImpact: 'Children who can identify emotions are 40% more likely to have successful relationships as adults.',
    researchSource: 'Yale Center for Emotional Intelligence',
    parentTip: 'At dinner, ask "What emotion did you feel today?" to build vocabulary.',
  },
  'EQ_SELF_AWARENESS': {
    futureImpact: 'Self-aware children show 25% better academic performance and leadership skills.',
    researchSource: 'Harvard Graduate School of Education',
    parentTip: 'Help them notice body signals: "Where do you feel happy in your body?"',
  },
  'EQ_SELF_REGULATION': {
    futureImpact: 'Self-regulation at age 5 predicts financial stability, health, and success at age 30.',
    researchSource: 'Dunedin Longitudinal Study (Moffitt et al.)',
    parentTip: 'Practice "Stop, Think, Choose" together when frustrated.',
  },
  'EQ_EMPATHY': {
    futureImpact: 'Empathetic children are 3x more likely to be chosen as leaders by peers.',
    researchSource: 'Center for Creative Leadership',
    parentTip: 'Ask "How do you think [character/friend] felt?" while reading or watching.',
  },
  'EQ_SOCIAL_SKILLS': {
    futureImpact: 'Strong social skills in childhood predict higher earnings and job satisfaction in adulthood.',
    researchSource: 'American Journal of Public Health',
    parentTip: 'Role-play social situations: "What could you say if...?"',
  },
  'EQ_CONFLICT_RESOLUTION': {
    futureImpact: 'Children who learn conflict resolution have 50% fewer behavioral issues in adolescence.',
    researchSource: 'Collaborative for Academic, Social, and Emotional Learning (CASEL)',
    parentTip: 'When siblings fight, guide them: "What do you both need?"',
  },
  'LOGIC_PATTERNS': {
    futureImpact: 'Pattern recognition is the #1 predictor of mathematical ability and coding aptitude.',
    researchSource: 'Stanford Mathematics Education Research',
    parentTip: 'Point out patterns everywhere: tiles, music beats, nature.',
  },
  'LOGIC_PROBLEM_SOLVING': {
    futureImpact: 'Problem-solving skills are the most sought-after trait by employers globally.',
    researchSource: 'World Economic Forum Future of Jobs Report',
    parentTip: 'Let them struggle a bit before helping - "What have you tried?"',
  },
  'LOGIC_CAUSE_EFFECT': {
    futureImpact: 'Understanding cause-effect is foundational for scientific thinking and decision-making.',
    researchSource: 'National Science Foundation',
    parentTip: 'Ask "What do you think will happen if...?" before experiments.',
  },
  'LOGIC_CRITICAL': {
    futureImpact: 'Critical thinkers are 4x better at detecting misinformation and making informed decisions.',
    researchSource: 'Stanford History Education Group',
    parentTip: 'Discuss ads and news: "Why do you think they said that?"',
  },
  'LOGIC_STRATEGIC': {
    futureImpact: 'Strategic planning ability correlates with entrepreneurship and career advancement.',
    researchSource: 'MIT Sloan Management Review',
    parentTip: 'Play board games and ask "What\'s your plan? Why?"',
  },
};

// Milestone definitions based on mastery levels
const MILESTONES = [
  { threshold: 1, emoji: '🌱', title: 'Skill Seed Planted', description: 'Started the learning journey!' },
  { threshold: 3, emoji: '🌿', title: 'Growing Strong', description: 'Showing consistent progress' },
  { threshold: 5, emoji: '🌳', title: 'Skill Tree Growing', description: 'Multiple skills developing well' },
  { threshold: 7, emoji: '⭐', title: 'Rising Star', description: 'Excellent skill development' },
  { threshold: 10, emoji: '🏆', title: 'Skill Champion', description: 'Mastering multiple areas!' },
];

export function SkillDevelopmentJourneyWidget({
  childName,
  childAge: _childAge,
  eqSubSkills,
  logicSubSkills,
  animationDelay = 0.7,
}: SkillDevelopmentJourneyProps) {
  const allSkills = [...eqSubSkills, ...logicSubSkills];
  const masteredCount = allSkills.filter(s => s.mastery === 'mastered').length;
  const proficientCount = allSkills.filter(s => s.mastery === 'proficient').length;
  const _developingCount = allSkills.filter(s => s.mastery === 'developing').length;

  // Find current milestone
  const achievedMilestones = MILESTONES.filter(m => masteredCount + proficientCount >= m.threshold);
  const currentMilestone = achievedMilestones[achievedMilestones.length - 1];
  const nextMilestone = MILESTONES.find(m => masteredCount + proficientCount < m.threshold);

  // Find strongest and growing skills
  const sortedByScore = [...allSkills].sort((a, b) => b.score - a.score);
  const strongestSkills = sortedByScore.slice(0, 3).filter(s => s.score > 0);
  const growingSkills = allSkills.filter(s => s.trend === 'up').slice(0, 3);
  const needsAttentionSkills = allSkills.filter(s => s.score > 0 && s.score < 50).slice(0, 2);

  const getMasteryColor = (mastery: string) => {
    switch (mastery) {
      case 'mastered': return 'bg-green-500';
      case 'proficient': return 'bg-blue-500';
      case 'developing': return 'bg-amber-500';
      default: return 'bg-gray-300';
    }
  };

  const getMasteryLabel = (mastery: string) => {
    switch (mastery) {
      case 'mastered': return '🌟 Mastered';
      case 'proficient': return '✓ Proficient';
      case 'developing': return '📈 Developing';
      default: return '○ Not Started';
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
      className="space-y-4"
    >
      {/* Milestone Banner */}
      {currentMilestone && (
        <Card className="bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-amber-200 shadow-lg">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="text-5xl animate-bounce">{currentMilestone.emoji}</div>
              <div className="flex-1">
                <h3 className="text-xl font-black text-amber-800">
                  {currentMilestone.title}
                </h3>
                <p className="text-sm text-amber-600">{currentMilestone.description}</p>
                {nextMilestone && (
                  <div className="mt-2 flex items-center gap-2">
                    <Progress
                      value={((masteredCount + proficientCount) / nextMilestone.threshold) * 100}
                      className="h-2 flex-1"
                    />
                    <span className="text-xs text-amber-700">
                      {nextMilestone.threshold - (masteredCount + proficientCount)} more to {nextMilestone.emoji}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skill Overview Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* EQ Skills Card */}
        <Card className="bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-rose-800">
              ❤️ Emotional Intelligence
              <Badge className="bg-rose-100 text-rose-700 text-xs">
                {eqSubSkills.filter(s => s.score > 0).length} active
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {eqSubSkills.slice(0, 5).map((skill) => (
              <div key={skill.id} className="flex items-center gap-2">
                <span className="text-lg">{skill.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-rose-800 truncate">{skill.name}</p>
                  <div className="h-1.5 bg-rose-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getMasteryColor(skill.mastery)} transition-all duration-500`}
                      style={{ width: `${skill.score}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs text-rose-600">{skill.score}%</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Logic Skills Card */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-blue-800">
              🧠 Logical Reasoning
              <Badge className="bg-blue-100 text-blue-700 text-xs">
                {logicSubSkills.filter(s => s.score > 0).length} active
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {logicSubSkills.slice(0, 5).map((skill) => (
              <div key={skill.id} className="flex items-center gap-2">
                <span className="text-lg">{skill.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-blue-800 truncate">{skill.name}</p>
                  <div className="h-1.5 bg-blue-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getMasteryColor(skill.mastery)} transition-all duration-500`}
                      style={{ width: `${skill.score}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs text-blue-600">{skill.score}%</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Research-Backed Insights */}
      {strongestSkills.length > 0 && (
        <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-emerald-800">
              🔬 Research-Backed Insights for {childName}
              <Badge className="bg-emerald-100 text-emerald-700 text-xs">Science-Based</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {strongestSkills.slice(0, 2).map((skill) => {
              const insight = SKILL_RESEARCH_INSIGHTS[skill.id];
              if (!insight) return null;

              return (
                <div key={skill.id} className="p-4 bg-white/60 rounded-xl border border-emerald-100">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">{skill.icon}</span>
                    <h4 className="font-bold text-emerald-800">{skill.name}</h4>
                    <Badge className={`text-xs ${getMasteryColor(skill.mastery)} text-white`}>
                      {getMasteryLabel(skill.mastery)}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="text-sm">📊</span>
                      <p className="text-sm text-emerald-700">
                        <strong>Future Impact:</strong> {insight.futureImpact}
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-sm">📚</span>
                      <p className="text-xs text-emerald-600 italic">
                        Source: {insight.researchSource}
                      </p>
                    </div>
                    <div className="flex items-start gap-2 bg-emerald-100/50 p-2 rounded-lg">
                      <span className="text-sm">💡</span>
                      <p className="text-sm text-emerald-800">
                        <strong>Try at home:</strong> {insight.parentTip}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Growing Skills - Celebrate Progress */}
      {growingSkills.length > 0 && (
        <Card className="bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-violet-800">
              📈 Skills on the Rise
              <Badge className="bg-violet-100 text-violet-700 text-xs">Celebrate!</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {growingSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="flex items-center gap-2 px-3 py-2 bg-white/60 rounded-full border border-violet-200"
                >
                  <span>{skill.icon}</span>
                  <span className="text-sm font-medium text-violet-800">{skill.name}</span>
                  <TrendingUp className="w-4 h-4 text-green-500" />
                </div>
              ))}
            </div>
            <p className="text-sm text-violet-600 mt-3">
              🎉 {childName} is showing improvement in {growingSkills.length} skill{growingSkills.length > 1 ? 's' : ''}!
              Keep up the great work!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Gentle Focus Areas - Not Alarming */}
      {needsAttentionSkills.length > 0 && (
        <Card className="bg-gradient-to-r from-sky-50 to-cyan-50 border-sky-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-sky-800">
              🌱 Opportunities to Grow
              <Badge className="bg-sky-100 text-sky-700 text-xs">Focus Areas</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-sky-600 mb-3">
              These skills are developing - more practice will help {childName} flourish!
            </p>
            <div className="space-y-2">
              {needsAttentionSkills.map((skill) => {
                const insight = SKILL_RESEARCH_INSIGHTS[skill.id];
                return (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between p-3 bg-white/60 rounded-lg border border-sky-100"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{skill.icon}</span>
                      <span className="text-sm font-medium text-sky-800">{skill.name}</span>
                    </div>
                    {insight && (
                      <p className="text-xs text-sky-600 max-w-[200px] text-right">
                        💡 {insight.parentTip}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skill Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 bg-slate-50 rounded-lg p-3">
        <span className="font-medium">Mastery Levels:</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span>Mastered (80%+)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span>Proficient (60-79%)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <span>Developing (40-59%)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-gray-300"></div>
          <span>Not Started</span>
        </div>
      </div>
    </motion.section>
  );
}

// ============================================================================
// FOCUS MODE CAROUSEL WIDGET (New V3.0)
// ============================================================================

interface FocusModeCardProps {
  type: 'resume' | 'win' | 'talk';
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  color?: string;
  icon?: string;
}

export function FocusModeCarouselWidget({
  cards,
  animationDelay = 0.1
}: {
  cards: FocusModeCardProps[];
  animationDelay?: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: animationDelay }}
      className="mb-8"
    >
      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1 flex items-center gap-2">
        <Target className="w-4 h-4" /> Focus Mode
      </h3>

      <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 snap-x scrollbar-hide">
        {cards.map((card, idx) => (
          <div
            key={idx}
            className={`
              snap-center flex-shrink-0 w-[85%] sm:w-[320px] rounded-2xl p-5 shadow-sm border border-white/20 relative overflow-hidden text-white
              ${card.type === 'resume' ? 'bg-gradient-to-br from-indigo-500 to-purple-600' : ''}
              ${card.type === 'win' ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : ''}
              ${card.type === 'talk' ? 'bg-gradient-to-br from-amber-500 to-orange-600' : ''}
            `}
          >
            {/* Background Texture */}
            <div className="absolute top-0 right-0 p-4 opacity-10 text-9xl leading-none select-none pointer-events-none">
              {card.icon || (card.type === 'resume' ? '🎮' : card.type === 'win' ? '🏆' : '💬')}
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between min-h-[140px]">
              <div>
                <div className="flex items-center gap-2 mb-2 opacity-90 text-sm font-bold uppercase tracking-wide">
                  {card.type === 'resume' && <><Clock className="w-4 h-4"/> Resume Journey</>}
                  {card.type === 'win' && <><Check className="w-4 h-4"/> Daily Highlight</>}
                  {card.type === 'talk' && <><Brain className="w-4 h-4"/> Conversation</>}
                </div>
                <h4 className="text-xl font-black leading-tight mb-2">{card.title}</h4>
                <p className="opacity-90 text-sm leading-relaxed">{card.subtitle}</p>
              </div>

              {card.actionLabel && (
                <button
                  onClick={card.onAction}
                  className="mt-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-lg text-sm font-bold w-full transition-all flex items-center justify-center gap-2"
                >
                  {card.actionLabel} <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

// ============================================================================
// 6 PILLARS GRID WIDGET (New V3.0)
// ============================================================================

interface PillarCardProps {
  id: string;
  title: string;
  icon: string;
  progress?: number;
  status: 'locked' | 'unlocked' | 'mastered';
  color: string;
  onExplore?: () => void;
}

export function PillarsGridWidget({
  pillars,
  animationDelay = 0.2
}: {
  pillars: PillarCardProps[];
  animationDelay?: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
      className="mb-8"
    >
      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1 flex items-center gap-2">
        <Brain className="w-4 h-4" /> The 6 Pillars of Thinking
      </h3>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {pillars.map((pillar) => (
          <button
            key={pillar.id}
            onClick={pillar.onExplore}
            className={`
              relative p-4 rounded-2xl border-2 text-left transition-all group overflow-hidden h-32 md:h-40 flex flex-col justify-between
              ${pillar.status === 'locked' 
                ? 'bg-slate-50 border-slate-200 opacity-80 hover:opacity-100' 
                : 'bg-white border-transparent shadow-sm hover:shadow-md hover:scale-[1.02]'}
            `}
            style={{
              borderColor: pillar.status !== 'locked' ? pillar.color : undefined
            }}
          >
            {/* Background Glow */}
            {pillar.status !== 'locked' && (
              <div
                className="absolute right-0 top-0 w-20 h-20 rounded-full blur-3xl opacity-20 -mr-6 -mt-6 pointer-events-none"
                style={{ backgroundColor: pillar.color }}
              />
            )}

            <div className="relative z-10 w-full">
              <div className="flex justify-between items-start mb-2">
                <span className="text-3xl filter drop-shadow-sm">{pillar.icon}</span>
                {pillar.status === 'locked' ? (
                  <div className="bg-slate-200 p-1.5 rounded-full">
                    <AlertTriangle className="w-3 h-3 text-slate-500" />
                  </div>
                ) : (
                  <div className="text-sm font-bold" style={{ color: pillar.color }}>
                    {pillar.progress}%
                  </div>
                )}
              </div>

              <h4 className="font-bold text-slate-800 leading-tight group-hover:text-black transition-colors">
                {pillar.title}
              </h4>

              {pillar.status === 'locked' && (
                 <span className="text-[10px] font-bold text-slate-400 mt-1 block uppercase tracking-wide">Premium</span>
              )}
            </div>

            {/* Circular Progress Ring for unlocked pillars */}
            {pillar.status !== 'locked' && pillar.progress !== undefined && (
              <div className="mt-auto pt-2 w-full">
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                   <div
                     className="h-full rounded-full transition-all duration-1000"
                     style={{ width: `${pillar.progress}%`, backgroundColor: pillar.color }}
                   />
                </div>
              </div>
            )}
          </button>
        ))}
      </div>
    </motion.section>
  );
}

