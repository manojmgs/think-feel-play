# 🚀 EXECUTION PLAN: From Current State to Blueprint Compliance
## 8-Week Sprint Plan for Think-Feel-Play

**Last Updated:** January 16, 2026  
**Status:** Active  
**Reference:** MASTER_DESIGN_FRAMEWORK.md  

---

## 📋 EXECUTIVE SUMMARY

### Where We Are
- **7 games built** (exceeds PRD by 175%)
- **Firebase Auth complete** (Email, Google, Phone)
- **Payment metadata working** (IP, city, fraud prevention)
- **Multi-language** (EN, ES, HI)

### What's Missing for Blueprint Compliance
1. **Reflection Gates** — Children can retry instantly without pausing to think
2. **Thinking Tokens** — Still using "XP Coins" (extrinsic motivation trap)
3. **Age-Appropriate Feedback** — Same feedback for all ages
4. **Cloud Sync** — Progress lost if device changes
5. **Payments** — Can't monetize yet
6. **Parent Dashboard (Enhanced)** — Basic skill analysis only

### 8-Week Goal
> Launch MVP with first 10 paying customers by Week 8

---

## 🗓️ WEEK-BY-WEEK PLAN

### WEEK 1: Blueprint Quick Wins (Foundation)

**Goal:** Immediate blueprint compliance without major refactoring

| Task | File(s) | Effort | Impact |
|------|---------|--------|--------|
| Rename "XP Coins" → "Thinking Tokens" | UI components, translations | 2 hours | High (principle compliance) |
| Add planning time tracking | HanoiGame.tsx | 4 hours | High (core metric) |
| Add "personal best" comparison | Win screens | 4 hours | High (growth over performance) |
| Remove/hide global leaderboard | Leaderboard components | 1 hour | High (anti-comparison) |
| Add post-game reflection prompt (basic) | HanoiWinScreen.tsx | 4 hours | Critical |

**Deliverable:** Tower of Hanoi fully blueprint-compliant

**Checklist Before Week 2:**
- [ ] No "XP Coins" anywhere in UI
- [ ] Planning time shown on win screen
- [ ] "Your best" comparison, not others
- [ ] Basic reflection prompt appears

---

### WEEK 2: Reflection Gate System

**Goal:** Implement the critical Reflection Gate for ages 8+

#### Reflection Gate Design (from Blueprint)

```
Attempt 1: Free retry, instant reset
Attempt 2: Free retry, instant reset
Attempt 3: REFLECTION GATE appears:

  "Let's look at what happened..."
  [Shows replay highlight or key moment]
  
  "What did you notice?"
  - I ran out of moves
  - I went too fast
  - I didn't plan ahead
  
  "What could you try differently?"
  [Child selects or types response]
  
  THEN: Retry unlocked
```

| Task | Component | Effort |
|------|-----------|--------|
| Create ReflectionGate component | New component | 8 hours |
| Track attempt count per level | Game state | 2 hours |
| Add reflection options (pre-defined) | Data file | 2 hours |
| Integrate into Tower of Hanoi | HanoiGame.tsx | 4 hours |
| Log reflection choices to analytics | AnalyticsService | 2 hours |

**Deliverable:** Reflection Gate working in Tower of Hanoi

---

### WEEK 3: Cloud Sync (Part 1)

**Goal:** User progress syncs to Firebase

| Task | File(s) | Effort |
|------|---------|--------|
| Create CloudSyncService | New service | 8 hours |
| Define progress schema | Types | 2 hours |
| Implement pushProgress() | CloudSyncService | 4 hours |
| Implement pullProgress() | CloudSyncService | 4 hours |
| Add conflict resolution (latest wins) | CloudSyncService | 4 hours |

**Data to Sync:**
```typescript
interface ProgressSnapshot {
  userId: string;
  games: {
    [gameId: string]: {
      highestLevel: number;
      totalTime: number;
      lastPlayed: Date;
      personalBests: Record<string, number>;
    }
  };
  skills: {
    [skillId: string]: {
      level: 'emerging' | 'developing' | 'mastered';
      score: number;
      weeklyHistory: number[];
    }
  };
  thinkingProfile: {
    planningTimeAvg: number;
    reflectionEngagement: number;
    strategyVariety: number;
  };
  milestones: Array<{
    date: string;
    event: string;
    gameId?: string;
  }>;
  syncedAt: Date;
}
```

