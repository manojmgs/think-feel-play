/**
 * AccessControlFooter.tsx — Guest, Parent, Teacher access buttons.
 * ─────────────────────────────────────────────────────────────────────────────
 * Pure presentational: receives pre-computed flags, fires callbacks.
 * No business decisions inside. No localStorage. No role checks.
 *
 * Accessibility: buttons have descriptive labels for screen readers.
 *
 * Cyclomatic Complexity : 2
 * Cognitive  Complexity : 1
 * Lines                 : ~60
 */

import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface AccessControlFooterProps {
  readonly isInDemoMode:    boolean;
  readonly onGuestDemo:     () => void;
  readonly onParentAccess:  () => void;
  readonly onTeacherAccess: () => void;
}

const AccessControlFooter = ({
  isInDemoMode,
  onGuestDemo,
  onParentAccess,
  onTeacherAccess,
}: AccessControlFooterProps) => {
  const { t } = useLanguage();

  return (
    <div className="border-t border-border pt-4 space-y-3 mt-4">
      {/* Guest access — hidden when already in demo */}
      {!isInDemoMode && (
        <Button
          onClick={onGuestDemo}
          variant="ghost"
          aria-label="Play as guest"
          className="w-full py-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          🎮 {t('common.guestPlayer')}
        </Button>
      )}

      {/* Portal access */}
      <div className="border-t border-border pt-3 mt-3">
        <p className="text-xs text-muted-foreground mb-2">
          {isInDemoMode ? 'Try other demo modes:' : 'Are you a parent or teacher?'}
        </p>
        <div className="flex gap-2">
          <Button
            onClick={onParentAccess}
            variant="outline"
            aria-label={isInDemoMode ? 'Try demo parent view' : 'Open parent portal'}
            className="flex-1 py-3 rounded-xl border-2 text-sm hover:bg-orange-50 hover:border-orange-300"
          >
            👨‍👩‍👧 {isInDemoMode ? 'Demo Parent' : 'Parent'}
          </Button>
          <Button
            onClick={onTeacherAccess}
            variant="outline"
            aria-label={isInDemoMode ? 'Try demo teacher view' : 'Open teacher portal'}
            className="flex-1 py-3 rounded-xl border-2 text-sm hover:bg-blue-50 hover:border-blue-300"
          >
            👩‍🏫 {isInDemoMode ? 'Demo Teacher' : 'Teacher'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AccessControlFooter;

