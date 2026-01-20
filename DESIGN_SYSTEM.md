# pequeMente — Unified Design System

**Little Mind, Big Potential**

**Version:** 2.0 (Consolidated)  
**Date:** January 18, 2026  
**Status:** CANONICAL — All new code must follow this document

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Motion System](#5-motion-system)
6. [Sound & Haptics](#6-sound--haptics)
7. [Dual Theme Architecture](#7-dual-theme-architecture)
8. [Component Patterns](#8-component-patterns)
9. [Skill Tree Component](#9-skill-tree-component)
10. [Feedback System](#10-feedback-system)
11. [Contributor Checklist](#11-contributor-checklist)
12. [Anti-Patterns](#12-anti-patterns)

---

## 1. Design Philosophy

### For Children
| Principle | Description |
|-----------|-------------|
| **Game-First** | Looks like Pokémon GO / Animal Crossing quality, not EdTech |
| **Zero Friction** | No complex forms, minimal text, maximum fun |
| **Immediate Delight** | Every interaction = visual feedback + sound + animation |
| **Age-Adaptive Density** | 3-year-olds see 80% less UI than 17-year-olds |

### For Parents
| Principle | Description |
|-----------|-------------|
| **Professional Analytics** | School-quality reporting |
| **Effortless Control** | Set once, works forever |
| **Peace of Mind** | Screen time limits, content filters, privacy controls |
| **Educational Value Proof** | See cognitive development in real-time |

### Core Promise
> Child feels like playing a **real game**  
> Parent sees **real thinking**  
> Teacher gets **real signals**

---

## 2. Color System

### 2.1 Core Palette (CSS Variables)

All colors use HSL format via CSS custom properties. **Never use raw hex codes.**

```css
:root {
  /* === BACKGROUNDS === */
  --background: 40 100% 97%;           /* Warm Cream (#FFF9F0) */
  --card: 0 0% 100%;                   /* Pure White */
  --popover: 0 0% 100%;

  /* === PRIMARY ACTIONS === */
  --primary: 15 90% 60%;               /* Warm Coral (#F5734A) */
  --primary-foreground: 0 0% 100%;     /* White text on primary */

  /* === SECONDARY ACTIONS === */
  --secondary: 200 85% 70%;            /* Soft Sky Blue (#6BB8E8) */
  --secondary-foreground: 200 80% 20%; /* Dark blue text */

  /* === ACCENT (REWARDS/HIGHLIGHTS) === */
  --accent: 170 70% 50%;               /* Bright Teal (#26B99A) */
  --accent-foreground: 0 0% 100%;

  /* === SEMANTIC COLORS === */
  --success: 140 70% 45%;              /* Soft Green (#3DAA5C) */
  --success-foreground: 0 0% 100%;
  
  --warning: 45 100% 55%;              /* Golden Yellow (#FFBF1A) */
  --warning-foreground: 30 50% 20%;
  
  --destructive: 0 75% 60%;            /* Soft Coral-Red (#E85D5D) */
  --destructive-foreground: 0 0% 100%;

  /* === MUTED/NEUTRAL === */
  --muted: 40 40% 92%;                 /* Light Cream */
  --muted-foreground: 25 20% 50%;      /* Soft Brown text */
  --foreground: 25 30% 25%;            /* Main text (NEVER pure black) */

  /* === BORDERS & INPUTS === */
  --border: 30 30% 88%;
  --input: 30 30% 88%;
  --ring: 15 90% 60%;                  /* Focus ring = primary */

  /* === PLAYER COLORS (Multiplayer) === */
  --player1: 200 85% 55%;              /* Blue */
  --player1-foreground: 0 0% 100%;
  --player2: 340 80% 60%;              /* Pink */
  --player2-foreground: 0 0% 100%;
}
```

### 2.2 Gradient System

```css
:root {
  /* === EXISTING GRADIENTS === */
  --gradient-fun: linear-gradient(135deg, hsl(320, 90%, 70%), hsl(15, 90%, 60%));
  --gradient-calm: linear-gradient(135deg, hsl(190, 80%, 60%), hsl(140, 70%, 50%));
  --gradient-hero: linear-gradient(to bottom right, #fdfbf7, #fff0f5);

  /* === THEME-SPECIFIC GRADIENTS === */
  --gradient-island-bg: linear-gradient(180deg, 
    hsl(200, 80%, 85%) 0%,      /* Light sky */
    hsl(170, 60%, 80%) 50%,     /* Teal mist */
    hsl(40, 80%, 90%) 100%      /* Warm sand */
  );
  
  --gradient-cyber-bg: linear-gradient(180deg,
    hsl(240, 30%, 12%) 0%,      /* Deep purple-black */
    hsl(260, 40%, 18%) 50%,     /* Dark violet */
    hsl(220, 50%, 15%) 100%     /* Navy */
  );

  --gradient-island-card: linear-gradient(135deg,
    hsl(0, 0%, 100%) 0%,
    hsl(40, 60%, 98%) 100%
  );

  --gradient-cyber-card: linear-gradient(135deg,
    hsla(260, 40%, 25%, 0.8) 0%,
    hsla(240, 35%, 20%, 0.9) 100%
  );
}
```

### 2.3 Usage in Tailwind

```tsx
// ✅ CORRECT: Use semantic tokens
<button className="bg-primary text-primary-foreground">
<div className="bg-gradient-fun">

// ❌ WRONG: Raw hex or default Tailwind
<button className="bg-orange-500">
<div className="bg-[#F5734A]">
```

---

## 3. Typography

### 3.1 Font Families

```css
:root {
  /* Primary: Rounded, friendly, highly legible */
  font-family: 'Nunito', sans-serif;
}

/* Language-specific overrides */
.font-arabic { font-family: 'Tajawal', sans-serif !important; }
.font-hindi { font-family: 'Hind', sans-serif !important; }
```

### 3.2 Kid-Friendly Font Sizes

| Token | Size | Line Height | Use Case |
|-------|------|-------------|----------|
| `text-kid-sm` | 1.125rem (18px) | 1.5 | Secondary text, captions |
| `text-kid-base` | 1.25rem (20px) | 1.5 | Body text for children |
| `text-kid-lg` | 1.5rem (24px) | 1.4 | Important instructions |
| `text-kid-xl` | 2rem (32px) | 1.3 | Card titles, game headers |
| `text-kid-2xl` | 2.5rem (40px) | 1.2 | Screen titles |
| `text-kid-3xl` | 3rem (48px) | 1.1 | Hero numbers, scores |
| `text-kid-4xl` | 4rem (64px) | 1.1 | Celebration numbers |

### 3.3 Text Rules

- **Never use pure black** (`#000`). Use `--foreground` (soft brown)
- **Minimum 16px** for any readable text
- **Bold weights** (600-800) for headings, game elements
- **Maximum line length**: 45 characters for children ages 3-7

---

## 4. Spacing & Layout

### 4.1 Touch Targets

| Element | Minimum Size | Notes |
|---------|--------------|-------|
| Buttons | 48×48px | Physical ~9mm |
| Game tiles | 64×64px | Ages 3-7 |
| Nav icons | 44×44px | Bottom navigation |

### 4.2 Border Radius

```css
:root {
  --radius: 1.25rem;  /* 20px - Base radius */
}

/* Computed values */
--radius-lg: 1.25rem;           /* Cards, modals */
--radius-md: calc(1.25rem - 2px); /* Buttons */
--radius-sm: calc(1.25rem - 4px); /* Inputs */
--radius-3xl: 1.5rem;           /* Large cards */
--radius-4xl: 2rem;             /* Game cards */
```

### 4.3 Spacing Scale

Use Tailwind's default scale with preference for larger values:
- **p-4 / p-6 / p-8** for card padding
- **gap-4 / gap-6** for grid/flex gaps
- **my-6 / my-8** for section separation

### 4.4 Safe Areas

```css
.safe-area-inset {
  padding-bottom: env(safe-area-inset-bottom, 16px);
}
```

### 4.5 Viewport Rules

```html
<!-- Disable pinch-to-zoom for native app feel -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
```

---

## 5. Motion System

### 5.1 Duration Tokens

| Token | Duration | Easing | Use Case |
|-------|----------|--------|----------|
| `micro` | 120–180ms | ease-out | Tap feedback, hover states |
| `standard` | 240–320ms | ease-in-out | Card transitions, modals |
| `celebration` | 600–900ms | cubic-bezier(0.22, 1, 0.36, 1) | Success animations |

### 5.2 Standard Easing

```css
--ease-bounce: cubic-bezier(0.22, 1, 0.36, 1);
--ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
```

### 5.3 Keyframe Library

```css
/* Already implemented in tailwind.config.ts / index.css */
@keyframes bounce-soft { /* 2s infinite */ }
@keyframes scale-pop { /* 0.4s forwards */ }
@keyframes bounce-value { /* 0.3s ease-out */ }
@keyframes float { /* 3s infinite */ }
@keyframes wiggle { /* 0.5s ease-in-out */ }
@keyframes confetti-pop { /* 0.6s forwards */ }
@keyframes slide-up { /* 0.5s forwards */ }
@keyframes glow-pulse { /* 2s infinite */ }
```

### 5.4 Tailwind Animation Classes

```tsx
// Available animation utilities
className="animate-bounce-soft"    // Gentle vertical bounce
className="animate-scale-pop"      // Pop-in entrance
className="animate-float"          // Floating effect
className="animate-pulse-subtle"   // Subtle opacity pulse
className="animate-shimmer"        // Loading shimmer
```

### 5.5 Reduced Motion

**MANDATORY:** All animations must respect user preference.

```css
@media (prefers-reduced-motion: reduce) {
  .animate-*, [class*="animate-"] {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 6. Sound & Haptics

### 6.1 Default Behavior

| Feature | Default State | Reason |
|---------|---------------|--------|
| **Sound** | OFF | Respect classroom/quiet environments |
| **Haptics** | ON | Non-disruptive feedback |
| **Music** | OFF | Ambient loop available, -18 LUFS |

### 6.2 `useDeviceFeedback()` Hook

Consolidated hook combining sound and haptics:

```typescript
// src/hooks/useDeviceFeedback.ts
interface DeviceFeedbackOptions {
  soundEnabled?: boolean;  // default: false
  hapticsEnabled?: boolean; // default: true
}

interface DeviceFeedbackReturn {
  // Sound controls
  playSuccess: () => void;
  playError: () => void;
  playClick: () => void;
  playMagic: () => void;
  
  // Haptic controls
  hapticSuccess: () => void;   // Light double-tap
  hapticError: () => void;     // Single soft pulse
  hapticClick: () => void;     // Micro tap
  
  // Combined (respects both settings)
  feedbackSuccess: () => void;
  feedbackError: () => void;
  feedbackClick: () => void;
  
  // State
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  setHapticsEnabled: (v: boolean) => void;
}

export function useDeviceFeedback(options?: DeviceFeedbackOptions): DeviceFeedbackReturn;
```

### 6.3 Haptic Patterns

| Event | Pattern | Capacitor API |
|-------|---------|---------------|
| Success | Light double-tap | `Haptics.notification({ type: 'SUCCESS' })` |
| Error/Reflection | Single soft pulse | `Haptics.notification({ type: 'WARNING' })` |
| Click/Tap | Micro vibration | `Haptics.impact({ style: 'LIGHT' })` |
| Block placement | Medium impact | `Haptics.impact({ style: 'MEDIUM' })` |

### 6.4 Sound Assets

```typescript
const sounds = {
  snap: 'plastic-like snap for connections',
  pop: 'bubble pop for selections',
  magic: 'sparkle for rewards',
  victory: 'chimes for level completion',
  wrong: 'subtle soft error (low volume)',
};
```

---

## 7. Dual Theme Architecture

### 7.1 Theme Overview

| Theme | Age Range | Visual Style | Key Features |
|-------|-----------|--------------|--------------|
| **Thinking Island** | 3–9 | Soft, rounded, mascot-led | Large targets, minimal text |
| **Cyber Core** | 10–17 | Glassmorphism, neon, dense | Fast transitions, data-rich |

### 7.2 CSS Theme Classes

```css
/* Theme A: Thinking Island (Ages 3-9) */
.theme-island {
  --theme-bg: var(--gradient-island-bg);
  --theme-card-bg: var(--gradient-island-card);
  --theme-card-radius: 1.5rem;
  --theme-shadow: 0 8px 32px -8px hsl(var(--primary) / 0.2);
  --theme-text-size: 1.5rem;
  --theme-touch-target: 64px;
  --theme-ui-density: 0.6; /* 60% of elements shown */
}

/* Theme B: Cyber Core (Ages 10-17) */
.theme-cyber {
  --theme-bg: var(--gradient-cyber-bg);
  --theme-card-bg: var(--gradient-cyber-card);
  --theme-card-radius: 0.75rem;
  --theme-shadow: 0 4px 20px hsl(260, 80%, 50%, 0.3);
  --theme-text-size: 1rem;
  --theme-touch-target: 44px;
  --theme-ui-density: 1.0; /* All elements shown */
  
  /* Neon accent overrides */
  --accent: 280 100% 65%;  /* Neon purple */
  --primary: 180 100% 50%; /* Cyan */
}
```

### 7.3 Theme Context

```typescript
// src/contexts/ThemeContext.tsx
type AgeGroup = '3-5' | '6-9' | '10-13' | '14-17';
type ThemeName = 'island' | 'cyber';

interface ThemeContextValue {
  ageGroup: AgeGroup;
  theme: ThemeName;           // Derived from ageGroup
  setAgeGroup: (age: AgeGroup) => void;
  overrideTheme: (theme: ThemeName | null) => void; // Parent override
}
```

### 7.4 Auto-Switch Logic

```typescript
function getThemeFromAge(ageGroup: AgeGroup): ThemeName {
  switch (ageGroup) {
    case '3-5':
    case '6-9':
      return 'island';
    case '10-13':
    case '14-17':
      return 'cyber';
  }
}
```

### 7.5 Age-Based Avatar Mapping

| Age Range | Avatar Style | Character |
|-----------|--------------|-----------|
| 3-5 | Cartoon | 🐰 Bunny |
| 5-7 | Adventure | 🧒 Kid Explorer |
| 8-10 | Smart | 🎒 Explorer |
| 11-13 | Tech | 🤖 Genius |
| 14-17 | Strategic | 🧠 Mind |

---

## 8. Component Patterns

### 8.1 Button Variants

Extend the existing `button.tsx` using CVA:

```typescript
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-bold transition-all touch-manipulation",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border-2 border-input bg-background hover:bg-accent",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        game: "bg-gradient-fun text-white shadow-kid hover:scale-105 active:scale-95",
        "game-secondary": "bg-gradient-calm text-white shadow-kid",
      },
      size: {
        default: "h-10 px-4 py-2 text-sm rounded-md",
        sm: "h-9 px-3 text-sm rounded-md",
        lg: "h-12 px-8 text-lg rounded-lg",
        kid: "h-14 px-6 text-kid-base rounded-2xl min-w-[120px]",
        "kid-lg": "h-16 px-8 text-kid-lg rounded-3xl min-w-[160px]",
        icon: "h-10 w-10 rounded-full",
      },
    },
  }
);
```

### 8.2 Game Card Pattern

```tsx
// Standard game card structure
<div className="game-card">
  {/* Already styled in index.css */}
  <div className="card-glow">
    {/* Content with hover glow effect */}
  </div>
</div>

// CSS class (already exists):
.game-card {
  @apply bg-card rounded-3xl shadow-xl border-4 border-border p-6 md:p-8;
  box-shadow: 0 8px 32px -8px hsl(var(--primary) / 0.2);
}
```

### 8.3 Answer Button Pattern

```tsx
// For quiz/game answer options
<button className="answer-btn">
  {/* Styled in index.css */}
</button>

// CSS:
.answer-btn {
  @apply w-full py-5 px-6 text-xl font-bold rounded-2xl;
  @apply border-4 hover:scale-105 active:scale-95;
  @apply focus:outline-none focus:ring-4 focus:ring-primary/30;
}
```

### 8.4 Player Badge Pattern

```tsx
<span className="player-badge player1">Player 1</span>
<span className="player-badge player2">Player 2</span>
```

### 8.5 Rainbow Border Pattern

```css
.rainbow-border {
  position: relative;
  background: linear-gradient(hsl(var(--card)), hsl(var(--card))) padding-box,
              linear-gradient(135deg, 
                hsl(15, 90%, 60%), 
                hsl(340, 80%, 60%), 
                hsl(200, 85%, 70%), 
                hsl(170, 70%, 50%)) border-box;
  border: 4px solid transparent;
  border-radius: 1.5rem;
}
```

---

## 9. Skill Tree Component

### 9.1 Single Adaptive Component

```typescript
// src/components/game/SkillTree.tsx

interface SkillNode {
  id: string;
  name: string;
  icon: string;
  prerequisites: string[];
  mastery: number; // 0-100
  unlocked: boolean;
}

interface SkillTreeProps {
  ageGroup: '3-5' | '6-9' | '10-13' | '14-17';
  skills: SkillNode[];
  onSkillSelect: (skillId: string) => void;
  currentProgress: Record<string, number>;
}

export function SkillTree({ ageGroup, skills, ...props }: SkillTreeProps) {
  // Internal branching based on ageGroup
  switch (ageGroup) {
    case '3-5':
      return <PathOfLights skills={skills} {...props} />;
    case '6-9':
      return <IslandBridges skills={skills} {...props} />;
    case '10-13':
      return <NodeConstellations skills={skills} {...props} />;
    case '14-17':
      return <CyberSkillGraph skills={skills} {...props} />;
  }
}
```

### 9.2 Age-Specific Metaphors

| Age | Metaphor | Structure | Interaction |
|-----|----------|-----------|-------------|
| **3-5** | Path of Lights | Linear stepping stones | Single tap, no branching |
| **6-9** | Island Bridges | Soft branching (2 max) | Stars show mastery |
| **10-13** | Node Constellations | Connected constellation | Long-press for preview |
| **14-17** | Cyber Skill Graph | Tech dependency graph | Explicit unlock rules |

### 9.3 Visual Representations

```
// 3-5: Path of Lights
(Home) ● — ✨ — ✨ — ⭐ (Goal)
- Linear, no branching
- One tap = one action
- Lock icon replaced with dim glow

// 6-9: Island Bridges
🏠 → 🌉 → 🏝️ → 🌉 → 🏰
- Soft branching (2 choices max)
- Stars show mastery, not scores

// 10-13: Node Constellations
   ●──●
  ╱    ╲
 ●      ●
  ╲    ╱
   ●──●
- Prerequisites visible
- Hover/long-press for skill preview

// 14-17: Cyber Skill Graph
[Algo]──▶[Optimization]
   │          │
   ▼          ▼
[Logic]──▶[Strategy]
- Unlock rules explicit
- Efficiency badges, no confetti
```

---

## 10. Feedback System

### 10.1 Informational, Not Evaluative

| ❌ Avoid | ✅ Use Instead |
|----------|----------------|
| "Great job!" | "You noticed the pattern!" |
| "Wrong!" | "Let's explore what happened" |
| "Try again" | "What might we do differently?" |
| "You failed" | "That path led to the mountain" |

### 10.2 Feedback Overlay Structure

```
┌──────────────────────────┐
│ 🎉 Nice thinking!        │  ← Informational title
│                          │
│ You tried 2 strategies   │  ← What they DID
│ and picked the faster!   │
│                          │
│ ⭐ Skill Gained: Planning │  ← Skill demonstrated
│                          │
│ [Continue]               │
└──────────────────────────┘
```

### 10.3 Color Rules for Feedback

- **No red flashes** for errors
- Use **amber/warm tones** for reflection moments
- Use **emerald/teal** for successful discoveries
- **Confetti sparingly** — only for milestone achievements

### 10.4 Dinner Table Prompts™

Research-backed conversation starters for parents, delivered via:
- Parent Dashboard Card
- Weekly Email (Optional)
- PDF Export

#### Age-Tagged Copy Examples

**Ages 3-5:**
> "Today your child practiced **waiting and choosing**. Ask: *Which choice felt easier?*"

**Ages 6-9:**
> "They tried more than one solution today. Ask: *What made you change your plan?*"

**Ages 10-13:**
> "They compared options before deciding. Ask: *How did you rule out the slower idea?*"

**Ages 14-17:**
> "They optimized their approach. Ask: *What trade-off did you accept and why?*"

**Tone Rules:** observational, curiosity-driven, never evaluative.

---

## 11. Contributor Checklist

Before submitting any UI code, verify:

### Colors & Styling
- [ ] Uses `hsl(var(--*))` tokens only (no raw hex)
- [ ] No default Tailwind colors for core UI (`bg-blue-500` ❌)
- [ ] Text never uses pure black (`text-black` ❌)

### Accessibility
- [ ] Touch targets ≥ 48px (use `min-h-[48px] min-w-[48px]`)
- [ ] Uses `text-kid-*` sizes for child-facing content
- [ ] Focus states visible (`focus:ring-*`)
- [ ] `@media (prefers-reduced-motion)` respected

### Components
- [ ] New components extend existing patterns (Button, Card, etc.)
- [ ] Game components use `.game-card` base class
- [ ] Animations use existing keyframes from tailwind.config.ts

### Feedback
- [ ] Uses `useDeviceFeedback()` for sound/haptics
- [ ] Feedback language is informational, not evaluative
- [ ] No harsh red error states

### Theme Compatibility
- [ ] Works with both `.theme-island` and `.theme-cyber`
- [ ] Uses CSS custom properties for theme-aware values

### Mobile & Capacitor
- [ ] Tested on mobile viewport
- [ ] Safe area insets applied where needed
- [ ] Deep linking considered for shareable content

---

## 12. Anti-Patterns

### ❌ Never Do This

```tsx
// Raw hex colors
<div style={{ backgroundColor: '#F5734A' }}>

// Default Tailwind colors
<button className="bg-red-500 text-white">

// Pure black text
<p className="text-black">

// Small touch targets
<button className="h-6 w-6">

// Hardcoded animations without reduced-motion
<div className="animate-spin">

// Evaluative feedback
<h2>Wrong! Try again.</h2>

// Fixed pixel sizes for text
<p style={{ fontSize: '14px' }}>
```

### ✅ Always Do This

```tsx
// Semantic color tokens
<div className="bg-primary">

// HSL with CSS variable
<div style={{ backgroundColor: 'hsl(var(--primary))' }}>

// Soft foreground
<p className="text-foreground">

// Large touch targets
<button className="h-12 w-12 min-h-[48px]">

// Respect motion preferences (built into our classes)
<div className="animate-bounce-soft">

// Informational feedback
<h2>You found a different path!</h2>

// Kid-friendly text sizes
<p className="text-kid-base">
```

---

## 13. Game Categories (Curriculum Engine)

### 13.1 Algorithmic Adventures (Early DSA)
Focus: Steps, Sequences, Recursion, Optimization

| Game | Skills | Concepts |
|------|--------|----------|
| Santa's Delivery | Graph theory, Pathfinding | Travelling Salesman Problem |
| Tower of Hanoi | Recursion, Stack behavior | Sequential logic |
| Tic-Tac-Toe Pro | Game theory, Prediction | Minimax intuition |

### 13.2 Logic & Math Lab
Focus: Deduction, Patterns, Probability

| Game | Skills | Concepts |
|------|--------|----------|
| Logic Detectives | Deductive reasoning | Boolean logic |
| Sudoku | Constraints | Pattern recognition |
| Probability Playground | Chance vs. certainty | Dice/Spinner games |

### 13.3 Critical Thinking & EQ
Focus: Perspective Taking, Emotional Intelligence

| Game | Skills | Concepts |
|------|--------|----------|
| Think & Feel | Empathy | Social scenarios |
| Perspective Puzzles | Spatial reasoning | Mental rotation |

### 13.4 Good Habits (Life OS)
Focus: Executive Function in real life

- Weekly shifting goals (Deep Work, Hydration, Reading)
- Habit tracker with badge rewards

---

## 14. File Reference

### Core System Files
| File | Purpose | Status |
|------|---------|--------|
| `src/index.css` | CSS custom properties, keyframes, component classes, theme classes | ✅ Complete |
| `tailwind.config.ts` | Extended theme tokens, animations, shadows | ✅ Complete |
| `src/components/ui/button.tsx` | Base button with CVA variants | ✅ Complete |
| `src/components/ui/card.tsx` | Base card component | ✅ Complete |
| `src/hooks/useSoundEffects.ts` | Sound effects hook (legacy) | ✅ Exists |
| `src/hooks/useDeviceFeedback.ts` | Unified sound + haptics | ✅ Complete |
| `src/contexts/ThemeContext.tsx` | Age-based theme switching | ✅ Complete |

### FTUE (First-Time User Experience) Components
| File | Purpose | Status |
|------|---------|--------|
| `src/components/ftue/SplashScreen.tsx` | Magical entry animation (2-3s) | ✅ Complete |
| `src/components/ftue/RoleSelection.tsx` | Kid/Parent/Teacher selection | ✅ Complete |
| `src/components/ftue/LanguageSelection.tsx` | Visual language picker with flags | ✅ Complete |
| `src/components/ftue/AgeSelection.tsx` | Age slider with avatar preview | ✅ Complete |
| `src/components/ftue/AvatarCreation.tsx` | Character customization | ✅ Complete |
| `src/components/ftue/ParentSetup.tsx` | Screen time, filters config | ✅ Complete |
| `src/components/ftue/TutorialIsland.tsx` | Interactive game tutorial | ✅ Complete |
| `src/components/ftue/FTUEFlow.tsx` | COPPA-compliant orchestrator | ✅ Complete |

### Privacy Compliance Components (COPPA/GDPR)
| File | Purpose | Status |
|------|---------|--------|
| `src/components/privacy/ParentVerification.tsx` | Firebase email verification | ✅ Complete |
| `src/components/privacy/PrivacyPolicy.tsx` | Plain language policy display | ✅ Complete |
| `src/components/privacy/ConsentCheckboxes.tsx` | Granular consent collection | ✅ Complete |
| `src/components/privacy/ParentDataRights.tsx` | View/Download/Delete data | ✅ Complete |

### Main App Architecture Components
| File | Purpose | Status |
|------|---------|--------|
| `src/components/home/ThinkingIslandHome.tsx` | Child's main game world | ✅ Complete |
| `src/components/home/GameLibrary.tsx` | Categorized game menu | ✅ Complete |
| `src/components/game/SkillTree.tsx` | Adaptive skill tree (4 variants) | ✅ Complete |

### Dashboard Components
| File | Purpose | Status |
|------|---------|--------|
| `src/components/dashboard/ParentDashboard.tsx` | Professional parent analytics | ✅ Complete |
| `src/components/dashboard/TeacherDashboard.tsx` | Class management (B2B) | ✅ Complete |
| `src/components/dashboard/LibraryControl.tsx` | Parent game library manager | ✅ Complete |

### Demo Pages
| File | Purpose | URL |
|------|---------|-----|
| `src/pages/SkillTreeDemo.tsx` | Skill tree component demo | `/skill-tree-demo` |
| `src/pages/FTUEDemo.tsx` | FTUE flow demo | `/ftue-demo` |
| `src/pages/AppDemo.tsx` | Main app architecture demo | `/app-demo` |
| `src/pages/PrivacyDemo.tsx` | Privacy compliance demo | `/privacy-demo` |

---

## 15. Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.2 | Jan 2026 | UX Specification v1.2 (v1 architecture) |
| 1.3 | Jan 2026 | Age-scaled skill trees, motion system, dual themes |
| 2.0 | Jan 2026 | Consolidated canonical design system |
| **2.1** | Jan 18, 2026 | **FTUE flow, Privacy compliance (COPPA/GDPR), Main app architecture, Dashboards** |

---

## Quick Reference Card

```
╔══════════════════════════════════════════════════════════════╗
║  pequeMente Design System - Quick Reference                  ║
╠══════════════════════════════════════════════════════════════╣
║  COLORS                                                      ║
║  • Primary: hsl(var(--primary))     Coral/Orange             ║
║  • Secondary: hsl(var(--secondary)) Sky Blue                 ║
║  • Accent: hsl(var(--accent))       Bright Teal              ║
║  • Text: hsl(var(--foreground))     Soft Brown (never black) ║
╠══════════════════════════════════════════════════════════════╣
║  TYPOGRAPHY                                                  ║
║  • Font: Nunito (Arabic: Tajawal, Hindi: Hind)               ║
║  • Kids: text-kid-base (20px) to text-kid-4xl (64px)         ║
╠══════════════════════════════════════════════════════════════╣
║  MOTION                                                      ║
║  • Micro: 120-180ms    Standard: 240-320ms                   ║
║  • Celebration: 600-900ms                                    ║
║  • Always respect prefers-reduced-motion                     ║
╠══════════════════════════════════════════════════════════════╣
║  TOUCH                                                       ║
║  • Minimum: 48x48px    Kids (3-7): 64x64px                   ║
╠══════════════════════════════════════════════════════════════╣
║  THEMES                                                      ║
║  • Ages 3-9: .theme-island (soft, rounded)                   ║
║  • Ages 10-17: .theme-cyber (glassmorphism, neon)            ║
╠══════════════════════════════════════════════════════════════╣
║  FEEDBACK                                                    ║
║  • Sound: OFF by default    Haptics: ON by default           ║
║  • Language: Informational, not evaluative                   ║
╚═════════════════════════════════════════════════��════════════╝
```

---

**End of Design System v2.0**
