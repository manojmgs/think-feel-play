# 🎮 PARENT CONTROLS — VISUAL GUIDE V3.0
## Think-Feel-Play — Quick Reference for Parent Features

**Version:** 3.0  
**Updated:** February 4, 2026  
**For:** Parents Managing In-Game Controls & Settings
**Status:** ✅ IMPLEMENTED - V3 Redesign Complete

---

## 🎨 V3.0 IMPLEMENTATION STATUS

### ✅ COMPLETED FEATURES
1. **EditChildProfileModal Integration**
   - ✅ Avatar constants (36+ avatars grouped by age)
   - ✅ handleSaveChildProfile handler with language sync
   - ✅ Modal rendering in ParentDashboard
   - ✅ Mobile-first bottom sheet design
   - ✅ Settings persistence (localStorage + cloud sync)

2. **Language Settings Sync**
   - ✅ Language changes apply immediately via LanguageContext
   - ✅ Profile updates sync to cloud via updateProfile()
   - ✅ UI reflects changes instantly after save

3. **Profile Management**
   - ✅ Edit name, avatar, age
   - ✅ Configure screen time limits
   - ✅ Set allowed game categories
   - ✅ Adjust difficulty caps
   - ✅ Select language preferences

4. **UX Improvements**
   - ✅ Tabbed interface (Profile | Settings)
   - ✅ Large touch targets (48px minimum)
   - ✅ Segmented controls for quick selection
   - ✅ Visual feedback with toasts
   - ✅ Mobile-responsive bottom sheets

### 🎯 ARCHITECTURE DECISIONS

**Modal Architecture:**
- Uses `EditChildProfileModal` component (dedicated, reusable)
- Renders conditionally based on `showEditChild` state
- Receives `selectedChild`, `AVAILABLE_AVATARS`, `onSave` handler

**Data Flow:**
```
Parent clicks Edit
  ↓
showEditChild = true
  ↓
EditChildProfileModal opens
  ↓
Parent makes changes
  ↓
onSave → handleSaveChildProfile
  ↓
1. updateProfile() → Cloud sync
2. setLanguage() → Apply language immediately
3. setAllChildren() → Update local state
4. toast() → Visual feedback
5. setShowEditChild(false) → Close modal
  ↓
Dashboard reflects changes instantly
```

**Settings Persistence:**
- **Local:** `localStorage` (`pequemente_child_settings_${childId}`)
- **Cloud:** Synced via `updateProfile()` from `usePlayerProfile` hook
- **Language:** Applied immediately to `LanguageContext`

---

## 📱 GAME CONTROLS (Always Visible)

```
┌─────────────────────────────────────────────────────────┐
│                              [<] [EN▼] [💬] [⛶] [🔒]    │  ← Top-right controls
│                                                          │
│                     GAME CONTENT                         │
│                 (Think & Feel, Logic Detectives,         │
│                  Money Matters, Real World, etc.)        │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Control Icons

| Icon | Control | What It Does |
|------|---------|-------------|
| **[<]** | Back button | Return to game menu or previous screen |
| **[EN▼]** | Language switcher | Change between en, es, hi, ar, de |
| **[💬]** | TTS toggle | Tap to hear text (ages 8+) / Always-on (ages 3-7) |
| **[⛶]** | Fullscreen toggle | Enter/exit fullscreen mode |
| **[🔒]** | Parent access | Requires PIN to open parent controls |

---

## 🔒 PARENT ACCESS FLOW

### Step 1: Click Parent Button

```
Child is playing game
         ↓
Parent taps [🔒] button
         ↓
