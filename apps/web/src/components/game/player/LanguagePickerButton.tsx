/**
 * LanguagePickerButton.tsx — DRY language-change trigger.
 * ─────────────────────────────────────────────────────────────────────────────
 * Used in both select and create modes (extracted to avoid duplication).
 * Falls back to a hint toast when no handler is provided.
 *
 * Cyclomatic Complexity : 2
 * Cognitive  Complexity : 1
 * Lines                 : ~30
 */

import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';

interface LanguagePickerButtonProps {
  readonly onPick?: () => void;
}

const LanguagePickerButton = ({ onPick }: LanguagePickerButtonProps) => {
  const { t } = useLanguage();

  const handleClick = () => {
    if (onPick) {
      onPick();
      return;
    }
    toast({
      title: '🌐',
      description: `${t('common.changeLanguage')} → Use the globe button at bottom-right`,
    });
  };

  return (
    <Button
      onClick={handleClick}
      variant="ghost"
      aria-label={t('common.changeLanguage')}
      className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
    >
      🌐 {t('common.changeLanguage')}
    </Button>
  );
};

export default LanguagePickerButton;

