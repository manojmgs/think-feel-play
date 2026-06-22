# 🔍 REFLECTION GATE SYSTEM V1.1
## Think-Feel-Play — Meta-Cognitive Intervention with 6-Pillar Support

**Version:** 1.1  
**Updated:** February 4, 2026  
**Replaces:** REFLECTION_GATE_SPECIFICATION.md v1.0  
**Status:** Active — Production Specification  
**Component:** `src/components/game/ReflectionGate.tsx`  
**Part of:** 18-Document Architecture (Layer 3 — Doc #8)

---

## 📋 WHAT'S NEW IN V1.1

### Updates from V1.0

| Feature | V1.0 | V1.1 (Current) |
|---------|------|---------------|
| **TTS Support** | Not specified | **Mandatory ages 3-7, optional ages 8+** |
| **Pillar Coverage** | Generic (EQ/Logic only) | **6 pillars with specific prompts** |
| **Real-World Bridge** | None | **Suggests real-world activities after reflection** |
| **Analytics** | Basic | **Tier-specific (Free vs Premium tracking)** |
| **Age Adaptations** | Proposed only | **Implemented with examples** |

### Key Additions

✅ **TTS Integration** — Auto-read reflection prompts for ages 3-7  
✅ **Pillar-Specific Notice Options** — Different prompts for FIN/LIFE/TECH/CIVIC  
✅ **Real-World Activity Suggestions** — After reflection, suggest home practice  
✅ **Premium Analytics** — Track reflection engagement by tier  

---

## 📋 TABLE OF CONTENTS

1. [Core Philosophy](#1-core-philosophy)
2. [When & Why It Triggers](#2-when--why-it-triggers)
3. [TTS Integration](#3-tts-integration)
4. [Pillar-Specific Reflection Prompts](#4-pillar-specific-reflection-prompts)
5. [Component Architecture](#5-component-architecture)
6. [User Experience Flow](#6-user-experience-flow)
7. [Real-World Activity Bridge](#7-real-world-activity-bridge)
8. [Analytics & Tracking](#8-analytics--tracking)
9. [Age-Specific Implementations](#9-age-specific-implementations)
10. [Implementation Guide](#10-implementation-guide)

---

# 1. CORE PHILOSOPHY

## What is the Reflection Gate?

The **Reflection Gate** is a meta-cognitive intervention that pauses gameplay after 2-3 consecutive less-helpful choices to encourage self-reflection and strategic thinking.

### Core Philosophy

> **"Reflection over Repetition"** — MASTER_DESIGN_FRAMEWORK.md

Instead of punishing mistakes with penalties or game-overs, we:
- **Pause** the game to create a thinking space
- **Ask** "What did you notice?" (not "What went wrong?")
- **Enable** self-discovery (not external correction)
- **Encourage** metacognition (thinking about thinking)

### Design Principles

1. **Non-Judgmental**: No blame, no shame, no failure language
2. **Forward-Looking**: Focus on future strategies, not past mistakes
3. **Child-Centered**: Uses child-friendly language and emoji
4. **Time-Flexible**: No time pressure, child controls pacing
5. **Opt-Out Available**: Can skip if overwhelmed
6. **Accessible**: TTS mandatory for ages 3-7 (most can't read fluently)

---

# 2. WHEN & WHY IT TRIGGERS

## Trigger Conditions

The Reflection Gate activates when:

```typescript
consecutiveLessHelpfulChoices >= 2 AND
consecutiveLessHelpfulChoices <= 3 AND
totalQuestions >= 3
```

**Rationale:**
- **Why 2-3?** One mistake is normal. 2-3 suggests a pattern worth examining.
- **Why not 1?** Too intrusive, kills flow state.
- **Why not 4+?** Child may be frustrated or disengaged; reflection less effective.

## What is a "Less-Helpful Choice"?

A choice is considered "less-helpful" if:
- It escalates conflict (EQ games)
- Ignores character's feelings (Empathy games)
- Leads to negative consequences (Think-Feel games)
- Uses poor reasoning (Logic games)
- Makes financially unwise decision (Money Matters)
- Chooses unsafe option (Real World - Safety)
- Ignores online safety rules (Tech Detectives)
- Acts unfairly or selfishly (Community Builder)

**Determined by:** Question design + consequence mapping (see REAL_LIFE_QUESTION_BANK_SPEC.md)

---

# 3. TTS INTEGRATION

## Why TTS Matters

**Ages 3-7 (60% of our users) cannot read fluently yet.** TTS is not a "nice to have" — it's **essential accessibility** for the youngest learners.

## Implementation by Age

### Ages 3-7: Auto-Play (Mandatory)

```typescript
useEffect(() => {
  if (childAge <= 7) {
    // Wait 3 seconds for child to see the modal appear
    const timer = setTimeout(() => {
      playTTS(reflectionPrompt, {
        voice: 'child-friendly-en-US',
        speed: 0.9,  // Slightly slower for comprehension
        autoPlay: true,
      });
    }, 3000);
    
    return () => clearTimeout(timer);
  }
}, [childAge, reflectionPrompt]);
```

**UX Flow:**
1. Reflection Gate appears (visual)
2. 3-second pause (child sees layout)
3. TTS auto-plays: "Let's look at what happened..."
4. Child hears entire prompt before choosing

### Ages 8+: Tap to Hear (Optional)

```typescript
<div className="reflection-prompt">
  <h2>{prompt}</h2>
  <button 
    onClick={() => playTTS(prompt)}
    aria-label="Hear this prompt"
    className="tts-button"
  >
    💬 Tap to hear
  </button>
</div>
```

**UX Flow:**
1. Reflection Gate appears (visual + optional audio)
2. Child can tap 💬 icon to hear prompt
3. TTS plays on demand

## TTS Failure Handling

```typescript
async function ensureTTSReady(childAge: number): Promise<boolean> {
  if (childAge > 7) return true;  // Optional for ages 8+
  
  // TTS is MANDATORY for ages 3-7
  const ttsReady = await testTTS();
  
  if (!ttsReady) {
    // Block reflection gate, show error
    showError(
      'Audio is required for younger children. Please enable audio and refresh.',
      { blocking: true }
    );
    return false;
  }
  
  return true;
}
```

---

# 4. PILLAR-SPECIFIC REFLECTION PROMPTS

## Why Pillar-Specific?

Each thinking pillar has unique characteristics. Generic reflection prompts miss opportunities for deeper insight.

## Notice Options by Pillar

### EQ (Emotional Intelligence)

**Generic Option:** "The character seemed upset"  
**EQ-Specific Additional Options:**
```typescript
{
  id: 'eq-feelings-ignored',
  text: '😟 I didn't think about their feelings',
  emoji: '😟',
  pillar: 'EQ',
},
{
  id: 'eq-emotions-escalated',
  text: '🔥 The emotions got stronger',
  emoji: '🔥',
  pillar: 'EQ',
}
```

---

### LOGIC (Logical Reasoning)

**Generic Option:** "I chose quickly without thinking"  
**LOGIC-Specific Additional Options:**
```typescript
{
  id: 'logic-pattern-missed',
  text: '🧩 I missed the pattern',
  emoji: '🧩',
  pillar: 'LOGIC',
},
{
  id: 'logic-steps-wrong',
  text: '🔢 I didn't follow the steps',
  emoji: '🔢',
  pillar: 'LOGIC',
}
```

---

### FIN (Financial Literacy) — PREMIUM

**Generic Option:** "The situation got more difficult"  
**FIN-Specific Additional Options:**
```typescript
{
  id: 'fin-cost-forgot',
  text: '💰 I didn't think about the cost',
  emoji: '💰',
  pillar: 'FIN',
},
{
  id: 'fin-savings-ignored',
  text: '🏦 I forgot about saving',
  emoji: '🏦',
  pillar: 'FIN',
}
```

---

### LIFE (Life Mastery) — PREMIUM

**Generic Option:** "I didn't read all the options"  
**LIFE-Specific Additional Options:**
```typescript
{
  id: 'life-plan-skipped',
  text: '📅 I didn't plan ahead',
  emoji: '📅',
  pillar: 'LIFE',
},
{
  id: 'life-safety-forgot',
  text: '⚠️ I forgot about safety',
  emoji: '⚠️',
  pillar: 'LIFE',
}
```

---

### TECH (Digital & Tech Thinking) — PREMIUM

**Generic Option:** "Something else..."  
**TECH-Specific Additional Options:**
```typescript
{
  id: 'tech-safety-ignored',
  text: '🔒 I didn't check if it was safe',
  emoji: '🔒',
  pillar: 'TECH',
},
{
  id: 'tech-privacy-forgot',
  text: '🕵️ I forgot about privacy',
  emoji: '🕵️',
  pillar: 'TECH',
}
```

---

### CIVIC (Social & Civic Responsibility) — PREMIUM

**Generic Option:** "The character seemed upset"  
**CIVIC-Specific Additional Options:**
```typescript
{
  id: 'civic-fairness-ignored',
  text: '⚖️ I didn't think about fairness',
  emoji: '⚖️',
  pillar: 'CIVIC',
},
{
  id: 'civic-others-forgot',
  text: '🤝 I forgot about helping others',
  emoji: '🤝',
  pillar: 'CIVIC',
}
```

---

## Strategy Options by Pillar

### Universal Strategies (All Pillars)

1. 👀 **Read more carefully**
2. 🐢 **Take more time before choosing**

### Pillar-Specific Strategies

```typescript
const PILLAR_STRATEGIES: Record<SkillPillar, StrategyOption[]> = {
  EQ: [
    { id: 'think-feelings', text: '❤️ Think about how others feel', emoji: '❤️' },
    { id: 'calm-down', text: '🧘 Take a breath and calm down', emoji: '🧘' },
  ],
  LOGIC: [
    { id: 'find-pattern', text: '🔍 Look for the pattern', emoji: '🔍' },
    { id: 'think-steps', text: '📝 Think through the steps', emoji: '📝' },
  ],
  FIN: [
    { id: 'count-cost', text: '💵 Count the cost first', emoji: '💵' },
    { id: 'think-later', text: '⏰ Think about what happens later', emoji: '⏰' },
  ],
  LIFE: [
    { id: 'plan-ahead', text: '📋 Make a plan first', emoji: '📋' },
    { id: 'check-safe', text: '✅ Check if it's safe', emoji: '✅' },
  ],
  TECH: [
    { id: 'check-safe', text: '🛡️ Check if it's safe online', emoji: '🛡️' },
    { id: 'ask-adult', text: '👨‍👩‍👧 Ask an adult first', emoji: '👨‍👩‍👧' },
  ],
  CIVIC: [
    { id: 'think-fair', text: '⚖️ Think: Is this fair?', emoji: '⚖️' },
    { id: 'help-others', text: '🤝 Think about helping others', emoji: '🤝' },
  ],
};
```

---

# 5. COMPONENT ARCHITECTURE

## Props Interface (Updated)

```typescript
export interface ReflectionGateProps {
  /** Recent choices that led to this reflection gate */
  recentChoices: ReflectionChoice[];
  
  /** Callback when reflection is complete */
  onContinue: (reflectionResponse: ReflectionResponse) => void;
  
  /** Player's name for personalization */
  playerName?: string;
  
  /** Current pillar being practiced */
  currentPillar: SkillPillar;  // NEW in v1.1
  
  /** Current sub-skill being practiced */
  currentSubSkill: string;  // NEW in v1.1
  
  /** Player's age for TTS decisions */
  playerAge: number;  // NEW in v1.1
  
  /** Subscription tier for premium features */
  subscriptionTier: 'free' | 'premium' | 'school';  // NEW in v1.1
}
```

## Response Interface (Updated)

```typescript
export interface ReflectionResponse {
  /** What the child noticed */
  noticeOption: string;
  
  /** What they want to try differently (optional) */
  changeStrategy?: string;
  
  /** Time spent reflecting in ms */
  reflectionTimeMs: number;
  
  /** Whether they engaged meaningfully */
  meaningfulEngagement: boolean;
  
  /** Pillar context */
  pillar: SkillPillar;  // NEW in v1.1
  
  /** Sub-skill context */
  subSkillId: string;  // NEW in v1.1
  
  /** TTS was used (for analytics) */
  ttsPlayed: boolean;  // NEW in v1.1
}
```

---

# 6. USER EXPERIENCE FLOW

## Step 1: Notice Stage (Observation)

**Question:** "What did you notice?"

**Options (Dynamic based on pillar):**
```typescript
function getNoticeOptions(pillar: SkillPillar): NoticeOption[] {
  const baseOptions = [
    { id: 'situation-harder', text: '🔄 The situation got more difficult', emoji: '🔄' },
    { id: 'chose-fast', text: '⚡ I chose quickly without thinking', emoji: '⚡' },
    { id: 'didnt-read', text: '📖 I didn't read all the options', emoji: '📖' },
  ];
  
  const pillarSpecific = PILLAR_NOTICE_OPTIONS[pillar] || [];
  const other = { id: 'something-else', text: '💭 Something else...', emoji: '💭' };
  
  return [...baseOptions, ...pillarSpecific, other];
}
```

**TTS Behavior:**
- **Ages 3-7:** Auto-reads entire list after 3s
- **Ages 8+:** Tap 💬 to hear each option

---

## Step 2: Strategy Stage (Planning)

**Question:** "What could you try differently?"

**Options (Dynamic based on pillar):**
```typescript
function getStrategyOptions(pillar: SkillPillar): StrategyOption[] {
  const universal = [
    { id: 'read-carefully', text: '👀 Read more carefully', emoji: '👀' },
    { id: 'take-time', text: '🐢 Take more time before choosing', emoji: '🐢' },
  ];
  
  const pillarSpecific = PILLAR_STRATEGIES[pillar] || [];
  
  return [...universal, ...pillarSpecific];
}
```

**TTS Behavior:**
- **Ages 3-7:** Auto-reads entire list
- **Ages 8+:** Tap 💬 to hear each option

---

# 7. REAL-WORLD ACTIVITY BRIDGE

## When It Appears

**After reflection completion**, if:
- Pillar is FIN, LIFE, TECH, or CIVIC (Premium)
- Subscription tier is Premium or School
- Child has not seen real-world suggestion today

## UX Flow

```
Step 2: Strategy Stage completed
        ↓
Child clicks "Let's Try My New Idea! 🚀"
        ↓
[NEW] Real-World Activity Suggestion appears
```

## Component

```typescript
<RealWorldActivityBridge
  pillar={currentPillar}
  subSkillId={currentSubSkill}
  playerName={playerName}
  onDismiss={() => continueToGame()}
  onShareWithParent={(activity) => {
    // Send to parent dashboard
    sendRealWorldSuggestion(childId, activity);
    continueToGame();
  }}
/>
```

## Example

```
┌────────────────────────────────────────────────────────┐
│ 💡 Try This at Home!                         [Skip →]  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  Sofia, you're learning about budgeting! 💰           │
│                                                        │
│  Ask your parent to give you €10 to plan for the     │
│  week. See how you decide to spend or save it!       │
│                                                        │
│  [📤 Send to Parent] [Maybe Later]                    │
└────────────────────────────────────────────────────────┘
```

**If child clicks [Send to Parent]:**
1. Suggestion appears in parent dashboard
2. Parent can mark [✓ We tried this]
3. Real-world activity tracked (boosts mastery by 20%)

---

# 8. ANALYTICS & TRACKING

## Events to Track

### 1. Reflection Gate Triggered (Updated)

```typescript
analytics.track('reflection_gate_triggered', {
  playerId: string,
  pillar: SkillPillar,  // NEW
  subSkillId: string,   // NEW
  gameType: string,
  questionIndex: number,
  consecutiveLessHelpful: number,
  sessionId: string,
  tier: 'free' | 'premium' | 'school',  // NEW
  timestamp: ISO string,
});
```

### 2. Notice Option Selected (Updated)

```typescript
analytics.track('reflection_notice_selected', {
  playerId: string,
  pillar: SkillPillar,           // NEW
  noticeOption: string,          // 'eq-feelings-ignored', 'fin-cost-forgot', etc.
  isPillarSpecific: boolean,     // NEW (true if pillar-specific option)
  timeToSelect: number,
  ttsUsed: boolean,              // NEW
  sessionId: string,
});
```

### 3. Strategy Option Selected (Updated)

```typescript
analytics.track('reflection_strategy_selected', {
  playerId: string,
  pillar: SkillPillar,           // NEW
  strategyOption: string,
  isPillarSpecific: boolean,     // NEW
  timeToSelect: number,
  sessionId: string,
});
```

### 4. Real-World Activity Suggested (NEW)

```typescript
analytics.track('reflection_realworld_suggested', {
  playerId: string,
  pillar: SkillPillar,
  subSkillId: string,
  activityDescription: string,
  sharedWithParent: boolean,
  tier: 'premium' | 'school',
  sessionId: string,
});
```

### 5. Reflection Completed (Updated)

```typescript
analytics.track('reflection_gate_completed', {
  playerId: string,
  pillar: SkillPillar,           // NEW
  subSkillId: string,            // NEW
  noticeOption: string,
  changeStrategy: string | null,
  reflectionTimeMs: number,
  meaningfulEngagement: boolean,
  skipped: boolean,
  ttsPlayed: boolean,            // NEW
  realWorldSuggested: boolean,   // NEW
  tier: 'free' | 'premium' | 'school',  // NEW
  sessionId: string,
});
```

---

## Metrics Dashboard

### Key Metrics (Updated for V1.1)

**Overall:**
- Reflection Trigger Rate: % of sessions that trigger reflection gate
- Skip Rate: % of reflections skipped vs. completed
- Meaningful Engagement Rate: % with engagement > 5s + selection

**By Pillar (NEW):**
- Trigger rate per pillar (EQ, LOGIC, FIN, LIFE, TECH, CIVIC)
- Most common notice options per pillar
- Most common strategy options per pillar

**By Tier (NEW):**
- Free tier: Reflection engagement on EQ + LOGIC
- Premium tier: Reflection engagement on all 6 pillars
- Compare: Do premium users reflect more deeply?

**TTS Impact (NEW):**
- % of reflections where TTS was used
- Engagement difference: TTS used vs. not used
- Age breakdown: TTS usage by age group

**Real-World Bridge (NEW):**
- % of reflections that led to real-world suggestions
- % shared with parent
- % marked as completed by parent

---

# 9. AGE-SPECIFIC IMPLEMENTATIONS

## Ages 3-5: Tiny Explorers

**Implementation:**
```typescript
<SimpleReflection age="3-5">
  <TTSAutoPlay delay={2000}>What happened?</TTSAutoPlay>
  <EmojiOptions>
    <Option emoji="😊" label="Happy" />
    <Option emoji="😢" label="Sad" />
    <Option emoji="😕" label="Confused" />
  </EmojiOptions>
</SimpleReflection>
```

**Features:**
- TTS auto-plays after 2s (faster than ages 5+)
- Only emoji options (no text)
- Single step (no strategy phase)
- Large buttons (60x60px)

---

## Ages 5-7: Early Explorers

**Implementation:**
```typescript
<SimpleReflection age="5-7">
  <TTSAutoPlay delay={3000}>What did you see?</TTSAutoPlay>
  <Options maxChoices={3}>
    <Option id="character-sad" emoji="😢">Character was sad</Option>
    <Option id="picked-fast" emoji="⚡">I picked too fast</Option>
    <Option id="something-else" emoji="💭">Something else</Option>
  </Options>
</SimpleReflection>
```

**Features:**
- TTS auto-plays after 3s
- Max 3 options (avoid overwhelm)
- Single step (no strategy phase)
- Emoji + short text (5-10 words)
- Large buttons (48x48px)

---

## Ages 8-10: Young Thinkers ✅

**Current implementation optimized for this age.**

**Features:**
- Two-step process (Notice → Strategy)
- TTS optional (tap 💬 to hear)
- 5 notice options + pillar-specific
- 4 strategy options + pillar-specific
- Standard buttons (44x44px)

---

## Ages 11-13: Preteens

**Enhanced Implementation:**
```typescript
<EnhancedReflection age="11-13">
  <Step1>
    <Notice options={pillarSpecific + universal} />
  </Step1>
  <Step2>
    <Strategy options={pillarSpecific + universal} />
  </Step2>
  <Step3>  // NEW
    <Reasoning>
      "Why do you think this strategy might help?"
      <Options>
        <Option>It helps me slow down</Option>
        <Option>It makes me think about consequences</Option>
        <Option>It reminds me to care about others</Option>
        <FreeText placeholder="Or write your own reason..." />
      </Options>
    </Reasoning>
  </Step3>
</EnhancedReflection>
```

**New Features:**
- 3-step process (Notice → Strategy → Reasoning)
- Free text option for reasoning (optional)
- More sophisticated language
- Causal thinking prompts

---

## Ages 14-17: Teens

**Advanced Implementation:**
```typescript
<AdvancedReflection age="14-17">
  <Step1>
    <OpenReflection>
      "What patterns do you notice in your recent choices?"
      <FreeText rows={3} placeholder="Write 2-3 sentences..." />
      <Or />
      <PresetOptions>
        <Option>I tend to rush through questions</Option>
        <Option>I focus on outcomes, not process</Option>
        <Option>I miss emotional cues</Option>
      </PresetOptions>
    </OpenReflection>
  </Step1>
  <Step2>
    <GoalSetting>
      "What specific goal do you want to set?"
      <FreeText placeholder="I will..." />
      <Or />
      <PresetGoals>
        <Goal>Read each question twice before answering</Goal>
        <Goal>Take at least 10 seconds to think</Goal>
        <Goal>Consider how my choice affects others</Goal>
      </PresetGoals>
    </GoalSetting>
  </Step2>
</AdvancedReflection>
```

**New Features:**
- Open-ended reflection (free text encouraged)
- Goal-setting phase
- Meta-cognitive prompts ("What patterns...")
- No emoji (adult interface)
- Self-directed learning focus

---

# 10. IMPLEMENTATION GUIDE

## Step 1: Update Component Props

```typescript
// In ReflectionGate.tsx
interface ReflectionGateProps {
  recentChoices: ReflectionChoice[];
  onContinue: (response: ReflectionResponse) => void;
  playerName?: string;
  
  // V1.1 additions
  currentPillar: SkillPillar;
  currentSubSkill: string;
  playerAge: number;
  subscriptionTier: 'free' | 'premium' | 'school';
}
```

## Step 2: Integrate TTS

```typescript
// In ReflectionGate.tsx
import { useTTS } from '@/hooks/useTTS';

export function ReflectionGate(props: ReflectionGateProps) {
  const { playTTS } = useTTS();
  const [ttsPlayed, setTtsPlayed] = useState(false);
  
  useEffect(() => {
    if (props.playerAge <= 7) {
      // Auto-play for ages 3-7
      setTimeout(() => {
        playTTS(currentPrompt, {
          voice: 'child-friendly',
          speed: 0.9,
        });
        setTtsPlayed(true);
      }, 3000);
    }
  }, [props.playerAge, currentPrompt]);
  
  // ... rest of component
}
```

## Step 3: Add Pillar-Specific Options

```typescript
// In ReflectionGate.tsx
const noticeOptions = useMemo(() => {
  return getNoticeOptions(props.currentPillar);
}, [props.currentPillar]);

const strategyOptions = useMemo(() => {
  return getStrategyOptions(props.currentPillar);
}, [props.currentPillar]);
```

## Step 4: Add Real-World Bridge

```typescript
// In ReflectionGate.tsx
const [showRealWorldBridge, setShowRealWorldBridge] = useState(false);

function handleStrategyComplete(strategy: string) {
  // Check if should show real-world suggestion
  const shouldShowRealWorld = 
    ['FIN', 'LIFE', 'TECH', 'CIVIC'].includes(props.currentPillar) &&
    props.subscriptionTier !== 'free';
  
  if (shouldShowRealWorld) {
    setShowRealWorldBridge(true);
  } else {
    finishReflection(strategy);
  }
}
```

## Step 5: Update Analytics

```typescript
// In ReflectionGate.tsx
function finishReflection(strategy: string) {
  const response: ReflectionResponse = {
    noticeOption: selectedNotice,
    changeStrategy: strategy,
    reflectionTimeMs: Date.now() - reflectionStartTime,
    meaningfulEngagement: checkMeaningfulEngagement(),
    pillar: props.currentPillar,        // NEW
    subSkillId: props.currentSubSkill,  // NEW
    ttsPlayed,                          // NEW
  };
  
  analytics.track('reflection_gate_completed', {
    playerId: props.playerId,
    pillar: props.currentPillar,
    subSkillId: props.currentSubSkill,
    tier: props.subscriptionTier,
    ttsPlayed,
    // ... other fields
  });
  
  props.onContinue(response);
}
```

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Feb 4, 2026 | Technical Architect | Initial spec (2 pillars, no TTS) |
| **1.1** | **Feb 4, 2026** | **Technical Architect + Co-Founder Team** | **Added: TTS integration (mandatory ages 3-7, optional ages 8+), pillar-specific reflection prompts (6 pillars), real-world activity bridge (Premium feature), tier-specific analytics, age-specific implementations with examples, updated component props and analytics events.** |

---

**🎓 Remember: We're not just building a reflection system. We're building a meta-cognitive scaffold that helps children become conscious of their own thinking process across 6 thinking domains. The Reflection Gate is where the magic happens. 💙**
