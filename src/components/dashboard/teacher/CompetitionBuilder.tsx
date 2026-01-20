/**
 * Competition Builder
 *
 * Allows teachers to create and manage competitions.
 * Features:
 * - Create new competitions with age-safe rules
 * - View active and completed competitions
 * - Competition analytics
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, Plus, Calendar, Users, Target, Play,
  CheckCircle, Clock, Trash2, Eye, BarChart3,
  Award, Zap, Heart, Brain, ChevronRight, X,
  AlertCircle, Settings, Users2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Competition,
  CompetitionType,
  CompetitionFormat,
  CompetitionStatus,
  getCompetitionEngine,
  getVisibilityRulesForAge,
} from '@/services/competitionEngine';

interface CompetitionBuilderProps {
  teacherId: string;
  classAgeRange?: { min: number; max: number };
}

const AVAILABLE_GAMES = [
  { id: 'hanoi-1', name: 'Tower of Hanoi - Level 1', type: 'Logic', icon: '🗼' },
  { id: 'hanoi-2', name: 'Tower of Hanoi - Level 2', type: 'Logic', icon: '🗼' },
  { id: 'hanoi-3', name: 'Tower of Hanoi - Level 3', type: 'Logic', icon: '🗼' },
  { id: 'santa-easy', name: "Santa's Delivery - Easy", type: 'Logic', icon: '🎅' },
  { id: 'santa-medium', name: "Santa's Delivery - Medium", type: 'Logic', icon: '🎅' },
  { id: 'pattern-1', name: 'Pattern Master', type: 'Logic', icon: '🔷' },
  { id: 'eq-explorer', name: 'Emotion Explorer', type: 'EQ', icon: '😊' },
  { id: 'eq-empathy', name: 'Empathy Challenge', type: 'EQ', icon: '💕' },
];

const GROUPS = ['All Students', 'Advanced Learners', 'Visual Learners', 'Needs Support'];

export function CompetitionBuilder({
  teacherId,
  classAgeRange = { min: 6, max: 12 },
}: CompetitionBuilderProps) {
  const engine = useMemo(() => getCompetitionEngine(teacherId), [teacherId]);
  const [competitions, setCompetitions] = useState<Competition[]>(
    engine.getCompetitionsByTeacher(teacherId)
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState<Competition | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | CompetitionStatus>('all');

  // Create form state
  const [newCompetition, setNewCompetition] = useState({
    title: '',
    description: '',
    type: 'Logic' as CompetitionType,
    format: 'individual' as CompetitionFormat,
    selectedGames: [] as string[],
    startDate: '',
    endDate: '',
    targetGroups: ['All Students'],
    useAgeAdjustedScoring: true,
    showRankToStudents: false,
  });

  // Get visibility rules based on class age
  const visibilityRules = useMemo(() => {
    return getVisibilityRulesForAge(classAgeRange.min);
  }, [classAgeRange.min]);

  const filteredCompetitions = useMemo(() => {
    if (filterStatus === 'all') return competitions;
    return competitions.filter(c => c.status === filterStatus);
  }, [competitions, filterStatus]);

  const getStatusBadge = (status: CompetitionStatus) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="bg-gray-50 text-gray-600">Draft</Badge>;
      case 'active':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Active</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Cancelled</Badge>;
    }
  };

  const getTypeIcon = (type: CompetitionType) => {
    switch (type) {
      case 'Logic':
        return <Brain className="w-4 h-4 text-blue-500" />;
      case 'EQ':
        return <Heart className="w-4 h-4 text-pink-500" />;
      case 'Mixed':
        return <Zap className="w-4 h-4 text-purple-500" />;
    }
  };

  const getDaysRemaining = (endDate: Date): number => {
    const now = new Date();
    const diff = endDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const handleCreateCompetition = () => {
    if (!newCompetition.title || !newCompetition.startDate || !newCompetition.endDate || newCompetition.selectedGames.length === 0) {
      return;
    }

    const competition = engine.createCompetition({
      title: newCompetition.title,
      description: newCompetition.description,
      type: newCompetition.type,
      scope: 'class',
      format: newCompetition.format,
      gamesIncluded: newCompetition.selectedGames,
      scoringLogic: {
        primaryMetric: newCompetition.type === 'EQ' ? 'empathy' : 'logicalReasoning',
        normalization: newCompetition.useAgeAdjustedScoring ? 'age-adjusted' : 'raw',
      },
      duration: {
        startDate: new Date(newCompetition.startDate),
        endDate: new Date(newCompetition.endDate),
      },
      visibilityRules: {
        showRankToStudents: newCompetition.showRankToStudents,
        showScoreOnly: !newCompetition.showRankToStudents,
        anonymousComparison: visibilityRules.comparisonType === 'anonymous',
      },
      createdBy: teacherId,
      participants: {
        groupNames: newCompetition.targetGroups,
      },
    });

    setCompetitions([...competitions, competition]);
    setIsCreateOpen(false);
    resetForm();
  };

  const handleStartCompetition = (competitionId: string) => {
    const updated = engine.startCompetition(competitionId);
    if (updated) {
      setCompetitions(competitions.map(c => c.id === competitionId ? updated : c));
    }
  };

  const handleEndCompetition = (competitionId: string) => {
    const updated = engine.endCompetition(competitionId);
    if (updated) {
      setCompetitions(competitions.map(c => c.id === competitionId ? updated : c));
    }
  };

  const handleDeleteCompetition = (competitionId: string) => {
    engine.cancelCompetition(competitionId);
    setCompetitions(competitions.filter(c => c.id !== competitionId));
  };

  const toggleGameSelection = (gameId: string) => {
    setNewCompetition(prev => ({
      ...prev,
      selectedGames: prev.selectedGames.includes(gameId)
        ? prev.selectedGames.filter(id => id !== gameId)
        : [...prev.selectedGames, gameId],
    }));
  };

  const resetForm = () => {
    setNewCompetition({
      title: '',
      description: '',
      type: 'Logic',
      format: 'individual',
      selectedGames: [],
      startDate: '',
      endDate: '',
      targetGroups: ['All Students'],
      useAgeAdjustedScoring: true,
      showRankToStudents: false,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Competitions
          </h2>
          <p className="text-sm text-muted-foreground">
            Create age-safe competitions to motivate students
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Competition
        </Button>
      </div>

      {/* Age Safety Notice */}
      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="py-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                Age-Safe Competition Mode ({classAgeRange.min}-{classAgeRange.max} years)
              </p>
              <p className="text-xs text-amber-700 mt-1">
                {visibilityRules.framingStyle === 'team-success' &&
                  "Rankings hidden • Progress bars only • 'Team success' framing"}
                {visibilityRules.framingStyle === 'badges' &&
                  "Tiered badges • Anonymous comparisons • No public rankings"}
                {visibilityRules.framingStyle === 'full-leaderboard' &&
                  "Optional leaderboards • Full performance breakdowns available"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(['all', 'active', 'draft', 'completed'] as const).map((status) => (
          <Button
            key={status}
            variant={filterStatus === status ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus(status)}
            className="capitalize whitespace-nowrap"
          >
            {status === 'all' ? 'All' : status}
            {status === 'active' && (
              <Badge variant="secondary" className="ml-2 text-xs">
                {competitions.filter(c => c.status === 'active').length}
              </Badge>
            )}
          </Button>
        ))}
      </div>

      {/* Competition Cards */}
      <div className="grid gap-4">
        <AnimatePresence>
          {filteredCompetitions.map((competition, index) => {
            const daysRemaining = getDaysRemaining(competition.duration.endDate);
            const participantCount = competition.results?.length || 0;
            const analytics = engine.calculateAnalytics(competition.id);

            return (
              <motion.div
                key={competition.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-100 to-amber-100">
                          <Trophy className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <CardTitle className="text-base flex items-center gap-2">
                            {competition.title}
                            {getStatusBadge(competition.status)}
                          </CardTitle>
                          <CardDescription className="mt-1">
                            {competition.description || 'No description'}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(competition.type)}
                        <span className="text-xs text-muted-foreground capitalize">
                          {competition.type}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Format</p>
                        <p className="text-sm font-medium capitalize flex items-center gap-1">
                          {competition.format === 'team' ? <Users2 className="w-3 h-3" /> : <Target className="w-3 h-3" />}
                          {competition.format}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Participants</p>
                        <p className="text-sm font-medium">{participantCount} active</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Games</p>
                        <p className="text-sm font-medium">{competition.gamesIncluded.length} games</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          {competition.status === 'completed' ? 'Ended' : 'Ends in'}
                        </p>
                        <p className={`text-sm font-medium ${
                          competition.status === 'active' && daysRemaining <= 2 ? 'text-red-600' : ''
                        }`}>
                          {competition.status === 'completed'
                            ? 'Finished'
                            : daysRemaining > 0
                              ? `${daysRemaining} days`
                              : 'Today'}
                        </p>
                      </div>
                    </div>

                    {/* Progress bar for active competitions */}
                    {competition.status === 'active' && analytics && (
                      <div className="mb-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Participation</span>
                          <span className="font-medium">{analytics.participationRate}%</span>
                        </div>
                        <Progress value={analytics.participationRate} className="h-2" />
                      </div>
                    )}

                    {/* Completed competition results */}
                    {competition.status === 'completed' && competition.results && (
                      <div className="flex gap-2 mb-4">
                        {competition.results.slice(0, 3).map((result, i) => (
                          <div
                            key={result.participantId}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                              i === 0 ? 'bg-yellow-100 text-yellow-800' :
                              i === 1 ? 'bg-gray-100 text-gray-800' :
                              'bg-amber-100 text-amber-800'
                            }`}
                          >
                            <Award className="w-3 h-3" />
                            {result.participantName}: {result.score}%
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      {competition.status === 'draft' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleStartCompetition(competition.id)}
                            className="gap-1"
                          >
                            <Play className="w-3 h-3" />
                            Start
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteCompetition(competition.id)}
                            className="gap-1 text-red-600"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </Button>
                        </>
                      )}
                      {competition.status === 'active' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedCompetition(competition)}
                            className="gap-1"
                          >
                            <BarChart3 className="w-3 h-3" />
                            Analytics
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEndCompetition(competition.id)}
                            className="gap-1"
                          >
                            <CheckCircle className="w-3 h-3" />
                            End Early
                          </Button>
                        </>
                      )}
                      {competition.status === 'completed' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedCompetition(competition)}
                          className="gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          View Results
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredCompetitions.length === 0 && (
          <Card className="py-12 text-center">
            <Trophy className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">
              {filterStatus === 'all'
                ? 'No competitions yet. Create your first one!'
                : `No ${filterStatus} competitions.`}
            </p>
          </Card>
        )}
      </div>

      {/* Create Competition Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Create New Competition
            </DialogTitle>
            <DialogDescription>
              Set up a healthy, age-safe competition for your students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Competition Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Logic Masters Week 1"
                  value={newCompetition.title}
                  onChange={(e) => setNewCompetition(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description of the competition"
                  value={newCompetition.description}
                  onChange={(e) => setNewCompetition(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
            </div>

            {/* Type & Format */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Competition Type *</Label>
                <Select
                  value={newCompetition.type}
                  onValueChange={(v) => setNewCompetition(prev => ({ ...prev, type: v as CompetitionType }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Logic">🧠 Logic & Reasoning</SelectItem>
                    <SelectItem value="EQ">💕 Emotional Intelligence</SelectItem>
                    <SelectItem value="Mixed">⚡ Mixed Skills</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Format *</Label>
                <Select
                  value={newCompetition.format}
                  onValueChange={(v) => setNewCompetition(prev => ({ ...prev, format: v as CompetitionFormat }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">🎯 Individual</SelectItem>
                    <SelectItem value="team">👥 Team-Based</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={newCompetition.startDate}
                  onChange={(e) => setNewCompetition(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="endDate">End Date *</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={newCompetition.endDate}
                  onChange={(e) => setNewCompetition(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>

            {/* Game Selection */}
            <div>
              <Label>Select Games * ({newCompetition.selectedGames.length} selected)</Label>
              <div className="grid grid-cols-2 gap-2 mt-2 max-h-40 overflow-y-auto">
                {AVAILABLE_GAMES
                  .filter(g => newCompetition.type === 'Mixed' || g.type === newCompetition.type)
                  .map((game) => (
                  <label
                    key={game.id}
                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                      newCompetition.selectedGames.includes(game.id)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-muted/50'
                    }`}
                  >
                    <Checkbox
                      checked={newCompetition.selectedGames.includes(game.id)}
                      onCheckedChange={() => toggleGameSelection(game.id)}
                    />
                    <span className="text-lg">{game.icon}</span>
                    <span className="text-sm truncate">{game.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Scoring Options */}
            <div className="space-y-3">
              <Label>Scoring Options</Label>
              <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/50">
                <Checkbox
                  checked={newCompetition.useAgeAdjustedScoring}
                  onCheckedChange={(checked) =>
                    setNewCompetition(prev => ({ ...prev, useAgeAdjustedScoring: !!checked }))
                  }
                />
                <div>
                  <p className="text-sm font-medium">Age-Adjusted Scoring</p>
                  <p className="text-xs text-muted-foreground">
                    Normalize scores to make comparisons fair across different ages
                  </p>
                </div>
              </label>

              {classAgeRange.min >= 10 && (
                <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/50">
                  <Checkbox
                    checked={newCompetition.showRankToStudents}
                    onCheckedChange={(checked) =>
                      setNewCompetition(prev => ({ ...prev, showRankToStudents: !!checked }))
                    }
                  />
                  <div>
                    <p className="text-sm font-medium">Show Rankings to Students</p>
                    <p className="text-xs text-muted-foreground">
                      Only available for ages 10+. Students can see their position.
                    </p>
                  </div>
                </label>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateCompetition}
              disabled={!newCompetition.title || !newCompetition.startDate || !newCompetition.endDate || newCompetition.selectedGames.length === 0}
            >
              Create Competition
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Competition Details/Analytics Dialog */}
      <Dialog open={!!selectedCompetition} onOpenChange={() => setSelectedCompetition(null)}>
        <DialogContent className="max-w-2xl">
          {selectedCompetition && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {getTypeIcon(selectedCompetition.type)}
                  {selectedCompetition.title}
                  {getStatusBadge(selectedCompetition.status)}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Quick Stats */}
                {(() => {
                  const analytics = engine.calculateAnalytics(selectedCompetition.id);
                  if (!analytics) return null;

                  return (
                    <>
                      <div className="grid grid-cols-3 gap-4">
                        <Card>
                          <CardContent className="pt-4 text-center">
                            <p className="text-2xl font-bold text-primary">{analytics.participationRate}%</p>
                            <p className="text-xs text-muted-foreground">Participation</p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4 text-center">
                            <p className="text-2xl font-bold text-green-600">{analytics.averageScore}%</p>
                            <p className="text-xs text-muted-foreground">Avg Score</p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4 text-center">
                            <p className="text-2xl font-bold text-blue-600">{analytics.stressIndicators.avgSessionsPerStudent}</p>
                            <p className="text-xs text-muted-foreground">Avg Sessions</p>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Score Distribution */}
                      <div>
                        <h4 className="text-sm font-medium mb-3">Score Distribution</h4>
                        <div className="flex items-end gap-1 h-24">
                          {analytics.scoreDistribution.map((bucket) => (
                            <div key={bucket.range} className="flex-1 flex flex-col items-center">
                              <div
                                className="w-full bg-primary/80 rounded-t"
                                style={{
                                  height: `${Math.max(4, (bucket.count / Math.max(...analytics.scoreDistribution.map(b => b.count))) * 80)}px`
                                }}
                              />
                              <p className="text-[10px] text-muted-foreground mt-1">{bucket.range}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Top Performers */}
                      {analytics.topPerformers.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-3">Top Performers</h4>
                          <div className="space-y-2">
                            {analytics.topPerformers.map((performer, i) => (
                              <div
                                key={performer.id}
                                className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                              >
                                <div className="flex items-center gap-3">
                                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                    i === 0 ? 'bg-yellow-100 text-yellow-700' :
                                    i === 1 ? 'bg-gray-100 text-gray-700' :
                                    'bg-amber-100 text-amber-700'
                                  }`}>
                                    {i + 1}
                                  </span>
                                  <span className="font-medium">{performer.name}</span>
                                </div>
                                <Badge>{performer.score}%</Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Stress Indicators */}
                      <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                        <h4 className="text-sm font-medium text-amber-800 mb-2">Engagement Indicators</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-amber-700">Drop-off Rate</p>
                            <p className="font-medium text-amber-900">{analytics.stressIndicators.dropOffRate}%</p>
                          </div>
                          <div>
                            <p className="text-amber-700">High Retry Count</p>
                            <p className="font-medium text-amber-900">{analytics.stressIndicators.excessiveRetries} students</p>
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CompetitionBuilder;