**Deliverable:** Progress syncs on game completion

---

### WEEK 4: Cloud Sync (Part 2) + Offline Queue

**Goal:** Handle offline mode gracefully

| Task | Effort |
|------|--------|
| Implement offline detection | 2 hours |
| Create sync queue in localStorage | 4 hours |
| Flush queue on reconnect | 4 hours |
| Add sync status indicator in UI | 2 hours |
| Migrate existing localStorage users on first login | 4 hours |
| Test sync across devices | 4 hours |

**Deliverable:** Offline-first sync with migration

---

### WEEK 5: Payment Integration

**Goal:** Accept payments (Stripe + Manual)

| Task | Effort |
|------|--------|
| Create Stripe checkout Netlify function | 4 hours |
| Implement checkout flow in UpgradeModal | 4 hours |
| Handle Stripe webhook for confirmation | 4 hours |
| Update subscription status in Firebase | 2 hours |
| Test end-to-end payment flow | 4 hours |
| Manual payment verification flow (admin) | 2 hours |

**Payment Flow:**
```
User clicks Upgrade
    ↓
Show regional pricing (auto-detected)
    ↓
User selects Monthly/Annual
    ↓
├─ Stripe → Checkout → Webhook → Premium unlocked
└─ Manual → Show bank details → User enters ref → Pending → Admin verifies
```

**Deliverable:** First payment received!

---

### WEEK 6: Parent Dashboard Enhancement

**Goal:** Create the "wow" parent experience

| Task | Effort |
|------|--------|
| Design Thinking Journey UI | 4 hours |
| Implement milestone timeline | 8 hours |
| Add executive function breakdown | 4 hours |
| Create "Conversation Starters" section | 2 hours |
| Add video clip placeholder (for future) | 2 hours |

**Parent Dashboard Sections:**

1. **Executive Functions Overview**
   - Working Memory indicator
   - Planning capability indicator
   - Inhibition (pausing before acting) indicator
   - Flexibility indicator

2. **Thinking Journey Timeline**
   - Visual milestones with dates
   - "First systematic comparison" events
   - "Checks resources consistently" events
   - "Discovers novel strategy" events

3. **This Week's Highlight**
   - Best moment description
   - Key insight for parent

4. **Conversation Starters**
   - "I noticed you've been planning more carefully..."
   - "You found a really clever solution today..."

**Deliverable:** Parent can see cognitive development, not just scores

---

### WEEK 7: Age-Appropriate Feedback Layers

**Goal:** Feedback varies by age band

| Age | Feedback Style | Implementation |
|-----|---------------|----------------|
| 5-7 | Instant, visual, encouraging | Default (current) |
| 8-10 | Immediate + pattern summaries | Add pattern detection |
| 11-13 | Multi-level (local + session + trends) | Add session summary |
| 14+ | Long-horizon + meta-statistics | Add campaign view |

| Task | Effort |
|------|--------|
| Create FeedbackService with age branching | 4 hours |
| Implement pattern detection for 8-10 | 6 hours |
| Add session summary screen for 11-13 | 4 hours |
| Add meta-statistics view for 14+ | 4 hours |
| Integrate across games | 4 hours |

**Deliverable:** Each age band gets appropriate feedback

---

### WEEK 8: Polish + Launch

**Goal:** Ready for first users

| Task | Effort |
|------|--------|
| End-to-end testing all flows | 8 hours |
| Fix mobile UI issues (time visibility) | 4 hours |
| Performance optimization | 4 hours |
| Error handling + edge cases | 4 hours |
| Deploy to production | 2 hours |
| Recruit first 10 test families (Seville) | Ongoing |

**Launch Checklist:**
- [ ] All games have reflection prompts
- [ ] Cloud sync working across devices
- [ ] Payments accepting (Stripe test mode)
- [ ] Parent dashboard showing insights
- [ ] Age-appropriate feedback active
- [ ] Mobile responsive
- [ ] Offline mode graceful

---

## 📊 KEY METRICS BY WEEK

