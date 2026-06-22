/**
 * useAvatarCreation - state/composition hook for the avatar customization step.
 *
 * Owns config state, completion/confetti lifecycle, and device feedback,
 * delegating all pure transforms to avatarCreation.domain.ts.
 */

import { useCallback, useState } from 'react';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import {
  type AvatarConfig,
  type AvatarOptionKey,
  createInitialConfig,
  cycleIndex,
  getAvatarsForAge,
  isAvatarComplete,
  NAME_MAX_LENGTH,
  randomizeConfig,
} from './avatarCreation.domain';

const COMPLETE_DELAY_MS = 1500;

export interface UseAvatarCreationResult {
  config: AvatarConfig;
  avatars: readonly string[];
  showConfetti: boolean;
  canComplete: boolean;
  selectEmoji: (emoji: string) => void;
  changeName: (value: string) => void;
  cycleOption: (key: AvatarOptionKey, length: number, direction: 1 | -1) => void;
  randomize: () => void;
  complete: () => void;
}

export function useAvatarCreation(
  ageGroup: string,
  onComplete: (avatar: AvatarConfig) => void,
): UseAvatarCreationResult {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const [config, setConfig] = useState<AvatarConfig>(() => createInitialConfig(ageGroup));
  const [showConfetti, setShowConfetti] = useState(false);

  const avatars = getAvatarsForAge(ageGroup);

  const selectEmoji = useCallback((emoji: string) => {
    feedbackClick();
    setConfig(prev => ({ ...prev, emoji }));
  }, [feedbackClick]);

  const changeName = useCallback((value: string) => {
    feedbackClick();
    setConfig(prev => ({ ...prev, name: value.slice(0, NAME_MAX_LENGTH) }));
  }, [feedbackClick]);

  const cycleOption = useCallback((key: AvatarOptionKey, length: number, direction: 1 | -1) => {
    feedbackClick();
    setConfig(prev => ({ ...prev, [key]: cycleIndex(prev[key], length, direction) }));
  }, [feedbackClick]);

  const randomize = useCallback(() => {
    feedbackClick();
    setConfig(prev => randomizeConfig(prev, ageGroup));
  }, [feedbackClick, ageGroup]);

  const complete = useCallback(() => {
    if (!isAvatarComplete(config)) {
      return;
    }
    feedbackSuccess();
    setShowConfetti(true);
    window.setTimeout(() => onComplete(config), COMPLETE_DELAY_MS);
  }, [config, feedbackSuccess, onComplete]);

  return {
    config,
    avatars,
    showConfetti,
    canComplete: isAvatarComplete(config),
    selectEmoji,
    changeName,
    cycleOption,
    randomize,
    complete,
  };
}
