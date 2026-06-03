/**
 * useParentSetup - state/composition hook for the parent setup step.
 */

import { useCallback, useState } from 'react';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import {
  type ParentSettings,
  createInitialSettings,
} from './parentSetup.domain';

export interface UseParentSetupResult {
  settings: ParentSettings;
  updateSettings: <K extends keyof ParentSettings>(key: K, value: ParentSettings[K]) => void;
  complete: () => void;
  skip: () => void;
}

export function useParentSetup(
  onComplete: (settings: ParentSettings) => void,
  onSkip: () => void,
  initialEmail?: string,
): UseParentSetupResult {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const [settings, setSettings] = useState<ParentSettings>(() => createInitialSettings(initialEmail));

  const updateSettings = useCallback(
    <K extends keyof ParentSettings>(key: K, value: ParentSettings[K]) => {
      feedbackClick();
      setSettings(prev => ({ ...prev, [key]: value }));
    },
    [feedbackClick],
  );

  const complete = useCallback(() => {
    feedbackSuccess();
    onComplete(settings);
  }, [feedbackSuccess, onComplete, settings]);

  const skip = useCallback(() => {
    feedbackClick();
    onSkip();
  }, [feedbackClick, onSkip]);

  return { settings, updateSettings, complete, skip };
}