| Week | Primary Deliverable | Success Metric |
|------|---------------------|----------------|
| 1 | Blueprint quick wins | No "XP" in UI, planning time tracked |
| 2 | Reflection Gate | 80%+ complete reflection prompts |
| 3 | Cloud sync (push) | Data appears in Firebase |
| 4 | Cloud sync (full) | Progress survives device switch |
| 5 | Payments | First test transaction successful |
| 6 | Parent dashboard | Thinking Journey visible |
| 7 | Age-appropriate feedback | Different feedback by age |
| 8 | Launch | 10 active test users |

---

## 🔧 TECHNICAL IMPLEMENTATION NOTES

### New Components Needed

```
src/
├── components/
│   ├── game/
│   │   └── ReflectionGate.tsx          # NEW
│   ├── dashboard/
│   │   ├── ThinkingJourney.tsx         # NEW
│   │   ├── ExecutiveFunctions.tsx      # NEW
│   │   └── ConversationStarters.tsx    # NEW
│   └── feedback/
│       └── AgeAppropriateeFeedback.tsx # NEW
├── services/
│   ├── storage/
│   │   └── CloudSyncService.ts         # NEW
│   └── FeedbackService.ts              # NEW
└── hooks/
    └── useReflectionGate.ts            # NEW
```

### Firebase Collections Update

```
/progress/{userId}                    # NEW collection
├── games/
├── skills/
├── thinkingProfile/
└── milestones/

/reflections/{userId}_{levelId}       # NEW collection
├── attemptNumber
├── noticeResponse
├── changeResponse
└── timestamp
```

### Analytics Events to Add

```typescript
// Planning behavior
trackEvent('planning_started', { gameId, levelId });
trackEvent('planning_completed', { gameId, levelId, planningTimeMs });

// Reflection engagement
trackEvent('reflection_gate_shown', { gameId, attemptNumber });
trackEvent('reflection_completed', { gameId, noticeChoice, changeChoice });

// Skill progression
trackEvent('skill_milestone', { skillId, level, evidence });
trackEvent('novel_strategy_discovered', { gameId, strategyHash });
```

---

## 🎯 DEFINITION OF DONE

### Game is Blueprint-Compliant When:

1. ✅ No MCQs — actions have visible consequences
2. ✅ Age-appropriate scaffolding — visual aids match target age
3. ✅ Reflection screen — post-game "what worked?" prompt
4. ✅ Skill mapping — clear connection to 1-2 skill clusters
5. ✅ Intrinsic motivation — no arbitrary points; mastery-based
6. ✅ Longitudinal tracking — decisions contribute to thinking profile
7. ✅ No public rankings — compare to self only

### MVP is Launch-Ready When:

1. ✅ Tower of Hanoi fully compliant
2. ✅ Cloud sync working
3. ✅ Payments accepting
4. ✅ Parent dashboard showing growth
5. ✅ 10 test users active
6. ✅ No critical bugs

---

## 🚨 RISKS & MITIGATIONS

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Cloud sync bugs | Medium | High | Extensive testing, fallback to localStorage |
| Payment integration delays | Low | High | Manual payments as backup |
| User acquisition slow | Medium | Medium | Start with personal network in Seville |
| Firebase costs spike | Low | Medium | Aggressive caching, daily snapshots only |

---

## 📝 DAILY STANDUP TEMPLATE

```
Yesterday: [What was completed]
Today: [What will be worked on]
Blockers: [Any impediments]
Blueprint Check: [Is current work aligned with framework?]
```

---

## 📎 REFERENCE DOCUMENTS

| Document | Purpose |
|----------|---------|
| `MASTER_DESIGN_FRAMEWORK.md` | Complete design philosophy + age-specific rules |
| `PRD_UPDATED_V2.md` | Product requirements + feature matrix |
| `STRATEGIC_EXECUTION_PLAN.md` | Business strategy + market thesis |
| `Approach.txt` | Original detailed blueprint |
| `thinking_app_design_blueprint.md` | Earlier design philosophy |

---

**Let's ship this. Week by week. 🚀**

---

*Document Owner: Co-Founder Team*  
*Review Cadence: Weekly on Mondays*
