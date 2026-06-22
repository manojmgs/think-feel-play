/**
 * ParentSetup - Parent Dashboard Setup (One-Time) (FTUE Screen 5)
 *
 * Thin composition shell: resolves copy + theme, wires the parent-setup
 * state hook into the presentational view. Pure logic lives in
 * ./parentSetup/parentSetup.domain.ts; styling lives in parentSetupTheme.ts.
 */

import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/modules/kid-theme';
import { getFtueComplianceCopy } from './ftueComplianceCopy';
import { type ParentSettings, resolveDisplayChildName } from './parentSetup/parentSetup.domain';
import { getParentSetupTheme } from './parentSetup/parentSetupTheme';
import { useParentSetup } from './parentSetup/useParentSetup';
import { ParentSetupView } from './parentSetup/ParentSetupView';

export type { ParentSettings } from './parentSetup/parentSetup.domain';

interface ParentSetupProps {
  childName: string;
  onComplete: (settings: ParentSettings) => void;
  onSkip: () => void;
  onBack?: () => void;
  initialEmail?: string;
}

export function ParentSetup({ childName, onComplete, onSkip, onBack, initialEmail }: ParentSetupProps) {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const copy = getFtueComplianceCopy(language).parentSetup;
  const setupTheme = getParentSetupTheme(theme === 'cyber');
  const displayChildName = resolveDisplayChildName(childName, language);
  const { settings, updateSettings, complete, skip } = useParentSetup(onComplete, onSkip, initialEmail);

  return (
    <ParentSetupView
      t={t}
      copy={copy}
      theme={setupTheme}
      settings={settings}
      displayChildName={displayChildName}
      onUpdate={updateSettings}
      onComplete={complete}
      onSkip={skip}
      onBack={onBack}
    />
  );
}

export default ParentSetup;
