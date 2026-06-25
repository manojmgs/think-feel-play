/**
 * useAgeDesign — Age-aware design system hook
 *
 * Returns typography, spacing, touch targets, and behaviour tokens based on
 * the child's age. Implements MODULE_BIBLE §4 cognitive limits per age band.
 *
 * Usage:
 *   const design = useAgeDesign(playerAge);
 *   <h2 className={design.titleClass}>{title}</h2>
 *   <button className={`${design.buttonClass} ${design.buttonMinHeight}`}>…</button>
 *
 * @module hooks
 */

export interface AgeDesign {
  // ── Typography (Tailwind classes) ────────────────────────────
  titleClass:    string; // Large heading
  subtitleClass: string; // Sub-heading
  bodyClass:     string; // Main reading text
  captionClass:  string; // Secondary / helper text
  labelClass:    string; // Labels, tags

  // ── Layout ───────────────────────────────────────────────────
  cardPadding:       string; // p-X tailwind class
  sectionGap:        string; // gap-X tailwind class
  buttonPadding:     string; // py-X px-X classes
  buttonMinHeight:   string; // min-h-[Xpx] class
  buttonRadius:      string; // rounded-X class
  touchTargetSize:   string; // min-w-[X] min-h-[X] classes

  // ── Emoji ────────────────────────────────────────────────────
  heroEmojiClass:   string; // Central large emoji
  inlineEmojiClass: string; // Choices / inline emoji

  // ── Behaviour (MODULE_BIBLE §4) ──────────────────────────────
  /** Max visible choices (3=age≤5, 4=age≤7, 5=age≤10, 6=age≤13, 8=age≤17) */
  maxChoices:       number;
  /** Auto-play TTS on render (mandatory for ages ≤ 7) */
  useVoiceFirst:    boolean;
  /** Show emoji decorations */
  showEmoji:        boolean;
  /** Allow freeform text input (ages 8+ only) */
  allowTextInput:   boolean;

  // ── Metadata ─────────────────────────────────────────────────
  ageBand:      '3-5' | '6-7' | '8-10' | '11-13' | '14-18';
  ageBandLabel: string;
}

/**
 * Map a player age (3–17) to age-appropriate design tokens.
 *
 * Piaget stages:
 *  Pre-operational (3-5)       → voice-first, large, emoji-heavy
 *  Pre-concrete transition (5-7) → guided, icon+text
 *  Concrete operational (8-10)  → structured, clean
 *  Formal transition (11-13)    → balanced, some abstract
 *  Formal operational (14-17)   → minimalist, teen-friendly
 */
export function useAgeDesign(age: number): AgeDesign {
  const clamped = Math.max(3, Math.min(17, age));

  if (clamped <= 5) {
    return {
      titleClass:    'text-3xl sm:text-4xl font-black tracking-tight leading-tight',
      subtitleClass: 'text-2xl sm:text-3xl font-bold',
      bodyClass:     'text-xl sm:text-2xl font-semibold leading-relaxed',
      captionClass:  'text-lg font-medium',
      labelClass:    'text-lg font-bold uppercase tracking-wide',
      cardPadding:    'p-6 sm:p-8',
      sectionGap:     'gap-5',
      buttonPadding:  'py-5 px-6',
      buttonMinHeight:'min-h-[64px]',
      buttonRadius:   'rounded-3xl',
      touchTargetSize:'min-w-[64px] min-h-[64px]',
      heroEmojiClass: 'text-[5rem] leading-none',
      inlineEmojiClass:'text-4xl',
      maxChoices:     3,
      useVoiceFirst:  true,
      showEmoji:      true,
      allowTextInput: false,
      ageBand:        '3-5',
      ageBandLabel:   'Little Learner',
    };
  }

  if (clamped <= 7) {
    return {
      titleClass:    'text-2xl sm:text-3xl font-black tracking-tight leading-tight',
      subtitleClass: 'text-xl sm:text-2xl font-bold',
      bodyClass:     'text-lg sm:text-xl font-medium leading-relaxed',
      captionClass:  'text-base font-medium',
      labelClass:    'text-sm font-bold uppercase tracking-wide',
      cardPadding:    'p-5 sm:p-7',
      sectionGap:     'gap-4',
      buttonPadding:  'py-4 px-5',
      buttonMinHeight:'min-h-[56px]',
      buttonRadius:   'rounded-2xl',
      touchTargetSize:'min-w-[56px] min-h-[56px]',
      heroEmojiClass: 'text-[4.5rem] leading-none',
      inlineEmojiClass:'text-3xl',
      maxChoices:     4,
      useVoiceFirst:  true,
      showEmoji:      true,
      allowTextInput: false,
      ageBand:        '6-7',
      ageBandLabel:   'Explorer',
    };
  }

  if (clamped <= 10) {
    return {
      titleClass:    'text-xl sm:text-2xl font-bold leading-snug',
      subtitleClass: 'text-lg sm:text-xl font-bold',
      bodyClass:     'text-base sm:text-lg font-medium leading-relaxed',
      captionClass:  'text-sm font-medium',
      labelClass:    'text-xs font-bold uppercase tracking-wide',
      cardPadding:    'p-5 sm:p-6',
      sectionGap:     'gap-3',
      buttonPadding:  'py-3 px-5',
      buttonMinHeight:'min-h-[52px]',
      buttonRadius:   'rounded-2xl',
      touchTargetSize:'min-w-[52px] min-h-[52px]',
      heroEmojiClass: 'text-[4rem] leading-none',
      inlineEmojiClass:'text-3xl',
      maxChoices:     5,
      useVoiceFirst:  false,
      showEmoji:      true,
      allowTextInput: false,
      ageBand:        '8-10',
      ageBandLabel:   'Thinker',
    };
  }

  if (clamped <= 13) {
    return {
      titleClass:    'text-xl font-bold',
      subtitleClass: 'text-base font-bold',
      bodyClass:     'text-base leading-relaxed',
      captionClass:  'text-sm text-muted-foreground',
      labelClass:    'text-xs font-semibold uppercase tracking-wider',
      cardPadding:    'p-4 sm:p-6',
      sectionGap:     'gap-3',
      buttonPadding:  'py-3 px-4',
      buttonMinHeight:'min-h-[48px]',
      buttonRadius:   'rounded-xl',
      touchTargetSize:'min-w-[48px] min-h-[48px]',
      heroEmojiClass: 'text-6xl',
      inlineEmojiClass:'text-2xl',
      maxChoices:     6,
      useVoiceFirst:  false,
      showEmoji:      true,
      allowTextInput: true,
      ageBand:        '11-13',
      ageBandLabel:   'Problem Solver',
    };
  }

  // 14-17 — minimalist, modern
  return {
    titleClass:    'text-xl font-semibold',
    subtitleClass: 'text-base font-semibold',
    bodyClass:     'text-sm leading-relaxed',
    captionClass:  'text-xs text-muted-foreground',
    labelClass:    'text-xs font-semibold uppercase tracking-wider',
    cardPadding:    'p-4 sm:p-5',
    sectionGap:     'gap-3',
    buttonPadding:  'py-2.5 px-4',
    buttonMinHeight:'min-h-[44px]',
    buttonRadius:   'rounded-xl',
    touchTargetSize:'min-w-[44px] min-h-[44px]',
    heroEmojiClass: 'text-5xl',
    inlineEmojiClass:'text-xl',
    maxChoices:     8,
    useVoiceFirst:  false,
    showEmoji:      false,
    allowTextInput: true,
    ageBand:        '14-18',
    ageBandLabel:   'Independent Thinker',
  };
}