PIN Dialog appears
```

### Step 2: Enter PIN

```
┌──────────────────────────────────┐
│   🔒 Parent Access               │
│                                  │
│   Enter 4-digit PIN:             │
│   [● ● ● ●]                      │
│                                  │
│   Forgot PIN? [Reset via Email]  │
│                                  │
│   [Cancel]  [Unlock]             │
└──────────────────────────────────┘
```

**Default PIN:** Set during first child profile creation  
**Forgot PIN?** Email sent to parent's registered email

### Step 3: Access Granted

```
┌────────────────────────────────────────────────────────┐
│ 🛡️ Parent Controls — Sofia (Age 7)                     │
├────────────────────────────────────────────────────────┤
│  [Permissions] [Voice/TTS] [Time Limits] [Privacy]     │
├────────────────────────────────────────────────────────┤
│ CURRENT SESSION:                                       │
│ Pillar: Emotional Intelligence (EQ)                    │
│ Time played today: 18 minutes / 30 minutes allowed     │
│ Questions completed: 4                                 │
│                                                        │
│ [Pause Session] [End Session] [View Dashboard]        │
└────────────────────────────────────────────────────────┘
```

---

## 🎯 MENU PERMISSIONS TAB

### Default Settings (New Child Profile)

```
┌────────────────────────────────────────┐
│ Menu Permissions                       │
├────────────────────────────────────────┤
│ Free Pillars:                          │
│ ✅ Emotional Intelligence (EQ)         │
│ ✅ Logical Reasoning (LOGIC)           │
│                                        │
│ Premium Pillars:                       │
│ 🔒 Financial Literacy (FIN)            │
│ 🔒 Life Mastery (LIFE)                 │
│ 🔒 Digital & Tech Thinking (TECH)      │
│ 🔒 Social & Civic Responsibility       │
│                                        │
│ [Upgrade to Premium →]                 │
│                                        │
│ Other Features:                        │
│ ✅ Achievements & Milestones           │
│ ✅ Progress Tracker                    │
│ ❌ Self-Comparison (Off for ages 3-5)  │
│ ❌ Leaderboards (Never - Privacy)      │
└────────────────────────────────────────┘
```

**What This Means:**
- **Free pillars:** Always accessible (EQ + LOGIC)
- **Premium pillars:** Locked unless subscribed
- **Self-comparison:** Auto-enabled at age 6+ (can disable)
- **Leaderboards:** Never available (we don't compare children)

---

### Child Menu View (Age-Dependent)

**Ages 3-5 (Tiny Explorers):**

```
┌─────────────────────────────────────────┐
│    Hi Sofia! 👧                         │
│                                         │
│   [💜 Think & Feel]  (EQ)               │
│   "How do you feel?"                    │
│                                         │
│   [🧩 Logic Detectives]  (LOGIC)        │
│   "Let's solve puzzles!"                │
│                                         │
│   [🏆 My Stickers]                      │
│   "You earned 3 stickers!"              │
└─────────────────────────────────────────┘
```

**Ages 8-10 (Young Thinkers):**

```
┌─────────────────────────────────────────┐
│    Welcome, Sofia! 👧                   │
│                                         │
│   FREE:                                 │
│   [💜 Think & Feel]  [🧩 Logic]         │
│                                         │
│   PREMIUM:                              │
│   [💰 Money Matters]  🔒 Unlock         │
│   [🏠 Real World]     🔒 Unlock         │
│   [💻 Tech Detectives] 🔒 Unlock        │
│   [🤝 Community]      🔒 Unlock         │
│                                         │
│   Progress: 145 sessions | 5-day streak │
└─────────────────────────────────────────┘
```

**Ages 14-17 (Teens):**

```
┌─────────────────────────────────────────┐
│    Sofia                                │
│                                         │
│   YOUR THINKING PILLARS:                │
│   [💜 Emotional Intelligence]           │
│   [🧩 Logical Reasoning]                │
│   [💰 Financial Literacy]     🔒        │
│   [🏠 Life Mastery]          🔒        │
│   [💻 Digital Thinking]       🔒        │
│   [🤝 Civic Responsibility]   🔒        │
│                                         │
│   This week: 7 sessions | 85% mastery   │
│   [View Your Progress →]                │
└─────────────────────────────────────────┘
```

---

## 🔊 VOICE/TTS SETTINGS TAB

### For Ages 3-7 (TTS Mandatory)

```
┌────────────────────────────────────────┐
│  Voice/TTS Settings                    │
├────────────────────────────────────────┤
│  ⚠️ TTS is MANDATORY for ages 3-7      │
│     (Most children can't read yet)     │
│                                        │
│  Voice System:  [Web Speech API ▼]     │
│                                        │
│  Voice: [Child-friendly (en-US) ▼]     │
│                                        │
│  Speed: 1.0x                           │
│  [0.75x] [1.0x] [1.25x]               │
│                                        │
│  Auto-Play:  ✅ ON (Cannot disable)    │
│                                        │
│  If TTS fails:                         │
│  ☐ Show error and block gameplay       │
│  ☑ Fall back to visual text only       │
└────────────────────────────────────────┘
```

### For Ages 8+ (TTS Optional)

```
┌────────────────────────────────────────┐
│  Voice/TTS Settings                    │
├────────────────────────────────────────┤
│  TTS Enabled:  [✓ ON]                  │
│                                        │
│  Voice System:  [Web Speech API ▼]     │
│  Options: Web Speech API, ElevenLabs   │
│                                        │
│  Voice: [Natural (en-US) ▼]            │
│                                        │
│  Speed: 1.0x                           │
│  [0.75x] [1.0x] [1.25x]               │
│                                        │
│  Auto-Play:  [☐ OFF]                   │
│  (Child taps 💬 icon to hear)          │
│                                        │
│  Cache: 23/50 entries (46% full)       │
│  [Clear TTS Cache]                     │
└────────────────────────────────────────┘
```

**What the Options Mean:**

| Setting | Ages 3-7 | Ages 8+ | What It Does |
|---------|----------|---------|-------------|
| **TTS Enabled** | Always ON | Can toggle | Turn voice on/off |
| **Voice System** | Web Speech API | Web Speech or ElevenLabs* | Which TTS engine to use |
| **Voice** | Child-friendly | Natural or Custom | Voice persona |
| **Speed** | 0.75x - 1.25x | 0.75x - 1.25x | Reading speed |
| **Auto-Play** | Always ON | Can disable | Auto-read questions or tap-to-hear |

*ElevenLabs = Premium feature (better quality, child voices)

---

## ⏱️ TIME LIMITS TAB

```
┌────────────────────────────────────────┐
│  Time Limits                           │
├────────────────────────────────────────┤
│  Daily Play Limit:                     │
│  [30] minutes per day                  │
│                                        │
│  Time Window: (Optional)               │
│  From: [4:00 PM ▼]  To: [7:00 PM ▼]    │
│  ☐ Enforce time window                 │
│                                        │
│  Session Length:                       │
│  Ages 3-5:   Max 15 minutes            │
│  Ages 5-7:   Max 20 minutes            │
│  Ages 8-10:  Max 25 minutes            │
│  Ages 11-13: Max 30 minutes            │
│  Ages 14-17: Max 40 minutes            │
│  (Auto-set based on age)               │
│                                        │
│  Current Status:                       │
│  Today: 18 / 30 minutes used           │
│  Last session: 18 minutes              │
│                                        │
│  [Reset Daily Limit]                   │
└────────────────────────────────────────┘
```

**Enforcement:**
- When limit reached → Session ends gracefully
- Warning at 5 minutes remaining
- Progress is saved before forced exit

---

## 🔐 PRIVACY & AI TAB

```
┌────────────────────────────────────────┐
│  Privacy & AI Settings                 │
├────────────────────────────────────────┤
│  AI Features: (Premium Only)           │
│  ☑ AI-generated conversation starters  │
│  ☑ AI insights in dashboard            │
│  ☐ Disable all AI (use Rule Engine)    │
│                                        │
│  Data Collection:                      │
│  ☑ Track progress for analytics        │
│  ☑ Share with teacher (if enrolled)    │
│  ☐ Opt out of anonymized research      │
│                                        │
│  AI Logs:                              │
│  Auto-purge after: 30 days (COPPA)     │
│  Last purge: Jan 15, 2026              │
│                                        │
│  Self-Comparison:                      │
│  ☑ Show week-over-week progress        │
│  ☐ Disable all self-comparison charts  │
│                                        │
│  NEVER:                                │
│  ❌ Compare with other children        │
│  ❌ Public leaderboards                │
│  ❌ Share data with 3rd parties        │
└────────────────────────────────────────┘
```

---

## 🎮 COMPLETE GAME FLOW

```
Parent Dashboard
    ↓
Select Child Profile (Sofia, age 7)
    ↓
Child selects game mode
├─ 💜 Think & Feel (EQ) ✅
├─ 🧩 Logic Detectives (LOGIC) ✅
├─ 💰 Money Matters (FIN) 🔒 Premium
└─ 🏠 Real World (LIFE) 🔒 Premium
    ↓
Game Starts
├─ Fullscreen (auto on mobile)
├─ TTS auto-plays (ages 3-7)
└─ Controls visible: [<] [EN▼] [💬] [⛶] [🔒]
    ↓
During Gameplay:
├─ Child answers questions
├─ TTS reads scenario (ages 3-7) or tap 💬 (ages 8+)
├─ Timer shows remaining session time
└─ Progress auto-saved every question
    ↓
Parent clicks [🔒]
    ↓
Enter PIN
    ↓
Parent Controls Open:
├─ Tab 1: Permissions (unlock/lock pillars)
├─ Tab 2: Voice/TTS (speed, voice, auto-play)
├─ Tab 3: Time Limits (daily max, time window)
├─ Tab 4: Privacy & AI (data, self-comparison)
└─ Bottom: [Pause] [End Session] [Dashboard]
    ↓
Parent clicks "Done"
    ↓
Back to game (changes applied)
    ↓
Session ends when:
├─ Child clicks "Finish"
├─ Time limit reached
└─ Parent clicks "End Session"
    ↓
Session Summary Screen:
├─ Questions completed: 4
├─ New masteries: LOGIC_PATTERNS ⭐
├─ Planning time avg: 8.5 seconds
├─ Next suggestion: "Try LOGIC_COMPARING!"
└─ [Back to Menu]
```

---

## 🎯 COMMON USE CASES

### 1. Slow Down Voice (Child Struggles)

**Problem:** Sofia can't keep up with the voice reading speed.

**Solution:**
1. Tap [🔒] button
2. Enter PIN
3. Go to "Voice/TTS" tab
4. Select **0.75x (Slow)**
5. Tap "Done"

**Result:** All questions now read 25% slower.

---

### 2. Disable Auto-Play (Ages 8+)

**Problem:** Your 10-year-old wants to read independently.

**Solution:**
1. Tap [🔒] button
2. Enter PIN
3. Go to "Voice/TTS" tab
4. Toggle **Auto-Play OFF**
5. Tap "Done"

**Result:** Child taps 💬 icon when they want to hear text.

---

### 3. Extend Time Limit (Special Occasion)

**Problem:** It's Saturday and you want Sofia to play longer.

**Solution:**
1. Tap [🔒] button
2. Enter PIN
3. Go to "Time Limits" tab
4. Change daily limit from **30** to **45** minutes
5. Tap "Done"

**Result:** Sofia can play 45 minutes today. Resets tomorrow.

---

### 4. Unlock Premium Pillar (After Upgrade)

**Problem:** You just subscribed to Premium. Need to unlock Money Matters.

**Solution:**
1. **Subscription updates automatically** (no action needed)
2. Next time Sofia opens the game → Premium pillars unlocked
3. If locked, tap [🔒] → "Permissions" → Verify subscription status

**Result:** Sofia sees all 6 pillars available.

---

### 5. Switch to Spanish (Language Practice)

**Problem:** You want Sofia to practice Spanish.

**Solution:**
1. **Child can do this themselves!**
2. Tap **[EN▼]** in top-right
3. Select **🇪🇸 Spanish**

**Result:** 
- UI switches to Spanish immediately
- Questions in Spanish
- TTS reads in Spanish voice
- Progress tracked separately per language (optional)

---

### 6. Disable AI (Privacy Concerns)

**Problem:** You don't want AI-generated suggestions.

**Solution:**
1. Tap [🔒] button
2. Enter PIN
3. Go to "Privacy & AI" tab
4. Check **"Disable all AI"**
5. Tap "Done"

**Result:** 
- Suggestions come from Rule Engine only (not AI)
- No AI conversation starters
- Dashboard shows basic analytics only

---

## 🔐 SECURITY & SAFETY

### PIN Protection

**Default Setup:**
- Set during first child profile creation
- 4-digit numeric PIN
- Required for all parent controls

**Forgot PIN?**
1. Tap "Forgot PIN?" on PIN dialog
2. Email sent to parent's registered email
3. Click reset link
4. Set new PIN

**Lock Timeout:**
- **3 incorrect attempts** → 30-second cooldown
- **5 incorrect attempts** → 5-minute cooldown
- **10 incorrect attempts** → Account locked (contact support)

**Auto-Lock:**
- Parent controls auto-lock after **2 minutes** of inactivity
- PIN required to re-enter

---

### Child Safety Features

**Built-In:**
✅ **No external links** in game content  
✅ **No chat features** (never talking to strangers)  
✅ **No social features** (no comparing with other kids)  
✅ **No ads** (ad-free experience)  
✅ **Age-appropriate content** (filtered by age group)  
✅ **TTS mandatory** for ages 3-7 (accessibility)  
✅ **Time limits enforced** (screen time management)  

**Content Safety:**
✅ All questions reviewed by child psychologist  
✅ No violence, no mature themes  
✅ Positive feedback only (never "you're wrong")  
✅ Consequence-based learning (not punishment)  

---

## 📊 PARENT DASHBOARD INTEGRATION

### Quick Access from Dashboard

```
Parent Dashboard
    ↓
Children Tab
    ↓
Sofia's Card → [⚙️ Settings]
    ↓
┌─────────────────────────────────┐
│ Sofia's Settings                │
│                                 │
│ [Basic Info]                    │
│ [Permissions]                   │
│ [Voice/TTS]                     │
│ [Time Limits]                   │
│ [Privacy & AI]                  │
│                                 │
│ [Delete Profile]                │
└─────────────────────────────────┘
```

Same settings available:
- From in-game parent controls ([🔒] button)
- From parent dashboard (Settings page)
- Changes sync instantly

---

## 🌍 LANGUAGE SUPPORT

### Supported Languages

| Language | Code | Flag | Voice | Status |
|----------|------|------|-------|--------|
| **English** | en | 🇬🇧 | Yes | ✅ Full |
| **Spanish** | es | 🇪🇸 | Yes | ✅ Full |
| **Hindi** | hi | 🇮🇳 | Yes | ✅ Full |
| **Arabic** | ar | 🇸🇦 | Yes | ✅ Full (RTL) |
| **German** | de | 🇩🇪 | Yes | ✅ Full |

**RTL Support (Arabic):**
- Entire UI flips right-to-left
- Questions, choices, feedback all RTL
- TTS reads in Arabic

**Switching Languages:**
- Child can switch anytime (top-right [EN▼])
- No parent permission needed
- Instant UI update
- Progress tracked per language (optional setting)

---

## ✅ QUICK CHECKLIST

### For Parents:
- [ ] Know your 4-digit PIN
- [ ] Understand TTS is mandatory for ages 3-7
- [ ] Set appropriate daily time limit
- [ ] Review privacy settings (AI on/off)
- [ ] Know how to access controls during game ([🔒] button)
- [ ] Can unlock Premium pillars after subscription
- [ ] Can view session summary after gameplay

### For Children:
- [ ] Know which game modes they can access
- [ ] Understand locked items need parent ([🔒] symbol)
- [ ] Can change language anytime ([EN▼])
- [ ] Can hear text anytime (ages 8+: tap 💬)
- [ ] Know when time limit warning appears (5 min left)
- [ ] See progress after each session

---

## 🆘 TROUBLESHOOTING

### "TTS Not Working"

**Ages 3-7:**
1. Check browser supports Web Speech API (Chrome, Edge, Safari)
2. Allow microphone/audio permissions
3. Check internet connection
4. Try different voice in Voice/TTS settings
5. If persists → Switch to fallback (visual text only)

**Ages 8+:**
1. Check TTS is enabled (Voice/TTS → TTS Enabled: ON)
2. Tap 💬 icon to manually trigger
3. Clear TTS cache (Voice/TTS → Clear TTS Cache)

---

### "Premium Pillars Still Locked After Upgrade"

1. Refresh page (pull down on mobile)
2. Log out and log back in
3. Check subscription status (Dashboard → Account → Subscription)
4. Wait 5 minutes for server sync
5. Contact support: support@think-feel-play.com

---

### "Time Limit Not Working"

1. Check time limit is set (Time Limits tab)
2. Verify current time is within allowed window
3. Check if "Enforce time window" is enabled
4. Refresh session (end and restart)
5. Check parent dashboard for session history

---

### "Forgot PIN"

1. Tap "Forgot PIN?" on PIN dialog
2. Check email for reset link
3. Click link → Set new PIN
4. If no email → Check spam folder
5. Still stuck? Contact support with account email

---

## 📞 SUPPORT

**Technical Issues:** support@think-feel-play.com  
**Billing Questions:** billing@think-feel-play.com  
**Feature Requests:** feedback@think-feel-play.com  

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Jan 2026 | Initial guide (basic controls) |
| **2.0** | **Feb 1, 2026** | **Major update: 6 pillars, TTS system (Web Speech + ElevenLabs), age-appropriate controls, Premium/Free tiers, Privacy & AI tab, time limits per age, language support, security features, complete game flow, use cases, troubleshooting.** |

---

**All controls designed for easy access, maximum safety, and age-appropriate learning. 🎮👨‍👩‍👧‍👦**

# 🎨 PARENT DASHBOARD REDESIGN STRATEGY (V3.0 - "Family Success Hub")

## Design Philosophy: "Clean, Warm, Insightful"

We are shifting from a standard dashboard to a **Family Success Hub**.
The key is to create an emotional connection ("wow") while keeping critical data accessible.

### Core Visual Principles
1.  **Warmth & Playfulness:** Move away from clinical "admin" whites/grays. Use soft gradients (Rose/Blue/Amber) and large emojis.
2.  **Mobile-First Card Architecture:** Everything is a touch-friendly card. Cards stack gracefully on mobile.
3.  **Glanceability:** Big numbers for Score/Streak. Small text for details.
4.  **Action-Oriented:** Every insights section ends with a "Play Now" or "Try This" button.

---

## 📱 REDESIGNED DASHBOARD LAYOUT

### 1. The "Greeting" Header (Sticky Top)
*   **Left:** Large Child Avatar + Name + "Level Badge" (e.g., 🦁 Leo • Explorer)
*   **Right:** Quick Actions: ✏️ Edit | 🔄 Sync Status | ⚙️ Settings
*   **Background:** Glassmorphism with a subtle ambient gradient glow matching the child's theme.

### 2. "Focus Mode" Carousel (Layer 1 - The 'Now')
*   Horizontal swipeable cards on mobile:
    *   **Card 1: Resume Journey:** "Continue where you left off" + Play Button.
    *   **Card 2: Daily Win:** "Leo mastered Empathy today! 🎉"
    *   **Card 3: Conversation Starter:** "Ask: 'How did you solve that puzzle?'"

### 3. "The 6 Pillars" Grid (Layer 2 - The 'Progress')
*   **Grid Layout:** 2 columns on mobile, 3 on desktop.
*   **Visual Cards:**
    *   [ ❤️ EQ ] Circular Progress + "On Track" Badge
    *   [ 🧩 Logic ] Circular Progress + "Level Up!" Badge
    *   [ 💰 Fin ] Lock Icon / "Unlock Premium" (Subtle upsell)
*   **Theme:** Each pillar has a distinct soft color bg (Rose for EQ, Blue for Logic, etc.).

### 4. "Growth Journey" (Layer 3 - The 'Timeline')
*   Vertical timeline showing unlocked nodes.
*   "Recent Activity" list simplified to last 3 items with clear icons.

---

## 🛠️ MODAL & POPUP UX OVERHAUL

### Problem
*   Current modals are cramped on mobile, hard to scroll, and use tiny checkboxes.

### Solution: "Bottom Sheets" & Toggles (Implemented)
*   **Mobile:** Use **Bottom Drawer / Full-screen Sheet** instead of center modal.
*   **Navigation:** Split unrelated content into Tabs (e.g., "Profile" vs "Settings").
*   **Inputs:** Large touch targets (min 48px height).
*   **Selectors:** Replace dropdowns with **Segmented Controls (Chips)** for < 5 options (Difficulty, Time).
*   **Visuals:** Use icons/emojis for categories instead of just text labels.
*   **Footer:** Sticky "Save" button ensures action is always available.

---
