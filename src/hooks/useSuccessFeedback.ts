import { useState, useCallback, useRef } from 'react';
import { useSoundEffects } from './useSoundEffects';
import { useLanguage } from '@/contexts/LanguageContext';

export type FeedbackType = 'correct_subtle' | 'correct_streak' | 'mastery' | 'incorrect';

interface FeedbackState {
  type: FeedbackType;
  message?: string;
  isVisible: boolean;
  position?: { x: number; y: number }; // For positioning sparkles/glow
}

interface TriggerOptions {
  streak?: number;
  isNewSkill?: boolean;
  position?: { x: number; y: number }; // Client coordinates or relative
  key?: string; // e.g., translation key suffix override
  showMessage?: boolean; // explicit flag to allow showing messages in special cases
}

export const useSuccessFeedback = () => {
    const [feedback, setFeedback] = useState<FeedbackState | null>(null);
    const { playCorrect, playMagic, playVictory } = useSoundEffects();
    const { t } = useLanguage();
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const clearFeedback = useCallback(() => {
        setFeedback(null);
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    const triggerFeedback = useCallback((type: FeedbackType, options: TriggerOptions = {}) => {
        // Clear potential pending clearing
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        let message = '';
        let autoHideDuration = 0;

        // Visual & Audio Logic based on Matrix
        switch (type) {
            case 'correct_subtle':
                // A. Normal Correct
                // Audio: NONE (User request)
                // Visual: Subtle sparkle handled by consumer via state
                // Fix: Check if t() returns the key itself, if so, provide a fallback or ensure keys exist.
                // The issue reported was "success.correct.subtle" appearing raw.
                // This usually happens if the language file is loaded but the key is missing in THAT particular language context,
                // OR if the hook is called before language is fully ready.
                // However, since we are sure keys exist in `game.ts`, it might be an i18n initialization timing or key mismatch.
                // Let's add a safe fallback if t returns key.
                message = t('success.correct.subtle');
                if (message === 'success.correct.subtle') message = 'Good!'; // Fallback for safety
                autoHideDuration = 1500;
                break;

            case 'correct_streak':
                // B. Streak Correct (3+)
                // Audio: Celebration <= 0.5s
                 // playCorrect uses a "snap" which is short. playMagic is sparkly.
                 // Let's use playMagic for streak or a controlled short sound.
                 // "Streak" in prompt says "Very short celebratory sound"
                 // "First Time Skill" says "Short positive sound"

                // If streak >= 3, maybe we play a sound. The triggers decides type.
                playMagic();
                message = t('success.correct.streak'); // "Nice Streak!"
                autoHideDuration = 2000;
                break;

            case 'mastery':
                // C. Mastery / New Skill
                // Audio: Short positive sound
                playVictory(); // Or magic
                message = t('success.mastery'); // "New Skill!"
                autoHideDuration = 3000;
                break;

            case 'incorrect':
                // D. Incorrect
                // Audio: NONE
                // Visual: Gentle shake (handled by consumer usually, but we set state)
                // Avoid showing intrusive 'Try again' popups during gameplay for kids.
                // Only show a subtle message if debug mode is enabled or an explicit key override is passed.
                if (options.showMessage || import.meta.env.DEV) {
                    message = t('feedback.try_again'); // "Try again"
                } else {
                    message = ''; // keep empty to avoid popup while playing
                }
                autoHideDuration = 1500;
                break;
        }

        setFeedback({
            type,
            message,
            isVisible: true,
            position: options.position
        });

        if (autoHideDuration > 0) {
            timeoutRef.current = setTimeout(() => {
                setFeedback(prev => prev ? { ...prev, isVisible: false } : null);
                // Actually clearing it null might be better for cleaning up DOM
                setTimeout(() => setFeedback(null), 300); // Allow exit animation
            }, autoHideDuration);
        }

    }, [playMagic, playVictory, t]);

    return {
        feedback,
        triggerFeedback,
        clearFeedback
    };
};
