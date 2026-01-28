# 🚀 IMPLEMENTATION ROADMAP v3.3
## Safe, Demo-Ready Phased Rollout

**Created:** January 25, 2026  
**For:** pequeMente Think-Feel-Play Platform  
**Purpose:** Break down Master Design Framework v3.3 changes into safe, testable stages

---

## 🎯 GUIDING PRINCIPLES

1. **Build Must Never Break** - Each stage is independently testable and demo-ready
2. **Universal Language Access** - Language switcher available at EVERY stage
3. **Backwards Compatible** - Existing games continue working
4. **Data Integrity** - No data loss, safe migrations
5. **Demo-First** - Each stage delivers visible value you can show

---

## 📊 STAGE OVERVIEW

| Stage | Focus | Duration | Demo Value | Risk |
|-------|-------|----------|------------|------|
| **Stage 1** | Language Switcher Infrastructure | 3 days | ⭐⭐⭐⭐⭐ High | 🟢 Low |
| **Stage 2** | Error States & Graceful Degradation | 2 days | ⭐⭐⭐ Medium | 🟢 Low |
| **Stage 3** | Token Calculator Service | 2 days | ⭐⭐ Low | 🟢 Low |
| **Stage 4** | Reflection Gate Persistence | 2 days | ⭐⭐⭐ Medium | 🟡 Medium |
| **Stage 5** | FTUE Parent Onboarding | 5 days | ⭐⭐⭐⭐⭐ High | 🟡 Medium |
| **Stage 6** | Viral Share Feature | 3 days | ⭐⭐⭐⭐ High | 🟢 Low |
| **Stage 7** | Teacher Dashboard Phase 1 | 5 days | ⭐⭐⭐⭐⭐ High | 🟡 Medium |

**Total Timeline:** ~22 days (4-5 weeks)  
**Safe for Parallel Work:** Stages 1-3 can run in parallel with proper branch management

---

## 🔧 STAGE 1: UNIVERSAL LANGUAGE SWITCHER (3 DAYS)

### Goal
Language switcher component available at EVERY screen/phase of the app

### Success Criteria
✅ Switcher visible on all screens (welcome, game, dashboard, settings)  
✅ Switcher disabled (grayed) during consequence playback only  
✅ Language preference persists across sessions (Firebase + localStorage)  
✅ Vocabulary hover works on all text (even during consequences)  
✅ Demo-ready: Show switching language mid-game

### Technical Tasks

**Day 1: Core Component**
- [ ] Create `LanguageSwitcher.tsx` component
  ```typescript
  interface LanguageSwitcherProps {
    position: 'top-right' | 'top-left' | 'floating';
    disabled?: boolean;
    tooltip?: string;
  }
  ```
- [ ] Add language state to global context (Zustand/Redux)
- [ ] Implement language persistence (Firebase + localStorage fallback)
- [ ] Create unit tests for switcher component

**Day 2: Integration**
- [ ] Add switcher to all screens:
  - Welcome/Landing
  - Role Selection (Parent/Teacher/Child)
  - Age Selection
  - Avatar Creation
  - Game Library
  - Game Play (enabled)
  - Consequence Phase (disabled/grayed)
  - Reflection Gate (enabled)
  - Dashboards (all)
- [ ] Test language switching at each screen
- [ ] Verify state persistence across navigation

**Day 3: Vocabulary Hover**
- [ ] Implement vocabulary hover system
  ```typescript
  interface VocabularyPopup {
    primaryWord: string;
    translation: string;
    audio: string;
    exampleSentence?: string; // Age 8+
    culturalNote?: string;    // Age 11+
  }
  ```
- [ ] Add hover/long-press event handlers to all text
- [ ] Test on all screens (including during consequences)
- [ ] Polish UI (animations, positioning)

