/**
 * LibraryControl - Game Library Manager for Parents
 *
 * Features:
 * - Smart Playlist selection by age
 * - Manual game overrides (show/hide)
 * - Drag to reorder games
 * - Difficulty settings per game
 * - Good Habits configuration
 *
 * Part of Parent Dashboard (PART 2)
 */

import { useState } from 'react';
import { motion, Reorder } from 'framer-motion';
import {
  ArrowLeft, Save, Wand2, GripVertical,
  Check, X, ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LibraryControlProps {
  childName: string;
  onBack: () => void;
  onSave: (config: LibraryConfig) => void;
}

interface GameConfig {
  id: string;
  name: string;
  emoji: string;
  category: string;
  enabled: boolean;
  difficulty: 'easy' | 'normal' | 'hard' | 'adaptive';
  isNew?: boolean;
  note?: string;
}

interface HabitConfig {
  focus: string;
  frequency: 'daily' | 'weekly';
  reward: string;
}

export interface LibraryConfig {
  playlist: string;
  games: GameConfig[];
  habits: HabitConfig;
}

const PLAYLISTS = [
  { id: 'age-3-5', name: 'Age 3-5 Starter' },
  { id: 'age-5-7', name: 'Age 5-7 Core' },
  { id: 'age-8-10', name: 'Age 8-10 Advanced' },
  { id: 'age-11-13', name: 'Age 11-13 Challenger' },
  { id: 'custom', name: 'Custom Selection' },
];

const INITIAL_GAMES: GameConfig[] = [
  { id: 'santa', name: "Santa's Delivery", emoji: '🎅', category: 'Algo', enabled: true, difficulty: 'normal' },
  { id: 'hanoi', name: 'Tower of Hanoi', emoji: '🗼', category: 'Algo', enabled: true, difficulty: 'easy' },
  { id: 'logic', name: 'Logic Detectives', emoji: '🔍', category: 'Logic', enabled: true, difficulty: 'adaptive' },
  { id: 'tictactoe', name: 'Tic-Tac-Toe', emoji: '❌', category: 'Strategy', enabled: false, difficulty: 'normal', note: 'Hidden: Too hard yet' },
  { id: 'probability', name: 'Probability', emoji: '🎲', category: 'Math', enabled: true, difficulty: 'normal', isNew: true },
  { id: 'think-feel', name: 'Think & Feel', emoji: '🧠', category: 'EQ', enabled: true, difficulty: 'adaptive' },
];

const FOCUS_OPTIONS = [
  'Focus/Deep Work',
  'Hydration Champion',
  'Reading Time',
  'Physical Activity',
  'Mindfulness',
];

const REWARD_OPTIONS = [
  '15 min extra screen time',
  '30 min extra screen time',
  'Special badge unlock',
  'Choose next game',
  'Story unlock',
];

export function LibraryControl({ childName, onBack, onSave }: LibraryControlProps) {
  const [playlist, setPlaylist] = useState('age-5-7');
  const [games, setGames] = useState<GameConfig[]>(INITIAL_GAMES);
  const [habits, setHabits] = useState<HabitConfig>({
    focus: 'Focus/Deep Work',
    frequency: 'daily',
    reward: '15 min extra screen time',
  });

  const handleToggleGame = (gameId: string) => {
    setGames(prev => prev.map(g =>
      g.id === gameId ? { ...g, enabled: !g.enabled } : g
    ));
  };

  const handleDifficultyChange = (gameId: string, difficulty: GameConfig['difficulty']) => {
    setGames(prev => prev.map(g =>
      g.id === gameId ? { ...g, difficulty } : g
    ));
  };

  const handleSave = () => {
    onSave({ playlist, games, habits });
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-muted rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="font-bold text-foreground">Library Control - {childName}</p>
          </div>
        </div>
        <Button onClick={handleSave} size="sm">
          <Save className="w-4 h-4 mr-2" />
          Save View
        </Button>
      </header>

      <main className="p-4 max-w-2xl mx-auto space-y-6">
        {/* Smart Playlist */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-primary" />
                Smart Playlist
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={playlist} onValueChange={setPlaylist}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLAYLISTS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-2">
                Automatically selects age-appropriate games
              </p>
            </CardContent>
          </Card>
        </motion.section>

        {/* Manual Overrides */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                📂 Manual Overrides
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Drag to reorder. Uncheck to hide from child's dashboard.
              </p>
            </CardHeader>
            <CardContent>
              <Reorder.Group
                axis="y"
                values={games}
                onReorder={setGames}
                className="space-y-2"
              >
                {games.map((game) => (
                  <Reorder.Item
                    key={game.id}
                    value={game}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                      game.enabled 
                        ? 'bg-card border-border' 
                        : 'bg-muted/50 border-muted opacity-60'
                    }`}
                  >
                    {/* Drag Handle */}
                    <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab active:cursor-grabbing" />

                    {/* Checkbox */}
                    <Checkbox
                      checked={game.enabled}
                      onCheckedChange={() => handleToggleGame(game.id)}
                    />

                    {/* Game Info */}
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-xl">{game.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">{game.name}</span>
                          <span className="text-xs text-muted-foreground">({game.category})</span>
                          {game.isNew && (
                            <span className="text-xs bg-accent text-accent-foreground px-1.5 py-0.5 rounded">New!</span>
                          )}
                        </div>
                        {game.note && (
                          <p className="text-xs text-muted-foreground">{game.note}</p>
                        )}
                      </div>
                    </div>

                    {/* Difficulty Selector */}
                    <Select
                      value={game.difficulty}
                      onValueChange={(v) => handleDifficultyChange(game.id, v as GameConfig['difficulty'])}
                      disabled={!game.enabled}
                    >
                      <SelectTrigger className="w-28 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                        <SelectItem value="adaptive">Adaptive</SelectItem>
                      </SelectContent>
                    </Select>
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            </CardContent>
          </Card>
        </motion.section>

        {/* Good Habits Config */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                📅 Good Habits Config
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Focus</label>
                <Select value={habits.focus} onValueChange={(v) => setHabits(prev => ({ ...prev, focus: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FOCUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Frequency</label>
                <div className="flex gap-2">
                  <Button
                    variant={habits.frequency === 'daily' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setHabits(prev => ({ ...prev, frequency: 'daily' }))}
                    className="flex-1"
                  >
                    Daily
                  </Button>
                  <Button
                    variant={habits.frequency === 'weekly' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setHabits(prev => ({ ...prev, frequency: 'weekly' }))}
                    className="flex-1"
                  >
                    Weekly
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Reward</label>
                <Select value={habits.reward} onValueChange={(v) => setHabits(prev => ({ ...prev, reward: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REWARD_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </motion.section>
      </main>
    </div>
  );
}

export default LibraryControl;
