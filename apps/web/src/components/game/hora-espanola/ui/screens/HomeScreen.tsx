import { motion } from 'framer-motion';
import { BookOpen, FlaskConical, Languages, PlayCircle, Settings2, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { HoraLevel, HoraUiLanguage } from '../../types/core';
import { getHoraUiText, horaUiStrings } from '../../i18n/uiStrings';

type UiKey = keyof typeof horaUiStrings.en;

interface HomeScreenProps {
  playerName: string;
  uiLanguage: HoraUiLanguage;
  selectedLevel: HoraLevel;
  onSelectLevel: (level: HoraLevel) => void;
  onStartLearn: () => void;
  onStartPractice: () => void;
  onStartTest: () => void;
  onOpenProgress: () => void;
  onOpenSettings: () => void;
  modeLabel: string;
}

// All 10 levels (0–9) available in Phase 5
const AVAILABLE_LEVELS: { level: HoraLevel; labelKey: UiKey; emoji: string }[] = [
  { level: 0, labelKey: 'levelChip0', emoji: '🕰️' },
  { level: 1, labelKey: 'levelChip1', emoji: '🕐' },
  { level: 2, labelKey: 'levelChip2', emoji: '🕒' },
  { level: 3, labelKey: 'levelChip3', emoji: '⏱️' },
  { level: 4, labelKey: 'levelChip4', emoji: '🎯' },
  { level: 5, labelKey: 'levelChip5', emoji: '🔢' },
  { level: 6, labelKey: 'levelChip6', emoji: '🏛️' },
  { level: 7, labelKey: 'levelChip7', emoji: '⏲️' },
  { level: 8, labelKey: 'levelChip8', emoji: '🏆' },
  { level: 9, labelKey: 'levelChip9', emoji: '⚡' },
];

export function HomeScreen({
  playerName,
  uiLanguage,
  selectedLevel,
  onSelectLevel,
  onStartLearn,
  onStartPractice,
  onStartTest,
  onOpenProgress,
  onOpenSettings,
  modeLabel,
}: HomeScreenProps) {
  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_55%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] px-4 py-5">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex w-full max-w-md flex-col gap-4">
        <Card className="overflow-hidden rounded-[32px] border-0 bg-gradient-to-br from-indigo-500 via-sky-500 to-fuchsia-500 text-white shadow-2xl">
          <CardContent className="p-5">
            <div className="mb-2 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white/85">{playerName}</p>
                <h1 className="mt-1 text-3xl font-black tracking-tight">{getHoraUiText(uiLanguage, 'title')}</h1>
                <p className="text-sm font-medium text-white/85">{getHoraUiText(uiLanguage, 'subtitle')} · {modeLabel}</p>
              </div>
              <div className="rounded-full bg-white/20 px-3 py-1 text-sm font-bold backdrop-blur">
                🇪🇸
              </div>
            </div>
            <p className="max-w-sm text-sm font-medium leading-6 text-white/90">{getHoraUiText(uiLanguage, 'warmupText')}</p>
          </CardContent>
        </Card>

        {/* Level selector */}
        <Card className="rounded-[28px] border-0 shadow-lg">
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center gap-2 text-sm font-black text-slate-800">
              <BookOpen className="h-4 w-4 text-indigo-500" />
              {getHoraUiText(uiLanguage, 'level')} {selectedLevel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_LEVELS.map((item) => (
                <button
                  key={item.level}
                  onClick={() => onSelectLevel(item.level)}
                  className={cn(
                    'flex min-h-11 items-center justify-between rounded-2xl border px-3 py-2 text-left transition-all',
                    selectedLevel === item.level
                      ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50',
                  )}
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <span className="text-lg">{item.emoji}</span>
                    {getHoraUiText(uiLanguage, item.labelKey)}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">L{item.level}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action buttons */}
        <div className="grid gap-3">
          <Button className="min-h-12 rounded-2xl text-base font-bold shadow-lg" onClick={onStartLearn}>
            <BookOpen className="h-4 w-4" />
            {getHoraUiText(uiLanguage, 'startLearning')}
          </Button>
          <Button variant="outline" className="min-h-12 rounded-2xl border-2 text-base font-bold" onClick={onStartPractice}>
            <PlayCircle className="h-4 w-4" />
            {getHoraUiText(uiLanguage, 'practice')}
          </Button>
          <Button
            variant="outline"
            className="min-h-12 rounded-2xl border-2 border-amber-300 bg-amber-50 text-base font-bold text-amber-900 hover:bg-amber-100"
            onClick={onStartTest}
          >
            <FlaskConical className="h-4 w-4 text-amber-600" />
            {getHoraUiText(uiLanguage, 'testMode')}
          </Button>
        </div>

        {/* Progress & Settings */}
        <div className="grid grid-cols-2 gap-3">
          <button onClick={onOpenProgress} className="min-h-12 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-md">
            <span className="flex items-center justify-center gap-2"><Trophy className="h-4 w-4 text-amber-500" /> {getHoraUiText(uiLanguage, 'progress')}</span>
          </button>
          <button onClick={onOpenSettings} className="min-h-12 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-md">
            <span className="flex items-center justify-center gap-2"><Settings2 className="h-4 w-4 text-slate-500" /> {getHoraUiText(uiLanguage, 'settings')}</span>
          </button>
        </div>

        <Card className="rounded-[24px] border-0 bg-white/80 shadow-md backdrop-blur">
          <CardContent className="flex items-center gap-3 p-4 text-sm font-medium text-slate-700">
            <Languages className="h-4 w-4 text-emerald-500" />
            <span>{getHoraUiText(uiLanguage, 'testModeHint')}</span>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