**Demo Script (Stage 1):**
```
1. Open app → Point to 🌐 switcher in top-right
2. Click switcher → Change to Spanish
3. Navigate through screens → Switcher follows
4. Start a game → Scenario text in Spanish
5. Play consequence → Switcher grays out (immersion)
6. Consequence ends → Switcher re-enables
7. Hover/long-press any word → Vocabulary popup appears
8. Show: "Language choice persists across sessions"
```

**Risk Mitigation:**
- Keep existing i18n system intact (add, don't replace)
- Feature flag: `ENABLE_UNIVERSAL_LANGUAGE_SWITCHER=true`
- Fallback: If translation missing, show English + log warning

---

## 🛡️ STAGE 2: ERROR STATES & GRACEFUL DEGRADATION (2 DAYS)

### Goal
App handles missing assets, network failures, and edge cases gracefully

### Success Criteria
✅ Missing assets show placeholders (no broken images)  
✅ Network failures queue data locally (IndexedDB)  
✅ Audio failures handled per age group (critical for 3-7, optional for 8+)  
✅ Token calculation errors default to free retry (safety-first)  
✅ Demo-ready: Simulate offline mode, show graceful recovery

### Technical Tasks

**Day 1: Asset Fallback System**
- [ ] Create `AssetManager` service
  ```typescript
  class AssetManager {
    get(path: string): string {
      if (exists(path)) return path;
      return this.getFallback(path);
    }
  }
  ```
- [ ] Add placeholder assets:
  - `character_silhouette.png`
  - `gradient_blue.png` (background)
  - `silence.mp3` (audio)
  - `no_effect.json` (VFX)
- [ ] Implement fallback logic
- [ ] Test with intentionally broken asset paths

**Day 2: Network & Analytics Failure Handling**
- [ ] Implement IndexedDB queue for analytics
  ```typescript
  class AnalyticsQueue {
    async enqueue(event: AnalyticsEvent): Promise<void>
    async flushQueue(): Promise<void> // On reconnect
  }
  ```
- [ ] Add offline indicator UI
- [ ] Implement retry logic with exponential backoff
- [ ] Test offline mode (DevTools → Network → Offline)

**Day 2 (Continued): Audio Fallback**
- [ ] Implement age-specific audio handling
  ```typescript
  if (audioFails && ageGroup <= '5-7') {
    showBlockingAlert('Audio required for this age');
  } else {
    continueInSilentMode();
  }
  ```
- [ ] Add Web Speech API fallback (ages 8+)
- [ ] Test audio failures at different age groups

**Demo Script (Stage 2):**
```
1. Start game → Disconnect network (DevTools)
2. Complete scenario → Show: "Playing offline" indicator
3. Data queued locally (show IndexedDB in DevTools)
4. Reconnect → Data uploads automatically
5. Break asset path (in code) → Show placeholder instead of crash
6. Show: "App never breaks, always recovers gracefully"
```

**Risk Mitigation:**
- Feature flag: `ENABLE_GRACEFUL_DEGRADATION=true`
- Monitor error rates in production (Sentry/Firebase)
- A/B test: Control (crash) vs Treatment (graceful fallback)

---

## 🧮 STAGE 3: TOKEN CALCULATOR SERVICE (2 DAYS)

### Goal
Centralized, tested token calculation with all edge cases handled

### Success Criteria
✅ `TokenCalculator` service with comprehensive unit tests  
✅ All domain multipliers correctly applied  
✅ Language bonus correctly calculated  
✅ Safety net: tokens < 3 → free retry  
✅ Demo-ready: Show token earning in different scenarios

### Technical Tasks

**Day 1: Service Implementation**
- [ ] Create `TokenCalculator.ts`
  ```typescript
  class TokenCalculator {
    calculate(params: TokenParams): number {
      // Handle all edge cases
      // Apply multipliers correctly
      // Return floor(result)
    }
  }
  ```
- [ ] Implement domain multipliers:
  - Math: 1.2
  - Language: 0.9
  - Critical-Thinking: 1.0
  - Creativity: 0.8
- [ ] Add language bonus logic (0.1)
- [ ] Handle innovation (no multiplier)

**Day 2: Testing & Integration**
- [ ] Write comprehensive unit tests
  ```typescript
  test('Math domain thoughtful planning', () => {
    expect(calc({ base: 1, domain: 1.2 })).toBe(1);
  });
  
  test('Language domain efficient solution', () => {
    expect(calc({ base: 1, domain: 0.9 })).toBe(0);
  });
  
  test('Math + Spanish bonus', () => {
    expect(calc({ base: 1, domain: 1.2, langBonus: 0.1 })).toBe(1);
  });
  ```
- [ ] Test all examples from Master Design Framework
- [ ] Integrate into game logic (replace inline calculations)
- [ ] Verify: No regression in token earning rates

**Demo Script (Stage 3):**
```
1. Play Math scenario → Earn 1 token (thoughtful planning)
2. Show calculation: floor(1 × 1.2) = 1
3. Play Language scenario → Earn 0 tokens (encourage trying)
4. Show calculation: floor(1 × 0.9) = 0
5. Play Math in Spanish → Earn 1 token (dual challenge bonus)
6. Show calculation: floor(1 × 1.32) = 1
7. Discover novel strategy → Earn 2 tokens (innovation)
8. Show: "Token system is fair, transparent, and tested"
```

**Risk Mitigation:**
- Run token calculations in parallel (old system + new system)
- Compare results, log mismatches
- Feature flag: `ENABLE_NEW_TOKEN_CALCULATOR=true`
- Rollback plan: Revert to inline calculations if issues

---

## 💾 STAGE 4: REFLECTION GATE PERSISTENCE (2 DAYS)

### Goal
Reflection gate state persists across page refresh, preventing exploit

### Success Criteria
✅ Attempt count saved to localStorage per scenario+profile  
✅ Reflection gate appears on attempt 4 even after refresh  
✅ Gate responses queued locally if offline  
✅ Multi-profile isolation (tokens/attempts don't leak between profiles)  
✅ Demo-ready: Show gate persistence across refresh

### Technical Tasks

**Day 1: State Management**
- [ ] Create `ReflectionGateManager.ts`
  ```typescript
  class ReflectionGateManager {
    saveAttemptCount(scenarioId, profileId, attempts)
    getAttemptCount(scenarioId, profileId): number
    shouldShowGate(scenarioId, profileId): boolean
    clearGate(scenarioId, profileId)
  }
  ```
- [ ] Implement localStorage persistence
  - Key format: `reflection-gate:{profileId}:{scenarioId}`
- [ ] Add attempt tracking to game logic
- [ ] Test: Attempt 1-3 (free), attempt 4 (gate), refresh (gate persists)

**Day 2: Offline Queue & Multi-Profile**
- [ ] Implement reflection response queue (IndexedDB)
  ```typescript
  class ReflectionResponseQueue {
    async enqueue(response: ReflectionResponse)
    async flush(): Promise<void> // On reconnect
  }
  ```
- [ ] Add profile isolation checks
  - Token state per profile
  - Attempt count per profile
  - Reflection responses per profile
- [ ] Test profile switching (no leakage)
- [ ] Test offline mode (responses queued)

**Demo Script (Stage 4):**
```
1. Start scenario → Fail 3 times
2. On attempt 4 → Reflection gate appears
3. Refresh page → Gate still there (not reset)
4. Complete gate → Unlock retry
5. Switch to another profile → Fresh attempt count (isolated)
6. Go offline → Complete reflection → Response queued
7. Reconnect → Response uploads automatically
8. Show: "Progress is safe, state persists, profiles isolated"
```

**Risk Mitigation:**
- Backup to Firebase Firestore (localStorage can be cleared)
- Sync strategy: localStorage (fast) + Firebase (persistent)
- Monitor: localStorage quota usage
- Fallback: If localStorage full, use Firebase only

---

## 🎬 STAGE 5: FTUE PARENT ONBOARDING (5 DAYS)

### Goal
90-second parent onboarding that communicates value instantly

### Success Criteria
✅ Welcome screen with 60-second demo video  
✅ Video available in all 5 languages (EN/ES/HI/AR/DE)  
✅ Profile creation flow (name, age, avatar, language)  
✅ First scenario auto-selected by age  
✅ Parent notification after first scenario ("Sofia completed her first thinking moment!")  
✅ Demo-ready: Show full onboarding flow

### Technical Tasks

**Day 1-2: Demo Video Production**
- [ ] Write video script (60 seconds)
  - 0:00-0:10: "This is Maya, age 8"
  - 0:10-0:20: "Watch her make a choice..."
  - 0:20-0:30: "Notice: Maya pauses to think"
  - 0:30-0:40: "She tries differently"
  - 0:40-0:50: "Patterns emerge over time"
  - 0:50-0:60: "Thinking, made visible"
- [ ] Record video (screen recording + voiceover)
- [ ] Translate script to ES/HI/AR/DE
- [ ] Record dubbed versions OR add subtitles
- [ ] Compress video (target: <5MB per language)

**Day 3: Welcome Screen**
- [ ] Create `WelcomeScreen.tsx`
  ```typescript
  - Logo + tagline
  - "Watch 60-Second Demo" button (primary CTA)
  - "Skip to Setup" link (secondary)
  - Language switcher (top-right)
  ```
- [ ] Implement video player
  - Auto-detect language, load correct video
  - Subtitles support (if dubbed audio not ready)
  - Analytics: Track completion rate
- [ ] Add skip option (user can go straight to profile creation)

**Day 4: Profile Creation Flow**
- [ ] Create `ProfileCreationFlow.tsx`
  ```typescript
  Step 1: Child's name (text input)
  Step 2: Age (dropdown 3-17)
  Step 3: Avatar (grid of animals, animated on click)
  Step 4: Language (dropdown, pre-filled from device)
  Step 5: "Start Thinking!" button
  ```
- [ ] Add validation (name required, age required)
- [ ] Save profile to Firebase
- [ ] Auto-select first scenario by age
- [ ] Redirect to game

**Day 5: First Wow Moment**
- [ ] Auto-select first scenario:
  | Age | Scenario |
  |-----|----------|
  | 3-5 | "Teddy has a cookie" (sharing) |
  | 5-7 | "Santa's path" (simple) |
  | 8-10 | "Detective Maya" (deduction) |
  | 11+ | "Water contamination" (systems) |
- [ ] Track first scenario completion
- [ ] Send parent notification (Firebase Cloud Messaging)
  ```
  "🎉 Sofia just completed her first thinking moment!
  See what she learned in your dashboard."
  ```
- [ ] Test full flow (welcome → video → profile → first game → notification)

**Demo Script (Stage 5):**
```
1. Open app → Welcome screen with video
2. Click "Watch Demo" → 60-second video plays
3. Video ends → "Create Profile" button appears
4. Enter child info → Pick avatar → Select language
5. "Start Thinking!" → First scenario loads automatically
6. Child completes scenario → Celebration animation
7. Parent receives notification → Open dashboard
8. Dashboard shows: "First thinking moment captured!"
9. Show: "90 seconds from landing to first wow moment"
```

**Risk Mitigation:**
- A/B test: Video vs No Video (track conversion rates)
- Skip option: Always allow users to skip video
- Video hosting: Use CDN (not Firebase Storage) for fast load
- Fallback: If video fails, show static slides + text

---

## 📤 STAGE 6: VIRAL SHARE FEATURE (3 DAYS)

### Goal
Parent can share child's thinking moment to WhatsApp/social

### Success Criteria
✅ "Share Thinking Moment" prompt after high-quality reflection  
✅ Auto-generated shareable asset (image + text)  
✅ Multi-channel: WhatsApp, Instagram Stories, Facebook, Copy Link  
✅ Landing page optimized for conversion (15% visitor → trial)  
✅ Demo-ready: Show share flow end-to-end

### Technical Tasks

**Day 1: Trigger Logic**
- [ ] Implement share prompt logic
  ```typescript
  function shouldOfferShare(session: GameSession): boolean {
    return (
      session.ageGroup >= "8-10" &&
      session.reflectionQuality >= 0.8 &&
      session.sessionCount >= 5 &&
      session.novelStrategyDiscovered === true &&
      daysSinceLastShare >= 7
    );
  }
  ```
- [ ] Create `ShareThinkingMomentPrompt.tsx`
  - Modal UI (non-intrusive)
  - "Share Sofia's thinking moment?" message
  - "Yes, share!" / "Maybe later" buttons
- [ ] Track share offers (analytics)

**Day 2: Shareable Asset Generation**
- [ ] Create canvas-based asset generator
  ```typescript
  function generateShareAsset(session: GameSession): Canvas {
    // Child avatar + scenario thumbnail
    // Reflection quote
    // Growth metric (e.g., "Planning time +40%")
    // CTA: "See how we make thinking visible"
    // Link: thinkfeelplay.com/{lang}/shared/{id}
  }
  ```
- [ ] Render asset (1200x630 for social previews)
- [ ] Compress image (target: <500KB)
- [ ] Upload to CDN (Firebase Storage / Cloudflare)

**Day 2 (Continued): Share Channels**
- [ ] Implement WhatsApp share
  ```typescript
  const url = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
  window.open(url, '_blank');
  ```
- [ ] Implement Instagram Stories (Web Share API)
- [ ] Implement Facebook (Web Share API)
- [ ] Implement Copy Link (clipboard API)

**Day 3: Landing Page**
- [ ] Create landing page route: `/shared/:thinkingMomentId`
- [ ] Fetch thinking moment data (public Firestore doc)
- [ ] Render:
  - Shared asset (full detail)
  - 60-second demo video
  - Social proof ("Join 50,000 families")
  - CTA: "Start 7-day free trial"
- [ ] Implement language detection (visitor's browser)
- [ ] Add analytics (track conversion rate)

**Demo Script (Stage 6):**
```
1. Child completes scenario with high-quality reflection
2. Parent sees prompt: "Share Sofia's thinking moment?"
3. Click "Yes, share!" → Preview shareable asset
4. Click "WhatsApp" → Asset + link sent to WhatsApp
5. Friend receives message → Clicks link
6. Landing page opens (auto-detects friend's language)
7. Friend watches demo video → Clicks "Try Free"
8. Friend signs up → Organic growth achieved
9. Show: "Viral loop converts 15% of visitors to trial"
```

**Risk Mitigation:**
- Privacy: Only share with explicit parent consent
- Anonymize: Don't include last name or school
- Opt-out: Parent can disable sharing in settings
- Monitor: Track which channels drive most conversions

---

## 📊 STAGE 7: TEACHER DASHBOARD PHASE 1 (5 DAYS)

### Goal
View-only teacher dashboard with class insights and individual student profiles

### Success Criteria
✅ Class Overview Dashboard (engagement, domain performance, patterns)  
✅ Individual Student Insights (strengths, growth areas, reflections)  
✅ Export capabilities (CSV, PDF, IEP reports)  
✅ Language switcher on all teacher screens  
✅ Demo-ready: Show full teacher workflow

### Technical Tasks

**Day 1-2: Class Overview Dashboard**
- [ ] Create `TeacherDashboard.tsx`
  ```typescript
  - Header: Class name, student count, date range
  - Language switcher (top-right)
  - Engagement metrics:
    - Active students (%)
    - Avg sessions per student
    - Avg time per session
  - Domain performance heatmap:
    - Critical Thinking, Social-Emotional, Math
    - Color-coded bars (0-10 scale)
  - Planning skills distribution:
    - Advanced, Developing, Emerging (%)
    - Bar chart visualization
  ```
- [ ] Fetch class data from Firebase
  - Query: All students in teacher's class(es)
  - Aggregate metrics (frontend or Cloud Function)
- [ ] Implement date range selector (this week, this month, all time)
- [ ] Add loading states, error states

**Day 3: Individual Student Insights**
- [ ] Create `StudentInsightPanel.tsx`
  ```typescript
  - Student name, age, avatar
  - This month's highlights:
    - Planning time change (%)
    - Novel strategies discovered
    - Reflection quality (percentile)
  - Strengths & growth areas
  - Recent reflection quotes (text)
  ```
- [ ] Implement student selector (dropdown or click from grid)
- [ ] Fetch individual student data
- [ ] Render insights with visualizations (charts, badges)

**Day 4: Export Capabilities**
- [ ] Implement CSV export
  ```typescript
  function exportToCSV(classData: ClassData): void {
    // Columns: Student Name, Age, Domain Scores, Planning Time, etc.
    // Generate CSV blob
    // Trigger download
  }
  ```
- [ ] Implement PDF export (1-page "Thinking Profile")
  ```typescript
  function generateStudentProfile(student: Student): PDF {
    // Use jsPDF or similar
    // Include: Name, avatar, strengths, growth areas, chart
  }
  ```
- [ ] Add IEP Evidence report template
- [ ] Add Gifted Recommendation report template

**Day 5: Polish & Testing**
- [ ] Add loading skeletons (Suspense)
- [ ] Implement error boundaries
- [ ] Test with multiple classes (teacher with 3+ classes)
- [ ] Test with large class (30+ students)
- [ ] Test export with different data sizes
- [ ] Mobile responsive design (tablet-first for teachers)

**Demo Script (Stage 7):**
```
1. Teacher logs in → See class list
2. Select "5th Grade, Ms. Chen" → Class Overview loads
3. Language switcher → Change to Spanish (all labels translate)
4. Show engagement metrics → "24/28 students active"
5. Show domain heatmap → "Social-Emotional 10/10"
6. Click student "Sofia Martinez" → Individual insights
7. Show growth: "Planning time +40%"
8. Show reflection quote (teacher reads)
9. Click "Export CSV" → Download all student data
10. Click "Export PDF" → Download Sofia's profile
11. Show: "Teacher sees every child's thinking patterns"
```

**Risk Mitigation:**
- Permissions: Verify teacher can only see their assigned classes
- Privacy: No personal identifiable info in exports (just first name + ID)
- Performance: Paginate large classes (30+ students)
- Caching: Cache class data (refresh every 5 minutes)

---

## ✅ ACCEPTANCE CRITERIA (ALL STAGES)

### Build Safety Checklist
- [ ] All TypeScript errors resolved (`npm run typecheck`)
- [ ] All unit tests passing (`npm test`)
- [ ] No console errors in browser
- [ ] Build succeeds (`npm run build`)
- [ ] App loads without crashes
- [ ] Existing features still work (regression test)

### Demo Readiness Checklist
- [ ] Feature is visible (not hidden behind config)
- [ ] Feature works on first try (no bugs in happy path)
- [ ] UI is polished (animations, loading states, error states)
- [ ] Works on mobile + desktop
- [ ] Works in all 5 languages (EN/ES/HI/AR/DE)
- [ ] Demo script practiced (< 2 minutes per stage)

### Data Safety Checklist
- [ ] No data loss (migrations tested)
- [ ] Rollback plan documented (how to undo)
- [ ] Firebase rules updated (if needed)
- [ ] Backup taken before deployment
- [ ] Analytics tracking added (measure impact)

---

## 🚦 DEPLOYMENT STRATEGY

### Branch Strategy
```
main (production)
  ↑
develop (staging)
  ↑
feature/stage-1-language-switcher
feature/stage-2-error-states
feature/stage-3-token-calculator
... (one branch per stage)
```

### Deployment Flow
1. **Develop in feature branch**
2. **Merge to develop** (staging environment)
3. **Test in staging** (QA + manual testing)
4. **Merge to main** (production)
5. **Monitor for 24 hours** (error rates, user feedback)
6. **If issue:** Rollback main to previous commit
7. **If stable:** Proceed to next stage

### Feature Flags (Gradual Rollout)
```typescript
const featureFlags = {
  ENABLE_UNIVERSAL_LANGUAGE_SWITCHER: true,  // Stage 1
  ENABLE_GRACEFUL_DEGRADATION: true,         // Stage 2
  ENABLE_NEW_TOKEN_CALCULATOR: true,         // Stage 3
  ENABLE_REFLECTION_GATE_PERSISTENCE: true,  // Stage 4
  ENABLE_NEW_FTUE: true,                     // Stage 5
  ENABLE_VIRAL_SHARE: true,                  // Stage 6
  ENABLE_TEACHER_DASHBOARD_V2: true,         // Stage 7
};
```

**Gradual Rollout:**
- Week 1: Enable for 10% of users
- Week 2: Enable for 50% of users
- Week 3: Enable for 100% of users
- Monitor: Conversion rates, error rates, user feedback

---

## 📈 SUCCESS METRICS

### Stage 1: Language Switcher
- **Adoption:** % of users who change language (target: 30%)
- **Engagement:** Session length with switcher vs without (target: +10%)
- **Vocabulary:** Words looked up per session (target: 5+)

### Stage 2: Error States
- **Reliability:** % of sessions without crashes (target: 99.9%)
- **Recovery:** % of offline sessions that sync successfully (target: 95%)
- **Asset Failures:** % of asset loads that fail gracefully (target: 100%)

### Stage 3: Token Calculator
- **Accuracy:** % of token calculations that match expected (target: 100%)
- **Fairness:** Token earn rate variance across domains (target: within design spec)
- **Performance:** Calculation time (target: <1ms)

### Stage 4: Reflection Gate
- **Persistence:** % of gates that persist across refresh (target: 100%)
- **Completion:** % of users who complete gate vs abandon (target: 80%+)
- **Multi-Profile:** % of profile switches without leakage (target: 100%)

### Stage 5: FTUE
- **Conversion:** % of visitors who watch demo (target: 80%)
- **Activation:** % of visitors who complete profile (target: 60%)
- **Wow Moment:** % of new users who complete first scenario (target: 90%)

### Stage 6: Viral Share
- **Offer Rate:** % of sessions eligible for share (target: 10%)
- **Share Rate:** % of offers that result in share (target: 30%)
- **Conversion:** % of shared link clicks that start trial (target: 15%)

### Stage 7: Teacher Dashboard
- **Adoption:** % of teachers who log in weekly (target: 80%)
- **Export:** % of teachers who export data monthly (target: 50%)
- **Satisfaction:** Teacher NPS score (target: 50+)

---

## 🎉 COMPLETION CHECKLIST

When all stages are complete:

- [ ] Master Design Framework v3.3 fully implemented
- [ ] Language switcher on every screen
- [ ] Error states handled gracefully
- [ ] Token system tested and accurate
- [ ] Reflection gates persist reliably
- [ ] FTUE converts visitors to users
- [ ] Viral loop drives organic growth
- [ ] Teacher dashboard provides value
- [ ] All demos practiced and polished
- [ ] Metrics dashboards set up
- [ ] Team trained on new features
- [ ] Documentation updated
- [ ] Launch announcement prepared

**Next Milestone:** Public Beta Launch (Q2 2026)

---

**Questions or concerns?** Contact: Manoj Singh (CEO) | Product Team | Engineering Lead
