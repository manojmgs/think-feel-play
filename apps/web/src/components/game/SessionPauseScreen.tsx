import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface SessionPauseScreenProps {
  childName: string;
  onUpgrade: () => void;
}

export function SessionPauseScreen({ childName, onUpgrade }: SessionPauseScreenProps) {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <p className="mb-4 text-2xl font-semibold text-foreground">{t('game.sessionPause.greeting', { name: childName })}</p>
      <p className="mb-6 max-w-md text-muted-foreground">{t('game.sessionPause.usedPlaytime')}</p>
      <Button type="button" onClick={onUpgrade} className="px-6 py-3">
        {t('game.sessionPause.seeUpgrade')}
      </Button>
    </div>
  );
}

