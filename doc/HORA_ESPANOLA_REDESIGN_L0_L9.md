# 🕐 Hora Española — Full L0–L9 Redesign Specification

**Product:** Hora Española — Clock Master  
**Document Type:** UX/UI + Curriculum Redesign Spec  
**Audience:** Ages 8–15, Hindi + English UI, Spanish learning  
**Date:** April 8, 2026  
**Status:** Active Design Document  

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Design Philosophy](#2-design-philosophy)
3. [Universal Learning Cycle](#3-universal-learning-cycle)
4. [Cross-Module Design System](#4-cross-module-design-system)
5. [Level L0 – Time Concepts](#5-l0--time-concepts-️)
6. [Level L1 – Hands & Hours](#6-l1--hands--hours-)
7. [Level L2 – Half & Quarter](#7-l2--half--quarter-)
8. [Level L3 – Count by 5](#8-l3--count-by-5-️)
9. [Level L4 – Any Minute](#9-l4--any-minute-)
10. [Level L5 – Digital Time](#10-l5--digital-time-)
11. [Level L6 – Roman Clock](#11-l6--roman-clock-️)
12. [Level L7 – Seconds](#12-l7--seconds-️)
13. [Level L8 – Mixed Mastery](#13-l8--mixed-mastery-)
14. [Level L9 – Advanced Seconds](#14-l9--advanced-seconds-)
15. [Animation & Interaction Catalogue](#15-animation--interaction-catalogue)
16. [Reward & Motivation System](#16-reward--motivation-system)
17. [Accessibility & Inclusivity](#17-accessibility--inclusivity)
18. [Gap Analysis & Roadmap](#18-gap-analysis--roadmap)
19. [Future Expansions](#19-future-expansions)

---

## 1. Executive Summary

### Current State
- 10 levels (L0–L9) implemented with static question pools
- L0–L8: flat question→reflect loop (no concept intro or reinforce)  
- L9: full learning cycle (concept→evaluate→reflect→reinforce→progress)
- 348 passing tests across 13 test suites
- Celebration burst, streak flame, and progress-unlocked screens for L9 only

### Redesign Vision
Extend the L9 learning-cycle pattern to **all 10 levels**, making each one feel like an exploratory game chapter. Every level gets:
- **Concept Cards** — visual, metaphor-rich introductions
- **Evaluate Phase** — hands-on interactive challenges
- **Reflection Gate** — error-aware, growth-mindset prompts
- **Reinforce Phase** — targeted practice after mistakes
- **Progress Celebration** — celebration burst + unlocked badge

### Wow Moments
Every level introduces one signature "wow moment" that makes a child say _"Whoa, I didn't know clocks did that!"_:

| Level | Wow Moment |
|-------|-----------|
| L0 | Animated sunrise-to-sunset timeline with draggable sun |
| L1 | "Slo-mo" hour hand that visibly moves across the face |
| L2 | Clock face that splits into halves/quarters like a pie |
| L3 | "Jumping frog" that hops 5 spaces at a time around the clock |
| L4 | "Zoom lens" that magnifies individual tick marks |
| L5 | Side-by-side analog ↔ digital clock that syncs in real-time |
| L6 | Roman numerals that morph from Arabic like a magic trick |
| L7 | "Heartbeat clock" where the second hand pulses with real ticks |
| L8 | "Time detective" board where mixed clues assemble a mystery |
| L9 | Stopwatch race game with split-second timing |

---

## 2. Design Philosophy

### 2.1 Pedagogical Principles

```
🧠  DISCOVER > MEMORISE
    Children find patterns — we don't spoon-feed them.

🎮  PLAY > DRILL
    Every interaction feels like a game, not a worksheet.

💪  EFFORT > PERFECTION
    "Great effort!" beats "Correct!" in every message.

🔄  CYCLE > LINEAR
    Mistakes loop back through reflection, not dead-ends.

🌱  GROWTH > SCORE
    Children compete against their yesterday-self, not peers.
```

### 2.2 UX Rules for Kids (Ages 8–15)

| Rule | Implementation |
|------|---------------|
| **Touch targets ≥ 48px** | All buttons, options, clock hands |
| **Max 3 choices visible** | MCQ options; scroll for more |
| **1 action per screen** | One question, one concept, one celebration |
| **Consistent spatial layout** | Prompt=top, clock/interaction=middle, actions=bottom |
| **No red for wrong** | Use amber/orange tones — red triggers anxiety |
| **Audio + visual feedback** | Every tap, drag, and answer gets dual response |
| **Progress is visible** | Breadcrumb dots, streak flame, progress bar |
| **Safe retreat** | "Back" always visible; no penalty for leaving |

### 2.3 Color Language

```
Correct   → Emerald (#10b981) + star burst
Wrong     → Amber (#f59e0b) + gentle wobble + "close!" text
Streak    → Orange (#f97316) → flame animation
Mastery   → Indigo (#6366f1) → confetti burst
Concept   → Sky (#0ea5e9) → discovery sparkle
Reinforce → Yellow (#eab308) → steady glow
```

---

## 3. Universal Learning Cycle

### 3.1 State Machine (Applied to ALL Levels)

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│   CONCEPT                                                    │
│   ┌─────────┐    "I'm Ready!"    ┌───────────┐              │
│   │ Discover │ ─────────────────► │ Evaluate  │              │
│   │ Screen   │                    │ (attempt) │              │
│   └─────────┘                    └─────┬─────┘              │
│                                        │                     │
│                    ┌───────────────────┤                     │
│                    │ correct ×3        │ incorrect           │
│                    ▼ (mastery!)        ▼                     │
│              ┌──────────┐       ┌───────────┐               │
│              │ Progress  │       │ Reflect   │               │
│              │ Unlocked! │       │ (notice → │               │
│              │ 🎉🌟🏆    │       │  explain →│               │
│              └─────┬────┘       │  fix)     │               │
│                    │             └─────┬─────┘               │
│         "Next      │                   │ REFLECTION_COMPLETE │
│          Concept"  │                   ▼                     │
│                    │            ┌──────────┐                 │
│                    │            │ Reinforce │                 │
│                    │            │ (2 correct│──► Progress! 🎉│
│                    │            │  to pass) │                │
│                    │            └─────┬─────┘                │
│                    │                  │ wrong → Reflect loop │
│                    ▼                  │                      │
│              ┌──────────┐            │                      │
│              │ Next      │◄───────────┘                      │
│              │ Concept   │                                   │
│              └──────────┘                                    │
└──────────────────────────────────────────────────────────────┘
```

### 3.2 Concept Card Template

Every concept card includes:

```
┌─────────────────────────────────────────┐
│  Phase Breadcrumb  ● ○ ○ ○ ○           │
│  "Concept 2 of 4"                       │
│                                         │
│  🎯 [Title]                             │
│  [One-sentence summary]                 │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │ 🎭 ANALOGY BOX                 │    │
│  │ "Think of it like..."          │    │
│  └─────────────────────────────────┘    │
│                                         │
│  🔍 DISCOVER:                           │
│  ⭐ [Discovery point 1]                 │
│  ⭐ [Discovery point 2]                 │
│  ⭐ [Discovery point 3]                 │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │ 🎮 TRY IT:                     │    │
│  │ [Interactive demo hint]        │    │
│  └─────────────────────────────────┘    │
│                                         │
│  ╔═══════════════════════════════╗      │
│  ║     ✨ I'm Ready! ✨           ║      │
│  ╚═══════════════════════════════╝      │
└─────────────────────────────────────────┘
```

### 3.3 Reflection Prompt Template

```
┌─────────────────────────────────────────┐
│  🔍 NOTICE                              │
│  "Look at [specific thing]."            │
│                                         │
│  💡 EXPLAIN                              │
│  "When [X happens], [Y changes]."       │
│                                         │
│  🔧 FIX                                 │
│  "Try [corrective action]."             │
│                                         │
│  🎯 TRANSFER                             │
│  "Now try one more like this."          │
└─────────────────────────────────────────┘
```

---

## 4. Cross-Module Design System

### 4.1 Screen Layout Grid

```
┌─────────────────────────────────────┐
│ ← Back                    Streak 🔥 │  ← Nav bar (48px)
├─────────────────────────────────────┤
│                                     │
│         📝 Prompt Area              │  ← Text prompt (80px)
│                                     │
├─────────────────────────────────────┤
│                                     │
│                                     │
│         🕐 Interaction Zone         │  ← Clock / visual (280px)
│         (clock, timeline, etc.)     │
│                                     │
│                                     │
├─────────────────────────────────────┤
│                                     │
│         🎯 Options / Input          │  ← MCQ / drag target (140px)
│                                     │
├─────────────────────────────────────┤
│                                     │
│      ╔══════════════════╗           │
│      ║   Check Answer   ║           │  ← CTA button (56px)
│      ╚══════════════════╝           │
│                                     │
└─────────────────────────────────────┘
```

### 4.2 Component Reuse Matrix

| Component | L0 | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 | L9 |
|-----------|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| ConceptIntroScreen | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| QuestionScreen | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| HoraAnalogClock | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ReinforceScreen | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ProgressUnlockedScreen | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| CelebrationBurst | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| StreakFlame | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| HoraReflectionPanel | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ConfidenceCheck | — | — | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| DigitalClock (NEW) | — | — | — | — | — | ✅ | — | — | ✅ | — |
| RomanClockOverlay (NEW) | — | — | — | — | — | — | ✅ | — | ✅ | — |
| DayTimeline (NEW) | ✅ | — | — | — | — | — | — | — | — | — |
| PieClock (NEW) | — | — | ✅ | — | — | — | — | — | — | — |
| JumpingFrog (NEW) | — | — | — | ✅ | — | — | — | — | — | — |
| ZoomLens (NEW) | — | — | — | — | ✅ | — | — | — | — | — |
| StopwatchRace (NEW) | — | — | — | — | — | — | — | — | — | ✅ |

---

## 5. L0 – Time Concepts 🕰️

### 5.1 Concept Cards (3)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C0.1 | **What is Time?** | 🎬 "Time is like a movie — it only moves forward, never backward!" | Time flows in one direction; Clocks help us measure it; Seconds → Minutes → Hours |
| C0.2 | **Parts of the Day** | 🌅 "The sun is nature's clock — rising and setting tells us when to wake and sleep." | Morning: sun rises; Afternoon: sun highest; Evening: sun sets; Night: dark |
| C0.3 | **Before & After** | 🚂 "Events are like train cars — they follow each other in order." | Breakfast before lunch; School before playtime; Some things take longer than others |

### 5.2 Micro-Tasks (8 questions)

| # | Type | Prompt | Interaction | Wow Element |
|---|------|--------|-------------|-------------|
| Q0.1 | MCQ | "Which comes first in the day?" | 3 emoji options | Options bounce in staggered |
| Q0.2 | MCQ | "It's getting dark. What part of day?" | Day-part cards | Cards glow/dim with theme |
| Q0.3 | TIMELINE | "Drag these activities in order" | Draggable cards onto timeline | **Animated sunrise→sunset** |
| Q0.4 | MCQ | "Which takes longer: brushing teeth or sleeping?" | Illustrated cards | Size animation (small/big) |
| Q0.5 | MCQ | "How many hours do you sleep?" | Number bubbles | Bubbles float in |
| Q0.6 | TIMELINE | "Put the school day in order" | 5 activity cards | Activities stack + animate |
| Q0.7 | MCQ | "What comes after afternoon?" | Time-of-day cards | Sky gradient transitions |
| Q0.8 | MCQ | "Is 1 minute closer to a blink or a cartoon episode?" | Two extreme options | Comic comparison animation |

### 5.3 Reflection Prompts

| Error Pattern | Notice | Explain | Fix |
|--------------|--------|---------|-----|
| Sequence wrong | "Look at which activity you do first when you wake up." | "Morning always comes before afternoon, like page 1 before page 2." | "Picture your morning routine and put things in that order." |
| Duration confusion | "Think about how long you do each thing." | "Sleeping takes hours but brushing your teeth takes only minutes." | "Compare: would you get bored waiting? Yes = long. No = short." |

### 5.4 Animation: DayTimeline Component

```
┌─────────────────────────────────────────────────────┐
│         ☀️ ─────── 🌤️ ─────── 🌙                    │
│    Morning    Afternoon    Evening     Night          │
│    │            │            │           │            │
│    ▼            ▼            ▼           ▼            │
│  ┌─────┐    ┌─────┐    ┌─────┐    ┌─────┐           │
│  │ 🥣  │    │ 📚  │    │ 🏏  │    │ 😴  │           │
│  └──┬──┘    └──┬──┘    └──┬──┘    └──┬──┘           │
│     │          │          │          │               │
│     └──────────┴──────────┴──────────┘               │
│              ← drag to reorder →                     │
│                                                      │
│         Sky gradient: blue → orange → dark blue       │
└─────────────────────────────────────────────────────┘
```

---

## 6. L1 – Hands & Hours 🕐

### 6.1 Concept Cards (3)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C1.1 | **Meet the Clock Face** | 🎡 "A clock is like a Ferris wheel — numbers go in a circle, always the same order." | 12 numbers in a circle; 12 at the top; Numbers go clockwise (1→2→3…) |
| C1.2 | **The Hour Hand** | 🐢 "The short hand is the tortoise — slow and steady, pointing to the hour." | Short and thick; Moves slowly; Points to the current hour |
| C1.3 | **Reading Full Hours** | 🎯 "When the short hand points right at a number, that IS the hour!" | Look only at the short hand; At number 3 = 3 o'clock; Both hands at 12 = 12 o'clock |

### 6.2 Micro-Tasks (8 questions)

| # | Type | Prompt | Interaction | Wow Element |
|---|------|--------|-------------|-------------|
| Q1.1 | MCQ | "Which hand is the hour hand?" | Labeled options | **Slo-mo replay**: hour hand glides from 1→2 |
| Q1.2 | MCQ | "The short hand points to 5. What time?" | Clock + 3 options | Hour hand pulses at 5 |
| Q1.3 | DRAG | "Set the clock to 3 o'clock" | Drag hour hand to 3 | Hand snaps with satisfying click |
| Q1.4 | DRAG | "Set the clock to 8 o'clock" | Drag hour hand to 8 | Number 8 glows on approach |
| Q1.5 | MCQ | "Which clock shows 6 o'clock?" | 3 small clocks | Correct clock does a happy wiggle |
| Q1.6 | DRAG | "It's 12 o'clock! Set both hands." | Drag to 12 | Both hands meet → sparkle burst |
| Q1.7 | MCQ | "The short hand is between 4 and 5. What hour passed?" | 3 number options | Between-numbers highlight zone |
| Q1.8 | DRAG | "School starts at 9. Set the clock." | Drag hour hand to 9 | School bell 🔔 ring animation |

### 6.3 Reflection Prompts

| Error | Notice | Explain | Fix |
|-------|--------|---------|-----|
| hour_lagging | "Look at where the short hand is pointing." | "When it's between two numbers, the hour is the one it ALREADY passed." | "Find the number BEHIND the short hand." |
| Confused hour/minute | "There are two hands. Which one is shorter?" | "Short hand = hour. Long hand = minutes. We'll learn the long one soon!" | "Ignore the long hand for now. Just watch the short one." |

### 6.4 Animation: Slo-Mo Hour Hand

```
The first time a child enters L1, the clock plays a 3-second
animation:

  12:00  →  →  →  1:00  →  →  →  2:00  →  →  →  3:00
  
  The hour hand slides smoothly with:
  - Motion trail (gradient fade behind the hand)
  - Number labels glow sequentially as the hand passes
  - Soft "tick" sound at each hour mark
  - "Did you see that? The short hand moved to 3!" caption
```

---

## 7. L2 – Half & Quarter 🕒

### 7.1 Concept Cards (3)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C2.1 | **The Minute Hand** | 🦅 "The long hand is the eagle — tall and fast, counting minutes." | Longer and thinner; Moves faster than the hour hand; Points to minutes |
| C2.2 | **Half Past** | 🍕 "Imagine slicing the clock like a pizza — half means the long hand is at 6!" | 30 minutes = half the clock; Long hand at 6; Hour stays on the number |
| C2.3 | **Quarter Past & Quarter To** | 🥧 "Now cut that pizza into 4 slices — each slice is a quarter = 15 minutes!" | At 3 = quarter past (15 min); At 9 = quarter to (45 min); At 6 = half past (30 min) |

### 7.2 Micro-Tasks (8 questions)

| # | Type | Prompt | Interaction | Wow Element |
|---|------|--------|-------------|-------------|
| Q2.1 | MCQ | "The long hand is at 6. How many minutes?" | 3 options | **Pie-split animation**: clock divides in two |
| Q2.2 | DRAG | "Set the clock to half past 3" | Drag both hands | Pie shading fills 50% as hand reaches 6 |
| Q2.3 | MCQ | "Which means 'quarter past'?" | 3 clock images | Quarter slice highlights in the correct one |
| Q2.4 | DRAG | "Set the clock to quarter past 9" | Drag minute hand to 3 | Quarter arc animates in sky-blue |
| Q2.5 | DRAG | "Set it to quarter to 5" | Drag minute hand to 9 | Three-quarter shading fills |
| Q2.6 | MCQ | "'Son las tres y cuarto' — which clock?" | 3 clocks | Spanish phrase floats above correct clock |
| Q2.7 | DRAG | "Set to 6:30" | Both hands | The "30" label pulses at the 6 position |
| Q2.8 | MCQ | "The clock shows 4:45. How do we say this?" | Phrase options | "Quarter to 5" versus "Four forty-five" |

### 7.3 Wow Element: PieClock

```
┌───────────────────────────────────┐
│                                   │
│           ┌─────────┐             │
│          /  ░░░░░░░  \            │
│         │ ░░░ 12 ░░░ │            │
│         │ ░░░░/░░░░░ │  ← Minute hand at 3
│      9  │ ░░/░░░░░░░ │ 3         │
│         │ /░░░░░░░░░ │            │
│         │░░░░░░░░░░░ │            │
│          \ ░░░░6░░░ /             │  ← Shaded = "quarter past"
│           └─────────┘             │     (1/4 of face highlighted)
│                                   │
│  The shading grows in real-time   │
│  as the minute hand is dragged.   │
│  At 6 = half shaded               │
│  At 9 = three-quarter shaded      │
│  At 12 = full (reset)             │
└───────────────────────────────────┘
```

---

## 8. L3 – Count by 5 ⏱️

### 8.1 Concept Cards (3)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C3.1 | **The 5-Minute Secret** | 🐸 "Each number on the clock is a lily pad — the frog jumps 5 minutes between each!" | Number 1 = 5 min; Number 2 = 10 min; Number 3 = 15 min |
| C3.2 | **Counting by 5s** | 🎵 "Sing: 5, 10, 15, 20, 25, 30… like a rhythm!" | 12 numbers × 5 = 60 min; Count by 5s from the 12; The long hand counts minutes |
| C3.3 | **Reading 5-Minute Times** | 🔍 "Find the number the long hand is near, multiply by 5 — that's your minutes!" | Long hand at 4 → 4×5 = 20 min; Short hand shows the hour; Combine them: "2:20" |

### 8.2 Micro-Tasks (8 questions)

| # | Type | Prompt | Interaction | Wow Element |
|---|------|--------|-------------|-------------|
| Q3.1 | MCQ | "The minute hand is on 4. How many minutes?" | 3 options | **Frog hops**: 🐸 jumps 12→1→2→3→4 counting "5,10,15,20!" |
| Q3.2 | DRAG | "Set the clock to 2:20" | Drag to 4 position | Frog lands on 4, says "20!" |
| Q3.3 | MCQ | "7 on the clock = ___ minutes" | 3 options | Number 7 explodes into "35" |
| Q3.4 | DRAG | "Set to 5:45" | Drag to 9 position | Frog hops backwards from 12 to 9 |
| Q3.5 | MCQ | "How many minutes in one full circle?" | 30/60/100 | Circle fills with tick marks counting |
| Q3.6 | DRAG | "Set to 9:35" | Snap=5 | Numbers light up sequentially |
| Q3.7 | MCQ | "The long hand is between 6 and 7. About how many minutes?" | 30/33/35 | Highlight zone between marks |
| Q3.8 | DRAG | "Set to 7:55" | Snap=5 | Frog arrives just before 12 |

### 8.3 Wow Element: JumpingFrog

```
   12
  🐸──────► 1 (5!)
   │              │
   │              ▼
  11          2 (10!)
   │              │
   │              ▼
  10          3 (15!)
   │              │
   │              ▼
   9 ◄──── ... 4 (20!)

  The frog sprite hops clockwise between numbers.
  Each hop: frog squashes on landing + number label
  flies up with the cumulative count.
  
  Sound: "boing!" on each hop.
  At the target number: frog does a backflip + sparkles.
```

---

## 9. L4 – Any Minute 🎯

### 9.1 Concept Cards (3)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C4.1 | **Tiny Tick Marks** | 🔬 "Between each big number are 4 tiny lines — like zooming in with a magnifying glass!" | 5 spaces between each number; Each tiny line = 1 minute; 60 total tick marks around the clock |
| C4.2 | **Reading Any Minute** | 🧮 "Find the nearest big number, then count the tiny ticks forward." | At 4 + 3 ticks = 23 minutes; The hour hand sits between numbers; Combine: hour + minutes |
| C4.3 | **Between-Numbers Trick** | 🗺️ "The hour hand is like a traveler — it's always ON the road between two towns." | Short hand between 2 and 3 = still hour 2; It only becomes 3 when the long hand reaches 12; Read the hour that ALREADY passed |

### 9.2 Micro-Tasks (10 questions)

| # | Type | Prompt | Interaction |
|---|------|--------|-------------|
| Q4.1 | MCQ | "How many tiny marks between the 3 and the 4?" | Count exercise |
| Q4.2 | DRAG | "Set the clock to 2:17" | Snap=1, **zoom lens** magnifies ticks near the hand |
| Q4.3 | MCQ | "Minute hand on the 3rd tick past 7. Minutes?" | Calculate 35+3=38 |
| Q4.4 | DRAG | "Set to 10:42" | Fine-grain drag |
| Q4.5 | INPUT | "The clock shows ___:___. Type the time." | Free numeric input |
| Q4.6 | MCQ | "Hour hand between 8 and 9, long at 5. What time?" | Choose 8:25 |
| Q4.7 | DRAG | "Set to 1:03" | Leading zero challenge |
| Q4.8 | MCQ | "'Las dos y cuarenta y siete' — which clock?" | Spanish integration |
| Q4.9 | INPUT | "Type the time in digital format." | HH:MM input |
| Q4.10 | DRAG | "Set to 6:58 — almost 7 o'clock!" | Near-hour challenge |

### 9.3 Wow Element: ZoomLens

```
When the child is dragging the minute hand:

  ┌──────────────┐
  │  Normal view  │
  │    🕐         │
  │              │
  └──────┬───────┘
         │ drag near ticks
         ▼
  ┌──────────────┐
  │ ZOOM LENS 🔍 │
  │              │
  │  |  |  |●|  │  ← magnified view of 4 tick marks
  │  35 36 37 38│    with minute labels visible
  │              │
  │  "You're at  │
  │   38 min!"   │
  └──────────────┘
  
  The lens follows the finger/cursor.
  Shows ±2 ticks of context.
  Minute number updates live.
```

---

## 10. L5 – Digital Time 🔢

### 10.1 Concept Cards (3)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C5.1 | **Two Ways to Show Time** | 📱 "Analog clocks use hands. Digital clocks use numbers. Same time, two outfits!" | Analog = circle with hands; Digital = HH:MM; Both show the same time |
| C5.2 | **Leading Zeros** | 🧊 "A zero in front is like an ice cube holding a place — 09:05, not 9:5." | Hours: single digits get a 0 (09); Minutes: single digits get a 0 (05); Colon separates hours from minutes |
| C5.3 | **AM, PM, and 24-Hour** | 🌓 "AM = morning (Anti Meridiem). PM = afternoon/night (Post Meridiem). 24h mode counts past 12!" | 12-hour: 1:00 PM; 24-hour: 13:00; Midnight = 00:00 in 24h |

### 10.2 Micro-Tasks (10 questions)

| # | Type | Prompt | Interaction |
|---|------|--------|-------------|
| Q5.1 | MCQ | "This analog clock shows 3:15. Which digital display matches?" | 3 digital displays |
| Q5.2 | MATCH | "Connect each analog clock to its digital time" | **Side-by-side sync**: drag lines |
| Q5.3 | MCQ | "09:05 — is the zero important?" | Yes/No with explanation |
| Q5.4 | INPUT | "Type the digital time for this analog clock" | HH:MM input |
| Q5.5 | MCQ | "14:30 in 12-hour format is?" | 3 options |
| Q5.6 | MATCH | "Match AM/PM to the correct scene" | Morning/evening images |
| Q5.7 | MCQ | "What does 00:00 mean?" | Midnight/Noon/Error |
| Q5.8 | DRAG | "Set the analog clock to match 07:45" | Analog drag ↔ digital display |
| Q5.9 | MCQ | "Is 11:30 PM the same as 23:30?" | Yes/No |
| Q5.10 | INPUT | "Convert 3:45 PM to 24-hour format" | Numeric input |

### 10.3 Wow Element: SyncClock

```
  ┌──────────┐         ┌──────────┐
  │          │         │          │
  │   🕐    │  ◄═══►  │  03:15   │
  │  Analog  │  SYNC   │  Digital │
  │          │         │          │
  └──────────┘         └──────────┘
  
  As the child drags the analog hands,
  the digital display updates in real-time.
  
  As the child types in the digital field,
  the analog hands rotate to match.
  
  A golden thread connects the two clocks
  with particle effects flowing between them.
```

---

## 11. L6 – Roman Clock 🏛️

### 11.1 Concept Cards (3)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C6.1 | **Roman Numerals** | 🏛️ "Ancient Romans counted differently — I=1, V=5, X=10. Some fancy clocks still use their numbers!" | I=1, II=2, III=3; IV=4 (not IIII); V=5, VI=6, up to XII=12 |
| C6.2 | **The Tricky Pairs** | 🪞 "IV and VI are mirror twins! IV=4 (before 5), VI=6 (after 5). Same with IX=9 and XI=11." | IV: I before V = 5-1 = 4; VI: I after V = 5+1 = 6; **Mnemonic: "I before = subtract, I after = add"** |
| C6.3 | **Reading a Roman Clock** | 🔄 "It's the SAME clock — just different labels. The hands still work identically!" | Numbers replace: 3→III, 6→VI, 9→IX, 12→XII; Read the hour hand the same way; Minutes don't use Roman numerals |

### 11.2 Micro-Tasks (10 questions)

| # | Type | Prompt | Interaction |
|---|------|--------|-------------|
| Q6.1 | MCQ | "What number is IV?" | 3 options, **morph animation**: 4 melts into IV |
| Q6.2 | MCQ | "What number is IX?" | IX vs XI drill |
| Q6.3 | DRAG | "Place the Roman numerals on the clock" | **Numeral puzzle**: drag I-XII to positions |
| Q6.4 | MCQ | "Roman clock shows hour hand at VI. What hour?" | 3 options |
| Q6.5 | MCQ | "Is this IV or VI?" | Close-up of numeral with subtle glow |
| Q6.6 | DRAG | "Set the Roman clock to IX o'clock" | Roman face + drag hour hand |
| Q6.7 | MCQ | "Which is correct: 11 = IX or 11 = XI?" | Pair comparison |
| Q6.8 | DRAG | "Set to III:XV (3:15) on the Roman clock" | Both hands on Roman face |
| Q6.9 | MCQ | "IX:XX start, XI:05 end. How long was class?" | Elapsed time + Roman |
| Q6.10 | MATCH | "Connect Arabic numbers to their Roman twins" | 4 pairs drag-match |

### 11.3 Wow Element: Morph Animation

```
  Step 1:        Step 2:          Step 3:
  ┌─────┐       ┌─────┐          ┌─────┐
  │  4  │  ──►  │ ✨  │   ──►   │ IV  │
  │     │  melt │     │  reform  │     │
  └─────┘       └─────┘          └─────┘
  
  Arabic numeral "4" dissolves into sparkles,
  then sparkles reassemble into "IV".
  
  For the tricky pairs (IV/VI, IX/XI):
  a mirror appears between them showing
  the reflection/swap visually.
```

---

## 12. L7 – Seconds ⏲️

### 12.1 Concept Cards (3)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C7.1 | **The Third Hand** | 🏃 "The second hand is the runner — always sprinting, one lap every minute!" | Thinnest hand; Fastest moving; 60 seconds = 1 full lap = 1 minute |
| C7.2 | **Counting Seconds** | 🫀 "Your heart beats about once per second — try counting with your heartbeat!" | Each tick = 1 second; 5 seconds between each number; **Interactive: heartbeat counter** |
| C7.3 | **Stopwatch Thinking** | ⏱️ "A stopwatch is a second-hand detective — it measures exactly how long things take!" | Start → Stop = elapsed seconds; 60+ seconds = more than 1 minute; Minutes:Seconds format |

### 12.2 Micro-Tasks (10 questions)

| # | Type | Prompt | Interaction |
|---|------|--------|-------------|
| Q7.1 | MCQ | "Which hand moves fastest?" | **Heartbeat**: clock plays in real-time for 5 seconds |
| Q7.2 | MCQ | "How many seconds in one minute?" | 3 options |
| Q7.3 | MCQ | "Stopwatch shows 1:45. Total seconds?" | Conversion drill |
| Q7.4 | DRAG | "Set second hand to 30 seconds" | Drag thin hand to 6 |
| Q7.5 | MCQ | "2:15 to 4:45 — how much time?" | Elapsed time |
| Q7.6 | INTERACTIVE | "Tap when you think 10 seconds have passed" | **Reflex prediction** |
| Q7.7 | MCQ | "Movie starts 6:50, ends 9:05. Duration?" | Multi-hour elapsed |
| Q7.8 | DRAG | "Set to 3:22:30 (hour, minute, AND second)" | Three-hand drag |
| Q7.9 | MCQ | "The second hand went around 3 times. How many seconds?" | 180 |
| Q7.10 | INTERACTIVE | "Count the ticks: how many in 15 seconds?" | Real-time counting |

### 12.3 Wow Element: Heartbeat Clock

```
When the concept card introduces seconds:

  🫀 ──── thump! ──── 🕐 tick!
  
  The child sees their "heartbeat" (tap/press to beat)
  synchronized with the second hand's ticks.
  
  After 5 beats: "See? About 5 seconds just passed!"
  
  The second hand gains a subtle pulse effect
  (red glow on each tick) for the remainder of L7.
```

---

## 13. L8 – Mixed Mastery 🏆

### 13.1 Concept Cards (2)

| # | Card | Analogy | Discover Points |
|---|------|---------|-----------------|
| C8.1 | **Time Detective** | 🕵️ "You now know hours, minutes, seconds, Roman, digital, Spanish — you're a TIME DETECTIVE!" | You have all the tools; Mixed challenges test your full skill set; Mistakes help you find what needs practice |
| C8.2 | **Spanish Time Master** | 🇪🇸 "In Spain, people say time beautifully — 'Son las tres y cuarto' (It's quarter past 3)." | "y" = past/after; "menos" = before/to; Two valid formats for every time |

### 13.2 Micro-Tasks (10 questions)

| # | Type | Prompt | Interaction |
|---|------|--------|-------------|
| Q8.1 | MCQ | "A las tres y cuarto, María sale..." | Spanish word problem |
| Q8.2 | MCQ | "Clock shows 11:45. Which Spanish phrase?" | Dual-correct (both formats) |
| Q8.3 | DRAG | "Son las dos y media — set the clock" | Spanish→analog |
| Q8.4 | MCQ | "Son las seis menos veinte — what time?" | Menos direction drill |
| Q8.5 | MCQ | "Roman IX:XX to XI:05 — class duration?" | Roman + elapsed |
| Q8.6 | DRAG | "Son las nueve menos cuarto — set + convert to 24h" | Multi-step |
| Q8.7 | MATCH | "Match clocks to their digital + Spanish descriptions" | Triple match |
| Q8.8 | INPUT | "Write 8:45 in Spanish" | Free-text |
| Q8.9 | MCQ | "Which clock does NOT show 2:30?" | Odd-one-out (analog/digital/Roman) |
| Q8.10 | DRAG | "The adaptive scheduler picks YOUR weakest skill" | **Personalised question** |

### 13.3 Wow Element: Time Detective Board

```
  ┌─────────────────────────────────────────────┐
  │  🕵️ TIME DETECTIVE HQ                        │
  │                                              │
  │  ┌─────────┐  ┌─────────┐  ┌─────────┐     │
  │  │ CLUE #1 │  │ CLUE #2 │  │ CLUE #3 │     │
  │  │ 🕐 3:15 │  │ III:XV  │  │ tres y  │     │
  │  │ analog  │  │ roman   │  │ cuarto  │     │
  │  └────┬────┘  └────┬────┘  └────┬────┘     │
  │       │            │            │           │
  │       └────────────┼────────────┘           │
  │                    ▼                         │
  │              ┌──────────┐                    │
  │              │ CASE     │                    │
  │              │ SOLVED!  │                    │
  │              │  ✅ 3:15  │                    │
  │              └──────────┘                    │
  │                                              │
  │  All three clues point to the same time.     │
  │  The detective badge glows!                  │
  └─────────────────────────────────────────────┘
```

---

## 14. L9 – Advanced Seconds ⚡

### 14.1 Concept Cards (5) — Already Implemented

| # | Card | Status |
|---|------|--------|
| C9.1 | Meet the Second Hand | ✅ |
| C9.2 | The 5-Second Pattern | ✅ |
| C9.3 | Reading Exact Seconds | ✅ |
| C9.4 | Measuring Elapsed Seconds | ✅ |
| C9.5 | Reading Full H:MM:SS | ✅ |

### 14.2 New Micro-Tasks (add to existing 17)

| # | Type | Prompt | Interaction |
|---|------|--------|-------------|
| Q9.18 | INTERACTIVE | "Stopwatch Race: Tap START, tap STOP at exactly 10.0 seconds!" | **StopwatchRace** game |
| Q9.19 | INTERACTIVE | "Rhythm Clock: Tap along with the second hand for 15 ticks" | Rhythm matching |
| Q9.20 | MCQ | "Two stopwatches: 1:23 and 0:83s. Which is longer?" | Conversion trap (both = 83s) |

### 14.3 Wow Element: StopwatchRace

```
  ┌─────────────────────────────────┐
  │  ⚡ STOPWATCH RACE ⚡            │
  │                                 │
  │       ┌──────────────┐          │
  │       │   00:00.0    │          │
  │       │   (large)    │          │
  │       └──────────────┘          │
  │                                 │
  │  "Stop at exactly 10.0 seconds" │
  │                                 │
  │   ╔═══════════════════════╗     │
  │   ║     ▶ START / ■ STOP ║     │
  │   ╚═══════════════════════╝     │
  │                                 │
  │  Your time: 10.2s               │
  │  ⭐⭐⭐ (3 stars for ±0.5s)      │
  │  ⭐⭐ (2 stars for ±1.0s)        │
  │  ⭐ (1 star for ±2.0s)          │
  └─────────────────────────────────┘
```

---

## 15. Animation & Interaction Catalogue

### 15.1 Global Animations

| Animation | Trigger | Duration | Library |
|-----------|---------|----------|---------|
| **CelebrationBurst** | Mastery streak (3×) or reinforce pass (2×) | 2.4s | framer-motion |
| **StreakFlame** | Each consecutive correct answer | 0.3s spring | framer-motion |
| **Toast slide** | Every answer submission | 1.6s | framer-motion |
| **Screen transition** | Screen change | 0.3s fade+slide | AnimatePresence |
| **Shine sweep** | Badge unlock | 0.7s | CSS + framer-motion |
| **Option bounce-in** | Question load | 0.1s stagger per option | framer-motion |
| **Correct wiggle** | Correct answer | 0.3s wobble | keyframes |
| **Wrong gentle shake** | Wrong answer | 0.4s horizontal oscillation | keyframes |

### 15.2 Level-Specific Animations (NEW)

| Level | Animation | Component | Description |
|-------|-----------|-----------|-------------|
| L0 | Sky gradient transition | DayTimeline | Dawn→noon→dusk→night via CSS gradient |
| L1 | Slo-mo hour hand | HoraAnalogClock | 3s smooth glide with motion trail |
| L2 | Pie-split shading | PieClock | Clock face fills like a pie chart |
| L3 | Jumping frog | JumpingFrog | SVG sprite hops between numbers |
| L4 | Zoom lens | ZoomLens | Magnifying circle follows drag point |
| L5 | Sync thread | SyncClock | Golden particles flow between clocks |
| L6 | Numeral morph | MorphTransition | Arabic→sparkle→Roman dissolve/reform |
| L7 | Heartbeat pulse | HeartbeatClock | Red glow on each second tick |
| L8 | Detective board | DetectiveBoard | Clues connect to central answer |
| L9 | Stopwatch race | StopwatchRace | Live timer with star grading |

### 15.3 Interaction Types Matrix

| Type | Input | Levels | Touch Spec |
|------|-------|--------|------------|
| MCQ | Tap option card | All | 48px min, 8px gap |
| DRAG_CLOCK | Pointer drag on hand | L1–L9 | Capture on pointerdown, 30px grip zone |
| INPUT | Keyboard numeric | L4, L5, L8 | Large numpad, auto-advance on 2 digits |
| MATCH | Drag-to-connect lines | L5, L6, L8 | SVG line follows finger |
| TIMELINE | Drag-reorder cards | L0 | Card snap zones, 60px drop targets |
| INTERACTIVE | Real-time tap/count | L7, L9 | Haptic feedback on tap |

---

## 16. Reward & Motivation System

### 16.1 Micro-Rewards (per answer)

| Event | Reward |
|-------|--------|
| Correct first try | +10 points + ✨ sparkle + "Great effort!" |
| Correct after reflection | +5 points + gentle ✅ + "You figured it out!" |
| Streak ×2 | 🔥 flame badge appears |
| Streak ×3 (mastery) | ⚡ "On Fire!" + CelebrationBurst |
| Concept unlocked | ProgressUnlockedScreen with orbiting stars |

### 16.2 Level Badges

| Level | Badge | Unlock Condition |
|-------|-------|-----------------|
| L0 | 🕰️ Time Explorer | Complete 3 concept cycles |
| L1 | 🕐 Hour Hero | 3 correct hour-hand drags |
| L2 | 🕒 Quarter Quest | Read half + quarter correctly |
| L3 | ⏱️ Five-Jump Frog | Count by 5s without error |
| L4 | 🎯 Minute Master | Place any-minute within 1 |
| L5 | 🔢 Digital Dynamo | Convert 5 analog→digital |
| L6 | 🏛️ Roman Ruler | Read all 12 Roman numerals |
| L7 | ⏲️ Second Sense | Identify seconds within ±2 |
| L8 | 🏆 Time Detective | Solve 3 mixed-skill challenges |
| L9 | ⚡ Chrono Champion | Complete stopwatch race ±1s |

### 16.3 Progress Visualization

```
  MY TIME SKILLS
  
  ├── 🕰️ Time Concepts    ████████░░  80%
  ├── 🕐 Hours             ██████████  100% ⭐
  ├── 🕒 Half & Quarter    ████████░░  80%
  ├── ⏱️ Count by 5        ██████░░░░  60%
  ├── 🎯 Any Minute        ████░░░░░░  40%
  ├── 🔢 Digital           ██░░░░░░░░  20%
  ├── 🏛️ Roman             ░░░░░░░░░░  0%  🔒
  ├── ⏲️ Seconds           ░░░░░░░░░░  0%  🔒
  ├── 🏆 Mixed             ░░░░░░░░░░  0%  🔒
  └── ⚡ Advanced          ░░░░░░░░░░  0%  🔒
  
  Each bar fills based on skillTag mastery.
  Stars appear at 100%.
  Lock icons show levels not yet attempted.
```

---

## 17. Accessibility & Inclusivity

| Feature | Implementation |
|---------|---------------|
| **High contrast mode** | Toggle in settings; inverts background, thickens clock hands |
| **Reduced motion** | Respects `prefers-reduced-motion`; replaces animations with fades |
| **Large touch targets** | ≥48px everywhere; ≥56px for ages 8–10 |
| **No color-only encoding** | Shapes + icons accompany every color signal |
| **Keyboard navigation** | Arrow keys adjust time; Tab cycles options; Enter submits |
| **Screen reader** | Every clock time announced via `aria-live`; hand positions described |
| **RTL support** | Layout mirrors correctly (future: Arabic, Urdu) |
| **Dyslexia-friendly** | Sans-serif font, 1.5× line height, muted backgrounds |

---

## 18. Gap Analysis & Roadmap

### 18.1 Current Gaps

| Gap | Severity | Files Affected |
|-----|----------|----------------|
| Learning cycle only for L9 | 🔴 Critical | `HoraEspanola.tsx` |
| Concept cards missing for L0–L8 | 🔴 Critical | `conceptIntro.ts` |
| Question pools too small (4–6/level) | 🟡 High | `generators/*.ts` |
| INPUT interaction not implemented | 🟡 High | `QuestionScreen.tsx` |
| MATCH interaction not implemented | 🟡 High | New component needed |
| TIMELINE drag not implemented | 🟡 High | New component needed |
| `english-phrase` skillTag unused | 🟢 Medium | `generators/level2.ts` |
| No sound effects | 🟢 Medium | `learningCycle.ts` side effects |
| Roman SVG overlay deferred | 🟢 Medium | `HoraAnalogClock.tsx` |
| Adult analytics view | 🟢 Medium | New screen |
| Accessibility audit incomplete | 🟡 High | All UI components |

### 18.2 Implementation Roadmap

| Phase | Work | Est. |
|-------|------|------|
| **Phase 7A** | Extend learning cycle to all levels (refactor `HoraEspanola.tsx`) | 2d |
| **Phase 7B** | Write concept cards for L0–L8 (27 cards × EN+HI) | 1d |
| **Phase 7C** | Expand question pools to 8–12 per level | 2d |
| **Phase 8A** | Build `DayTimeline`, `PieClock`, `JumpingFrog` components | 3d |
| **Phase 8B** | Build `ZoomLens`, `SyncClock`, `MorphTransition` components | 3d |
| **Phase 8C** | Build `HeartbeatClock`, `DetectiveBoard`, `StopwatchRace` | 3d |
| **Phase 9A** | Implement INPUT interaction type in QuestionScreen | 1d |
| **Phase 9B** | Implement MATCH interaction type (new MatchScreen) | 2d |
| **Phase 9C** | Implement TIMELINE drag interaction (for L0) | 1d |
| **Phase 10** | Sound effects layer + haptic feedback | 1d |
| **Phase 11** | Accessibility audit + fixes | 2d |
| **Phase 12** | Performance profiling + bundle optimization | 1d |

---

## 19. Future Expansions

### 19.1 Near-Term

- **Parent Dashboard**: visual timeline of child's skill growth over weeks
- **Multiplayer Time Race**: two children compete to set the clock faster
- **Daily Challenge**: one new time puzzle per day → streak calendar
- **Achievement Wall**: display all earned badges in a virtual trophy room

### 19.2 Long-Term

- **Timezone Explorer**: "What time is it in Tokyo when it's 3pm here?"
- **History of Timekeeping**: interactive story mode (sundials → water clocks → atomic clocks)
- **Time Math**: word problems involving schedules, durations, and planning
- **Clock Building Workshop**: virtual assembly of gears, hands, face

### 19.3 Gamification Ideas

| Idea | Description |
|------|-------------|
| **Clock Pet** | A virtual pet that grows happier with each mastered level |
| **Time Traveler Map** | World map where each level unlocks a new city to visit |
| **Badge Trading** | Children can share badge achievements with classmates |
| **Seasonal Events** | Holiday-themed clock faces (Diwali, Christmas, etc.) |
| **Story Mode** | A narrative where a character needs the child to tell time to save the day |

---

*Document generated: April 8, 2026*  
*Test status: 381/381 passing across 13 test files*  
*Next action: Phase 7A — Extend learning cycle to L0–L8*

