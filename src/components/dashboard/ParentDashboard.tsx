/**
 * ParentDashboard - Professional Analytics for Parents
 *
 * Features:
 * - Week highlights (sessions, screen time, skills)
 * - Cognitive development progress bars
 * - Thinking patterns checklist
 * - WOW moment video highlight
 * - Conversation starters
 * - Export options
 *
 * Part of Main App Architecture (PART 2)
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Menu, User, Bell, Settings,
  TrendingUp, TrendingDown, Check, AlertTriangle,
  Play, Download, Share2, FileText,
  ChevronRight, Calendar, Brain, Clock, Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface ParentDashboardProps {
  childName: string;
  childAvatar: string;
  onOpenMenu?: () => void;
  onOpenProfile?: () => void;
  onOpenNotifications?: () => void;
  onOpenSettings?: () => void;
}

interface WeekHighlight {
  title: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
}

interface SkillProgress {
  name: string;
  progress: number;
  status: 'excellent' | 'strong' | 'developing' | 'needs-work';
  trend: 'up' | 'down' | 'neutral';
}

interface ThinkingPattern {
  description: string;
  status: 'achieved' | 'emerging' | 'needs-prompting';
  dateAchieved?: string;
}

// Sample data
const WEEK_HIGHLIGHTS: WeekHighlight[] = [
  {
    title: 'Sessions',
    value: 12,
    change: '+3 vs last week',
    trend: 'up',
    icon: <Target className="w-5 h-5" />
  },
  {
    title: 'Screen Time',
    value: '3h 45min',
    change: '15min under goal',
    trend: 'down',
    icon: <Clock className="w-5 h-5" />
  },
  {
    title: 'Skills',
    value: 8,
    change: 'developed',
    trend: 'up',
    icon: <Brain className="w-5 h-5" />
  },
];

const SKILL_PROGRESS: SkillProgress[] = [
  { name: 'Working Memory', progress: 80, status: 'excellent', trend: 'up' },
  { name: 'Planning', progress: 65, status: 'strong', trend: 'up' },
  { name: 'Inhibition', progress: 85, status: 'excellent', trend: 'neutral' },
  { name: 'Flexibility', progress: 45, status: 'developing', trend: 'neutral' },
];

const THINKING_PATTERNS: ThinkingPattern[] = [
  {
    description: 'Checks resources before deciding',
    status: 'achieved',
    dateAchieved: '3 weeks ago'
  },
  {
    description: 'Compares 3+ options systematically',
    status: 'emerging',
    dateAchieved: 'new this week!'
  },
  {
    description: 'Reflects on failures before retrying',
    status: 'needs-prompting'
  },
];

const CONVERSATION_STARTERS = [
  "I noticed you've been planning more carefully. What helps you decide which path to choose?",
  "You found a really clever solution in Santa's game today! How did you think of that approach?",
];

export function ParentDashboard({
  childName,
  childAvatar,
  onOpenMenu,
  onOpenProfile,
  onOpenNotifications,
  onOpenSettings,
}: ParentDashboardProps) {
  const [currentWeek] = useState('Week of Jan 18');

  const getStatusColor = (status: SkillProgress['status']) => {
    switch (status) {
      case 'excellent': return 'text-green-600';
      case 'strong': return 'text-blue-600';
      case 'developing': return 'text-amber-600';
      case 'needs-work': return 'text-red-600';
    }
  };

  const getStatusLabel = (status: SkillProgress['status']) => {
    switch (status) {
      case 'excellent': return 'Excellent';
      case 'strong': return 'Strong growth';
      case 'developing': return 'Developing';
      case 'needs-work': return 'Needs work';
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Top Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onOpenMenu} className="p-2 hover:bg-muted rounded-lg">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-foreground">pequeMente - Parent Dashboard</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onOpenProfile} className="p-2 hover:bg-muted rounded-lg">
            <User className="w-5 h-5" />
          </button>
          <button onClick={onOpenNotifications} className="p-2 hover:bg-muted rounded-lg relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <button onClick={onOpenSettings} className="p-2 hover:bg-muted rounded-lg">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="p-4 max-w-4xl mx-auto space-y-6 pb-20">
        {/* Page Title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-2xl">
              {childAvatar}
            </div>
            <div>
              <h1 className="text-xl font-black text-foreground">
                {childName}'s Learning Journey
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {currentWeek}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Week Highlights */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
            📊 This Week's Highlights
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {WEEK_HIGHLIGHTS.map((item, index) => (
              <Card key={index} className="text-center">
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

        {/* Cognitive Development Progress */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                🎓 Cognitive Development Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">Executive Functions:</h3>
              {SKILL_PROGRESS.map((skill, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{skill.name}</span>
                    <span className={`text-xs ${getStatusColor(skill.status)} flex items-center gap-1`}>
                      {skill.progress}% ({getStatusLabel(skill.status)})
                      {skill.trend === 'up' && <TrendingUp className="w-3 h-3" />}
                      {skill.trend === 'neutral' && '→'}
                    </span>
                  </div>
                  <Progress value={skill.progress} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.section>

        {/* Thinking Patterns */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Thinking Patterns:</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {THINKING_PATTERNS.map((pattern, index) => (
                <div key={index} className="flex items-start gap-3">
                  {pattern.status === 'achieved' && (
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  )}
                  {pattern.status === 'emerging' && (
                    <Check className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  )}
                  {pattern.status === 'needs-prompting' && (
                    <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm text-foreground">{pattern.description}</p>
                    {pattern.dateAchieved && (
                      <p className="text-xs text-muted-foreground">({pattern.dateAchieved})</p>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.section>

        {/* WOW Moment */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10">
              <CardTitle className="text-lg flex items-center gap-2">
                🎬 This Month's WOW Moment
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="aspect-video bg-muted rounded-xl flex items-center justify-center mb-4">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-2">
                    <Play className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">Watch video (1:45)</p>
                </div>
              </div>
              <p className="text-sm text-foreground mb-2">
                "Watch how {childName} discovered the balanced strategy after trying 4 different approaches!"
              </p>
              <p className="text-xs text-muted-foreground">
                <strong>Skill demonstrated:</strong> Systematic hypothesis testing
              </p>
            </CardContent>
          </Card>
        </motion.section>

        {/* Conversation Starters */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                💬 Conversation Starters
                <span className="text-xs font-normal text-muted-foreground">(Research-backed)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {CONVERSATION_STARTERS.map((starter, index) => (
                <div key={index} className="p-3 bg-muted/50 rounded-lg text-sm text-foreground italic">
                  "{starter}"
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.section>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap gap-3"
        >
          <Button variant="outline" className="flex-1 min-w-[140px]">
            <FileText className="w-4 h-4 mr-2" />
            View Full Report
          </Button>
          <Button variant="outline" className="flex-1 min-w-[140px]">
            <Share2 className="w-4 h-4 mr-2" />
            Share with Teacher
          </Button>
          <Button variant="outline" className="flex-1 min-w-[140px]">
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </motion.div>
      </main>
    </div>
  );
}

export default ParentDashboard;
