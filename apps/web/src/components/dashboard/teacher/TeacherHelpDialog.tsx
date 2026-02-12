/**
 * Teacher Help Dialog
 * 
 * Provides teachers with:
 * 1. Full visibility into how scores are calculated
 * 2. Ability to modify weights and thresholds
 * 3. Preview of changes before applying
 * 4. Option to restore defaults
 * 5. Export configuration for parent reports
 * 
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  HelpCircle, 
  Settings, 
  RefreshCw, 
  Save, 
  Calculator,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';
import {
  unifiedMetricsService,
  getRuleConfig,
  setTeacherRuleConfig,
  resetTeacherRuleConfig,
  getStudentCalculationBreakdown,
  type RuleEngineConfig,
  type UnifiedStudentMetrics,
  DEFAULT_RULE_CONFIG,
} from '@/services/unifiedMetricsService';

interface TeacherHelpDialogProps {
  teacherId: string;
  selectedStudentId?: string;
  onConfigChange?: () => void;
}

export function TeacherHelpDialog({
  teacherId,
  selectedStudentId,
  onConfigChange,
}: TeacherHelpDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'calculation' | 'config' | 'thresholds'>('calculation');
  
  // Current configuration
  const [config, setConfig] = useState<RuleEngineConfig>(getRuleConfig(teacherId));
  const [hasChanges, setHasChanges] = useState(false);
  
  // Selected student breakdown
  const [breakdown, setBreakdown] = useState<ReturnType<typeof getStudentCalculationBreakdown>>(null);
  
  useEffect(() => {
    if (selectedStudentId && isOpen) {
      const bd = getStudentCalculationBreakdown(selectedStudentId, teacherId);
      setBreakdown(bd);
    }
  }, [selectedStudentId, teacherId, isOpen, config]);
  
  useEffect(() => {
    setConfig(getRuleConfig(teacherId));
  }, [teacherId, isOpen]);
  
  const handleWeightChange = (key: keyof RuleEngineConfig['weights'], value: number) => {
    setConfig(prev => ({
      ...prev,
      weights: {
        ...prev.weights,
        [key]: value / 100, // Convert from 0-100 to 0-1
      },
    }));
    setHasChanges(true);
  };
  
  const handleThresholdChange = (key: keyof RuleEngineConfig['thresholds'], value: number) => {
    setConfig(prev => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        [key]: value,
      },
    }));
    setHasChanges(true);
  };
  
  const handleAttentionCriteriaChange = (
    key: keyof RuleEngineConfig['attentionCriteria'], 
    value: number | boolean
  ) => {
    setConfig(prev => ({
      ...prev,
      attentionCriteria: {
        ...prev.attentionCriteria,
        [key]: value,
      },
    }));
    setHasChanges(true);
  };
  
  const handleSaveChanges = () => {
    setTeacherRuleConfig(teacherId, config);
    setHasChanges(false);
    onConfigChange?.();
    
    // Refresh breakdown with new config
    if (selectedStudentId) {
      const bd = getStudentCalculationBreakdown(selectedStudentId, teacherId);
      setBreakdown(bd);
    }
  };
  
  const handleRestoreDefaults = () => {
    resetTeacherRuleConfig(teacherId);
    setConfig(DEFAULT_RULE_CONFIG);
    setHasChanges(false);
    onConfigChange?.();
    
    // Refresh breakdown
    if (selectedStudentId) {
      const bd = getStudentCalculationBreakdown(selectedStudentId, teacherId);
      setBreakdown(bd);
    }
  };
  
  const formatPercentage = (value: number) => `${Math.round(value)}%`;
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <HelpCircle className="w-4 h-4" />
          Teacher Help
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Rule Engine Configuration
          </DialogTitle>
          <DialogDescription>
            View and modify how student scores are calculated. Changes will apply to all reports.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculation" className="gap-2">
              <Calculator className="w-4 h-4" />
              Calculation
            </TabsTrigger>
            <TabsTrigger value="config" className="gap-2">
              <Settings className="w-4 h-4" />
              Weights
            </TabsTrigger>
            <TabsTrigger value="thresholds" className="gap-2">
              <AlertTriangle className="w-4 h-4" />
              Thresholds
            </TabsTrigger>
          </TabsList>
          
          {/* Calculation Tab - Shows how scores are calculated */}
          <TabsContent value="calculation" className="space-y-4">
            {breakdown ? (
              <>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <span className="text-xl">{breakdown.student.avatar}</span>
                      {breakdown.student.name}
                      <Badge variant="outline">{breakdown.student.status}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Score Breakdown */}
                      <div className="bg-muted rounded-lg p-4 space-y-3">
                        <h4 className="font-medium text-sm">Score Calculation Breakdown</h4>
                        
                        <div className="grid grid-cols-4 gap-2 text-sm">
                          <div className="font-medium text-muted-foreground">Skill</div>
                          <div className="font-medium text-muted-foreground text-center">Score</div>
                          <div className="font-medium text-muted-foreground text-center">Weight</div>
                          <div className="font-medium text-muted-foreground text-center">Weighted</div>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-2 text-sm">
                          <div>Cognitive</div>
                          <div className="text-center">{breakdown.calculation.cognitive.score}%</div>
                          <div className="text-center">{(breakdown.calculation.cognitive.weight * 100).toFixed(0)}%</div>
                          <div className="text-center font-medium">{breakdown.calculation.cognitive.weighted.toFixed(2)}</div>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-2 text-sm">
                          <div>EQ</div>
                          <div className="text-center">{breakdown.calculation.eq.score}%</div>
                          <div className="text-center">{(breakdown.calculation.eq.weight * 100).toFixed(0)}%</div>
                          <div className="text-center font-medium">{breakdown.calculation.eq.weighted.toFixed(2)}</div>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-2 text-sm">
                          <div>Logic</div>
                          <div className="text-center">{breakdown.calculation.logic.score}%</div>
                          <div className="text-center">{(breakdown.calculation.logic.weight * 100).toFixed(0)}%</div>
                          <div className="text-center font-medium">{breakdown.calculation.logic.weighted.toFixed(2)}</div>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-2 text-sm">
                          <div>Behavioral</div>
                          <div className="text-center">{breakdown.calculation.behavioral.score}%</div>
                          <div className="text-center">{(breakdown.calculation.behavioral.weight * 100).toFixed(0)}%</div>
                          <div className="text-center font-medium">{breakdown.calculation.behavioral.weighted.toFixed(2)}</div>
                        </div>
                        
                        <div className="border-t pt-2 mt-2">
                          <div className="grid grid-cols-4 gap-2 text-sm font-medium">
                            <div>Total</div>
                            <div className="text-center">-</div>
                            <div className="text-center">{(breakdown.calculation.totalWeight * 100).toFixed(0)}%</div>
                            <div className="text-center">{breakdown.calculation.rawTotal.toFixed(2)}</div>
                          </div>
                        </div>
                        
                        <div className="bg-primary/10 rounded-md p-3 mt-2">
                          <div className="text-sm">
                            <strong>Final Overall Score:</strong> {breakdown.calculation.rawTotal.toFixed(2)} ÷ {breakdown.calculation.totalWeight} = <span className="text-lg font-bold text-primary">{breakdown.calculation.finalOverall}%</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Status Determination */}
                      <div className="bg-muted rounded-lg p-4">
                        <h4 className="font-medium text-sm mb-2">Status Determination</h4>
                        <div className="text-sm space-y-1">
                          <p>Score: <strong>{breakdown.statusDetermination.score}%</strong></p>
                          <p>Thresholds:</p>
                          <ul className="ml-4 list-disc text-muted-foreground">
                            <li>Expert: ≥ {breakdown.statusDetermination.thresholds.expert}%</li>
                            <li>On-Track: ≥ {breakdown.statusDetermination.thresholds.onTrack}%</li>
                            <li>Needs-Help: ≥ {breakdown.statusDetermination.thresholds.needsHelp}%</li>
                            <li>At-Risk: &lt; {breakdown.statusDetermination.thresholds.needsHelp}%</li>
                          </ul>
                          <p className="mt-2">
                            Assigned Status: <Badge>{breakdown.statusDetermination.assignedStatus}</Badge>
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <Info className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">
                    Select a student to see their calculation breakdown
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          {/* Weights Configuration Tab */}
          <TabsContent value="config" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Skill Weights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm text-muted-foreground">
                  Adjust how much each skill contributes to the overall score. 
                  Weights should add up to 100%.
                </p>
                
                {/* Cognitive Weight */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Cognitive</Label>
                    <span className="text-sm font-medium">{(config.weights.cognitive * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[config.weights.cognitive * 100]}
                    onValueChange={([v]) => handleWeightChange('cognitive', v)}
                    max={100}
                    step={5}
                  />
                </div>
                
                {/* EQ Weight */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>EQ (Emotional Intelligence)</Label>
                    <span className="text-sm font-medium">{(config.weights.eq * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[config.weights.eq * 100]}
                    onValueChange={([v]) => handleWeightChange('eq', v)}
                    max={100}
                    step={5}
                  />
                </div>
                
                {/* Logic Weight */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Logic</Label>
                    <span className="text-sm font-medium">{(config.weights.logic * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[config.weights.logic * 100]}
                    onValueChange={([v]) => handleWeightChange('logic', v)}
                    max={100}
                    step={5}
                  />
                </div>
                
                {/* Behavioral Weight */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Behavioral</Label>
                    <span className="text-sm font-medium">{(config.weights.behavioral * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[config.weights.behavioral * 100]}
                    onValueChange={([v]) => handleWeightChange('behavioral', v)}
                    max={100}
                    step={5}
                  />
                </div>
                
                {/* Total Weight Indicator */}
                <div className="bg-muted rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total Weight:</span>
                    <Badge variant={
                      Math.abs((config.weights.cognitive + config.weights.eq + config.weights.logic + config.weights.behavioral) - 1) < 0.01
                        ? 'default'
                        : 'destructive'
                    }>
                      {((config.weights.cognitive + config.weights.eq + config.weights.logic + config.weights.behavioral) * 100).toFixed(0)}%
                    </Badge>
                  </div>
                  {Math.abs((config.weights.cognitive + config.weights.eq + config.weights.logic + config.weights.behavioral) - 1) > 0.01 && (
                    <p className="text-xs text-destructive mt-1">
                      Weights should add up to 100% for accurate calculations
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Thresholds Tab */}
          <TabsContent value="thresholds" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Status Thresholds</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Define score thresholds for each student status.
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Expert (≥)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={config.thresholds.expert}
                      onChange={(e) => handleThresholdChange('expert', Number(e.target.value))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>On-Track (≥)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={config.thresholds.onTrack}
                      onChange={(e) => handleThresholdChange('onTrack', Number(e.target.value))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Needs-Help (≥)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={config.thresholds.needsHelp}
                      onChange={(e) => handleThresholdChange('needsHelp', Number(e.target.value))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Attention Criteria</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Configure when students are flagged as needing attention.
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Low Score Threshold</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={config.attentionCriteria.lowScoreThreshold}
                      onChange={(e) => handleAttentionCriteriaChange('lowScoreThreshold', Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Students with overall score below this are flagged
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Low Engagement (sessions/week)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={10}
                      value={config.attentionCriteria.lowEngagementSessions}
                      onChange={(e) => handleAttentionCriteriaChange('lowEngagementSessions', Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Students with fewer sessions are flagged
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>No Streak Score Threshold</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={config.attentionCriteria.noStreakWithLowScore}
                      onChange={(e) => handleAttentionCriteriaChange('noStreakWithLowScore', Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Students with 0 streak and score below this are flagged
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        <DialogFooter className="flex gap-2 sm:gap-0">
          {hasChanges && (
            <Badge variant="outline" className="mr-auto">
              <AlertTriangle className="w-3 h-3 mr-1" />
              Unsaved changes
            </Badge>
          )}
          
          <Button variant="outline" onClick={handleRestoreDefaults} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Restore Defaults
          </Button>
          
          <Button onClick={handleSaveChanges} disabled={!hasChanges} className="gap-2">
            <Save className="w-4 h-4" />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default TeacherHelpDialog;
