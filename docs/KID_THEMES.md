# Kid Themes System

## Overview

pequeMente uses a **child psychology-based theme system** with 5 themes designed for each age band. Themes auto-select based on the child's age but can be manually changed using the floating theme switcher.

## The 5 Themes

| Theme | Ages | Emoji | Psychology Basis |
|-------|------|-------|------------------|
| **Candy Land** | 3-5 | 🌈 | Warm, safe, large touch targets, familiar characters |
| **Adventure Island** | 5-7 | 🏝️ | Story-driven, nature themes, exploration |
| **Space Quest** | 8-10 | 🚀 | Cool factor, science, growing independence |
| **Neon City** | 11-13 | ⚡ | Social identity, edgy but safe, customization |
| **Cyber Core** | 14-17 | 🎮 | Mature aesthetics, gaming culture, minimal |

## Child Psychology Principles

### Ages 3-5 (Candy Land)
- **High contrast colors** - Easy to see and distinguish
- **Large touch targets** (64px min) - Accommodates developing motor skills
- **Warm colors** (pink, yellow) - Creates sense of safety
- **Bouncy animations** - Delightful feedback
- **Simple shapes** - Familiar and comforting

### Ages 5-7 (Adventure Island)
- **Nature themes** - Connection to real world
- **Exploration narrative** - Supports curiosity development
- **Achievement celebrations** - Reinforces learning
- **Moderate complexity** - Growing cognitive abilities
- **Story-driven UI** - Maintains engagement

### Ages 8-10 (Space Quest)
- **"Cool" factor** - Important at this age for engagement
- **Science themes** - Appeals to growing intellectual curiosity
- **Dark backgrounds** - Feels more grown-up
- **Tech aesthetics** - Modern, aspirational
- **Reduced animation** - Respects growing sophistication

### Ages 11-13 (Neon City)
- **Edgy but safe** - Pre-teen desire for maturity
- **Customization** - Identity exploration
- **Social elements** - Peer importance
- **Neon/cyberpunk** - Current trends
- **Minimal guidance** - Growing independence

### Ages 14-17 (Cyber Core)
- **Mature, minimal** - Respects teen sophistication
- **Gaming aesthetic** - Cultural relevance
- **Gold accents** - Premium feel, achievement
- **No "childish" elements** - Appropriate for age
- **Efficient UI** - Teens prefer speed over flashiness

## Technical Implementation

### Files
- `src/config/kidThemes.ts` - Theme definitions and helpers
- `src/config/ageBands.ts` - Age band definitions (single source of truth)
- `src/styles/kidThemes.css` - CSS variables and utilities
- `src/components/theme/ThemeSwitcherFloat.tsx` - Floating theme selector

### Usage

```tsx
// The theme switcher is automatically included in App.tsx
// It appears as a floating button in the bottom-left corner

// To get current theme in a component:
import { useTheme } from '@/contexts/ThemeContext';
import { getThemeForAgeBand, THEMES } from '@/config/kidThemes';

function MyComponent() {
  const { ageGroup } = useTheme();
  const theme = getThemeForAgeBand(ageGroup);
  
  return (
    <div style={{ background: theme.colors.background }}>
      {theme.mascot.emoji} {theme.mascot.greeting}
    </div>
  );
}
```

### CSS Variables

All themes set CSS variables that can be used anywhere:

```css
/* Colors */
var(--theme-primary)
var(--theme-secondary)
var(--theme-accent)
var(--theme-background)
var(--theme-surface)
var(--theme-text)
var(--theme-text-muted)
var(--theme-success)
var(--theme-warning)
var(--theme-error)
var(--theme-gradient)

/* Typography */
var(--theme-font-family)
var(--theme-body-size)
var(--theme-heading-size)
var(--theme-button-size)

/* Layout */
var(--theme-border-radius)
var(--theme-button-height)
var(--theme-touch-target)
var(--theme-spacing)
var(--theme-card-padding)

/* Animation */
var(--theme-animation-duration)
var(--theme-animation-easing)
```

### Theme Utility Classes

```css
.theme-bg-gradient    /* Background with theme gradient */
.theme-text-primary   /* Text in primary color */
.theme-button         /* Styled button */
.theme-card           /* Styled card */
.theme-glow           /* Glow effect */
.theme-animate-bounce-in   /* Bouncy entrance */
.theme-animate-wiggle      /* Attention wiggle */
.theme-animate-float       /* Floating mascot */
```

## Mobile-First Design

All themes are designed mobile-first with:
- Touch targets meeting WCAG 2.1 guidelines
- Safe area insets for notched phones
- Responsive font sizes
- Appropriate spacing for finger navigation

## Theme Switching

Users can change themes via:
1. **Floating button** - Bottom-left corner of screen
2. **Age-appropriate suggestions** - Themes for nearby age bands are suggested
3. **All themes available** - No hard restrictions (respects user choice)
4. **Persistent storage** - Choice saved in localStorage

## Mascots

Each theme has a mascot that provides friendly greetings:

| Theme | Mascot | Greeting |
|-------|--------|----------|
| Candy Land | 🐰 Bunny | "Let's play!" |
| Adventure Island | 🦊 Fox | "Ready for adventure?" |
| Space Quest | 🤖 Robo | "Mission briefing ready!" |
| Neon City | 🐱 Neko | "What's up?" |
| Cyber Core | 🦅 Phoenix | "Ready to level up?" |

## Future Enhancements

- [ ] Sound theme packs
- [ ] Seasonal variations
- [ ] Custom color picker for Cyber Core
- [ ] Animated backgrounds
- [ ] Mascot animations

