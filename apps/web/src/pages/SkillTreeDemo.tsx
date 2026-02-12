/**
 * SkillTree Demo Page
 *
 * Interactive demo showcasing the adaptive SkillTree component
 * across all 4 age groups as defined in Design System v2.0
 */

import { useState } from 'react';
import { SkillTree, type SkillNode } from '@/components/game/SkillTree';
import { useTheme, type AgeGroup } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import DemoBanner from '@/components/demo/DemoBanner';

// Sample skills for demo
const DEMO_SKILLS: SkillNode[] = [
  {
    id: 'patterns',
    name: 'Pattern Recognition',
    icon: '🔍',
    description: 'Find patterns in sequences and shapes',
    prerequisites: [],
    category: 'Logic',
  },
  {
    id: 'counting',
    name: 'Counting',
    icon: '🔢',
    description: 'Count objects and understand numbers',
    prerequisites: [],
    category: 'Math',
  },
  {
    id: 'sorting',
    name: 'Sorting',
    icon: '📊',
    description: 'Arrange items by size, color, or shape',
    prerequisites: ['patterns'],
    category: 'Logic',
  },
  {
    id: 'addition',
    name: 'Addition',
    icon: '➕',
    description: 'Combine numbers together',
    prerequisites: ['counting'],
    category: 'Math',
  },
  {
    id: 'sequences',
    name: 'Sequences',
    icon: '🔄',
    description: 'Understand order and steps',
    prerequisites: ['sorting', 'patterns'],
    category: 'Algorithms',
  },
  {
    id: 'planning',
    name: 'Planning',
    icon: '🗺️',
    description: 'Think ahead and make a plan',
    prerequisites: ['sequences'],
    category: 'Algorithms',
  },
];

// Initial progress (simulated)
const INITIAL_PROGRESS: Record<string, number> = {
  patterns: 100,
  counting: 100,
  sorting: 66,
  addition: 33,
  sequences: 0,
  planning: 0,
};

const AGE_GROUPS: { value: AgeGroup; label: string; theme: string }[] = [
  { value: '3-5', label: 'Ages 3-5', theme: 'Path of Lights' },
  { value: '5-7', label: 'Ages 5-7', theme: 'Early Explorers' },
  { value: '8-10', label: 'Ages 8-10', theme: 'Young Thinkers' },
  { value: '11-13', label: 'Ages 11-13', theme: 'Node Constellations' },
  { value: '14-17', label: 'Ages 14-17', theme: 'Cyber Skill Graph' },
];

export default function SkillTreeDemo() {
  const { ageGroup, setAgeGroup, theme } = useTheme();
  const [progress, setProgress] = useState<Record<string, number>>(INITIAL_PROGRESS);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  const handleSkillSelect = (skillId: string) => {
    setSelectedSkill(skillId);

    // Simulate progress increase
    setProgress(prev => ({
      ...prev,
      [skillId]: Math.min(100, (prev[skillId] ?? 0) + 33),
    }));
  };

  const resetProgress = () => {
    setProgress(INITIAL_PROGRESS);
    setSelectedSkill(null);
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <DemoBanner />
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">SkillTree Demo</h1>
        </div>
        <p className="text-muted-foreground">
          Interactive demo of the adaptive SkillTree component from Design System v2.0
        </p>
      </div>

      {/* Age Group Selector */}
      <Card className="max-w-4xl mx-auto mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Select Age Group</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {AGE_GROUPS.map((ag) => (
              <Button
                key={ag.value}
                variant={ageGroup === ag.value ? 'default' : 'outline'}
                onClick={() => setAgeGroup(ag.value)}
                className="flex flex-col h-auto py-3"
              >
                <span className="font-bold">{ag.label}</span>
                <span className="text-xs opacity-80">{ag.theme}</span>
              </Button>
            ))}
          </div>

          <div className="mt-4 p-3 bg-muted rounded-lg text-sm">
            <strong>Current Theme:</strong> <code className="ml-2 px-2 py-1 bg-background rounded">.theme-{theme}</code>
          </div>
        </CardContent>
      </Card>

      {/* SkillTree Display */}
      <Card className="max-w-4xl mx-auto mb-6">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-lg">
            {AGE_GROUPS.find(ag => ag.value === ageGroup)?.theme} View
          </CardTitle>
          <Button variant="outline" size="sm" onClick={resetProgress}>
            Reset Progress
          </Button>
        </CardHeader>
        <CardContent>
          <SkillTree
            ageGroup={ageGroup}
            skills={DEMO_SKILLS}
            onSkillSelect={handleSkillSelect}
            currentProgress={progress}
          />
        </CardContent>
      </Card>

      {/* Selected Skill Info */}
      {selectedSkill && (
        <Card className="max-w-4xl mx-auto mb-6 border-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <span className="text-2xl">
                {DEMO_SKILLS.find(s => s.id === selectedSkill)?.icon}
              </span>
              {DEMO_SKILLS.find(s => s.id === selectedSkill)?.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-2">
              {DEMO_SKILLS.find(s => s.id === selectedSkill)?.description}
            </p>
            <div className="flex items-center gap-4">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${progress[selectedSkill] ?? 0}%` }}
                />
              </div>
              <span className="text-sm font-mono">{progress[selectedSkill] ?? 0}%</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Progress Overview */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Progress Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {DEMO_SKILLS.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center gap-2 p-2 rounded-lg bg-muted/50"
              >
                <span className="text-xl">{skill.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{skill.name}</div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${progress[skill.id] ?? 0}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs font-mono text-muted-foreground">
                  {progress[skill.id] ?? 0}%
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <div className="max-w-4xl mx-auto mt-8 text-center text-sm text-muted-foreground">
        <p>Click on unlocked skills to increase their progress.</p>
        <p>Skills unlock when all prerequisites reach 100%.</p>
      </div>
    </div>
  );
}
