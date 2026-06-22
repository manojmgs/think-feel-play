/**
 * useModuleAccessibility — Accessibility helper hook for modules.
 *
 * Provides:
 *   - Screen reader announcements
 *   - Focus management helpers
 *   - ARIA live region management
 *   - High contrast detection
 *   - Keyboard navigation helpers
 *
 * @example
 * function MyGame() {
 *   const a11y = useModuleAccessibility();
 *
 *   const handleAnswer = () => {
 *     a11y.announce('Great thinking! Moving to next question.');
 *   };
 * }
 */

import { useCallback, useRef } from 'react';

export interface UseModuleAccessibilityReturn {
  /** Announce text to screen readers via aria-live region. */
  announce: (message: string, priority?: 'polite' | 'assertive') => void;
  /** Move focus to a specific element. */
  focusElement: (ref: React.RefObject<HTMLElement | null>) => void;
  /** Whether high contrast mode is active. */
  readonly prefersHighContrast: boolean;
  /** Whether user prefers reduced motion. */
  readonly prefersReducedMotion: boolean;
  /** Create props for an accessible button (includes aria attributes). */
  buttonProps: (label: string, disabled?: boolean) => Record<string, unknown>;
}

export function useModuleAccessibility(): UseModuleAccessibilityReturn {
  const announceRef = useRef<HTMLDivElement | null>(null);

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    // Use native aria-live announcement
    const el = document.getElementById('pm-a11y-announcer');
    if (el) {
      el.setAttribute('aria-live', priority);
      el.textContent = '';
      // Small delay for screen reader to pick up change
      requestAnimationFrame(() => {
        el.textContent = message;
      });
    }
  }, []);

  const focusElement = useCallback((ref: React.RefObject<HTMLElement | null>) => {
    requestAnimationFrame(() => {
      ref.current?.focus();
    });
  }, []);

  const prefersHighContrast = typeof window !== 'undefined'
    ? window.matchMedia('(forced-colors: active)').matches
    : false;

  const prefersReducedMotion = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const buttonProps = useCallback((label: string, disabled: boolean = false) => ({
    role: 'button',
    'aria-label': label,
    'aria-disabled': disabled,
    tabIndex: disabled ? -1 : 0,
  }), []);

  return {
    announce,
    focusElement,
    prefersHighContrast,
    prefersReducedMotion,
    buttonProps,
  };
}
