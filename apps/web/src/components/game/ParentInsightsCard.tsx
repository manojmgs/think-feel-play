/**
 * ParentInsightsCard Component - Phase 4 per MASTER_DESIGN_FRAMEWORK
 *
 * Displays thinking patterns and insights for parents.
 *
 * Framework Quote: "Make Thinking Visible"
 * Framework Quote: "Parents see child's thinking becoming visible, not just scores"
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  ThinkingPatternService,
  PatternDetection,
  ParentInsight,
  TrendDirection
} from '@/services/ThinkingPatternService';
import { Brain, TrendingUp, TrendingDown, Minus, Share2, Lightbulb, Clock, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ParentInsightsCardProps {
  userId: string;
  playerName?: string;
  showFullDashboard?: boolean;
}

// Pattern display info
const PATTERN_INFO: Record<string, { emoji: string; label: string; description: string }> = {
  'rushed-decisions': { emoji: '⚡', label: 'Quick Chooser', description: 'Makes decisions quickly' },
  'careful-planner': { emoji: '🎯', label: 'Careful Planner', description: 'Takes time to think through options' },
  'help-seeker': { emoji: '🤝', label: 'Help Seeker', description: 'Asks for help when needed' },
  'communicator': { emoji: '💬', label: 'Communicator', description: 'Uses communication to solve problems' },
  'reactive': { emoji: '⚡', label: 'Quick Reactor', description: 'Responds quickly to situations' },
  'adaptive': { emoji: '🔄', label: 'Adaptive Thinker', description: 'Changes approach when needed' },
  'persistent': { emoji: '💪', label: 'Persistent', description: 'Keeps trying after setbacks' },
  'reflective': { emoji: '🪞', label: 'Deep Thinker', description: 'Thinks about their choices' },
  'avoidant': { emoji: '🏃', label: 'Careful Avoider', description: 'Avoids difficult situations' },
  'empathetic': { emoji: '❤️', label: 'Empathetic', description: 'Considers others feelings' },
  'logical': { emoji: '🧠', label: 'Logical', description: 'Uses step-by-step reasoning' },
  'creative': { emoji: '🎨', label: 'Creative', description: 'Finds unique solutions' },
};

// Trend indicator component
const TrendIndicator = ({ trend }: { trend: TrendDirection }) => {
  switch (trend) {
    case 'improving':
      return (
        <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
          <TrendingUp className="h-3 w-3" />
          Improving
        </span>
      );
    case 'needs-attention':
      return (
        <span className="flex items-center gap-1 text-amber-600 text-xs font-medium">
          <TrendingDown className="h-3 w-3" />
          Developing
        </span>
      );
    default:
      return (
        <span className="flex items-center gap-1 text-gray-500 text-xs font-medium">
          <Minus className="h-3 w-3" />
          Stable
        </span>
      );
  }
};

const ParentInsightsCard = ({
  userId,
  playerName = 'Your child',
  showFullDashboard = false
}: ParentInsightsCardProps) => {
  const { t } = useLanguage();
  const [summary, setSummary] = useState<ReturnType<typeof ThinkingPatternService.getThinkingSummary> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load thinking summary
    const loadSummary = () => {
      try {
        const data = ThinkingPatternService.getThinkingSummary(userId);
        setSummary(data);
      } catch (e) {
        console.warn('Failed to load thinking summary', e);
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, [userId]);

  if (loading) {
    return (
      <div className="animate-pulse bg-gray-100 rounded-2xl p-6 h-48" />
    );
  }

  if (!summary || summary.topPatterns.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-2xl p-6 border border-sky-100"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-sky-100 rounded-xl">
            <Brain className="h-5 w-5 text-sky-600" />
          </div>
          <h3 className="font-bold text-gray-800">
            {t('parent.insights.title') || 'Thinking Patterns'}
          </h3>
        </div>

        <p className="text-gray-600 text-sm">
          {t('parent.insights.noData') || `Keep playing! We'll discover ${playerName}'s thinking patterns soon.`}
        </p>

        <div className="mt-4 flex items-center gap-2 text-sky-600 text-sm">
          <Lightbulb className="h-4 w-4" />
          <span>{t('parent.insights.tip') || 'Play at least 3 games to see patterns emerge'}</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-500 to-blue-500 p-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Brain className="h-6 w-6" />
            <div>
              <h3 className="font-bold">
                {t('parent.insights.title') || 'Thinking Patterns'}
              </h3>
              <p className="text-sky-100 text-sm">{playerName}</p>
            </div>
          </div>
          <TrendIndicator trend={summary.trend} />
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 divide-x divide-gray-100 border-b border-gray-100">
        <div className="p-4 text-center">
          <div className="flex items-center justify-center gap-1 text-gray-400 text-xs mb-1">
            <Clock className="h-3 w-3" />
            <span>Avg Think Time</span>
          </div>
          <p className="text-xl font-bold text-gray-800">
            {(summary.avgDecisionTime / 1000).toFixed(1)}s
          </p>
        </div>
        <div className="p-4 text-center">
          <div className="flex items-center justify-center gap-1 text-gray-400 text-xs mb-1">
            <Target className="h-3 w-3" />
            <span>Helpful Choices</span>
          </div>
          <p className="text-xl font-bold text-emerald-600">
            {Math.round(summary.helpfulChoiceRate * 100)}%
          </p>
        </div>
        <div className="p-4 text-center">
          <div className="flex items-center justify-center gap-1 text-gray-400 text-xs mb-1">
            <Brain className="h-3 w-3" />
            <span>Reflection</span>
          </div>
          <p className="text-xl font-bold text-blue-600">
            {Math.round(summary.reflectionRate * 100)}%
          </p>
        </div>
      </div>

      {/* Top Patterns */}
      <div className="p-4">
        <h4 className="text-sm font-semibold text-gray-500 mb-3">
          {t('parent.insights.topPatterns') || 'Top Thinking Patterns'}
        </h4>
        <div className="space-y-3">
          {summary.topPatterns.map((pattern, index) => {
            const info = PATTERN_INFO[pattern.pattern] || {
              emoji: '🧠',
              label: pattern.pattern,
              description: ''
            };

            return (
              <motion.div
                key={pattern.pattern}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
              >
                <span className="text-2xl">{info.emoji}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800">{info.label}</span>
                    <TrendIndicator trend={pattern.trend} />
                  </div>
                  <p className="text-xs text-gray-500">{info.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-700">
                    {Math.round(pattern.confidence)}%
                  </div>
                  <div className="text-xs text-gray-400">confidence</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Recent Insights */}
      {summary.recentInsights.length > 0 && (
        <div className="p-4 border-t border-gray-100 bg-gradient-to-r from-amber-50 to-orange-50">
          <h4 className="text-sm font-semibold text-amber-700 mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            {t('parent.insights.recentInsights') || 'Recent Insights'}
          </h4>
          <div className="space-y-2">
            {summary.recentInsights.map((insight) => (
              <div
                key={insight.id}
                className="flex items-start gap-3 p-3 bg-white rounded-xl shadow-sm"
              >
                <span className="text-2xl">{insight.emoji}</span>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{insight.title}</p>
                  <p className="text-sm text-gray-600">{insight.message}</p>
                </div>
                {insight.shareworthy && (
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                    <Share2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="p-4 bg-gray-50 border-t border-gray-100">
        <p className="text-xs text-gray-500 text-center">
          {t('parent.insights.footer') || 'Patterns are based on recent game sessions. Keep playing to see more insights!'}
        </p>
      </div>
    </motion.div>
  );
};

export default ParentInsightsCard;
