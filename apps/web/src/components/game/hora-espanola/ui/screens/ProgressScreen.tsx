import { ArrowLeft, RefreshCcw, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { HoraMastery, HoraUiLanguage } from '../../types/core';
import { getHoraUiText } from '../../i18n/uiStrings';

interface ProgressScreenProps {
  mastery: HoraMastery;
  totalAttempts: number;
  uiLanguage: HoraUiLanguage;
  onBack: () => void;
  onReset: () => void;
}

function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function ProgressScreen({ mastery, totalAttempts, uiLanguage, onBack, onReset }: ProgressScreenProps) {
  const cards = [
    { key: 'analog-read', label: getHoraUiText(uiLanguage, 'hoursMastery') },
    { key: 'analog-read-minute', label: getHoraUiText(uiLanguage, 'minutesMastery') },
    { key: 'spanish-phrase-understand', label: getHoraUiText(uiLanguage, 'languageMastery') },
  ];

  const hourAccuracy = mastery['analog-read']?.accuracy ?? 0;
  const minuteAccuracy = Math.max(mastery['analog-read']?.accuracy ?? 0, mastery['spanish-phrase-understand']?.accuracy ?? 0);
  const languageAccuracy = mastery['spanish-phrase-understand']?.accuracy ?? 0;

  const values: Record<string, number> = {
    'analog-read': hourAccuracy,
    'analog-read-minute': minuteAccuracy,
    'spanish-phrase-understand': languageAccuracy,
  };

  return (
    <div className="min-h-full bg-slate-50 px-4 py-5">
      <div className="mx-auto max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" className="rounded-full" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            {getHoraUiText(uiLanguage, 'back')}
          </Button>
          <Button variant="ghost" className="rounded-full" onClick={onReset}>
            <RefreshCcw className="h-4 w-4" />
            {getHoraUiText(uiLanguage, 'resetProgress')}
          </Button>
        </div>

        <Card className="rounded-[28px] border-0 bg-gradient-to-br from-amber-400 via-orange-400 to-pink-500 text-white shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-black">{getHoraUiText(uiLanguage, 'progressTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-semibold text-white/90">
              {totalAttempts > 0 ? getHoraUiText(uiLanguage, 'madeProgress') : getHoraUiText(uiLanguage, 'noAttemptsYet')}
            </p>
          </CardContent>
        </Card>

        {cards.map((item) => {
          const accuracy = values[item.key] ?? 0;
          return (
            <Card key={item.key} className="rounded-[24px] border-0 shadow-md">
              <CardContent className="p-4">
                <div className="mb-2 flex items-center justify-between text-sm font-bold text-slate-800">
                  <span className="flex items-center gap-2"><Star className="h-4 w-4 text-amber-500" /> {item.label}</span>
                  <span>{percent(accuracy)}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" style={{ width: `${Math.max(8, Math.round(accuracy * 100))}%` }} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

