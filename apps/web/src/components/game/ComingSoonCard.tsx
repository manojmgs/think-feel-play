import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

type ComingSoonCardProps = {
  title: string;
  subtitle?: string;
  description?: string;
  onBack?: () => void;
};

export default function ComingSoonCard({ title, subtitle, description, onBack }: ComingSoonCardProps) {
  const { t } = useLanguage();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-sm">
        <div className="text-center space-y-3">
          <div className="text-4xl">🚧</div>
          <h1 className="text-2xl font-black">{title}</h1>
          {subtitle && <div className="text-muted-foreground font-medium">{subtitle}</div>}
          <p className="text-sm text-muted-foreground">
            {description || t('game.comingSoon.description')}
          </p>

          {onBack && (
            <div className="pt-2">
              <Button onClick={onBack} className="min-h-[48px] w-full">
                {t('common.back')}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
