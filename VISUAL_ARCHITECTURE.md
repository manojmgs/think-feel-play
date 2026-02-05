# 🎨 PARENT DASHBOARD V3.0 — VISUAL ARCHITECTURE

**Date:** February 4, 2026  
**Status:** ✅ IMPLEMENTED

---

## 📱 SCREEN LAYOUT

```
┌─────────────────────────────────────────────────────────────┐
│  🏠 pequeMente                    ☁️ Synced  🔔  ⏰  👤      │ ← Sticky Header
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  🦁  Sofia                                        ⚙️ Edit    │ ← Child Greeting
│      Level 5 Explorer • Age 7 • 5-7 Band                    │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐   │
│  │ 🎮 Resume     │  │ 🎉 Daily Win  │  │ 💬 Talk        │   │ ← Focus Mode
│  │ Continue      │  │ Empathy ⭐    │  │ Ask about...   │   │   Carousel
│  │ Think & Feel  │  │               │  │                │   │
│  └───────────────┘  └───────────────┘  └───────────────┘   │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  6 THINKING PILLARS                                          │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │ ❤️  EQ   │  │ 🧩 Logic │  │ 💰 Fin   │                  │ ← Pillars Grid
│  │ ●●●●●○   │  │ ●●●●○○   │  │ 🔒 Lock  │                  │
│  │ 85%      │  │ 75%      │  │ Premium  │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │ 🏠 Life  │  │ 💻 Tech  │  │ 🤝 Civic │                  │
│  │ 🔒 Lock  │  │ 🔒 Lock  │  │ 🔒 Lock  │                  │
│  │ Premium  │  │ Premium  │  │ Premium  │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  📊 THIS WEEK'S HIGHLIGHTS                                   │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │ Sessions │  │  Score   │  │  Skills  │                  │ ← Stats Cards
│  │    7     │  │   245    │  │    12    │                  │
│  │  +2 ↑    │  │  +45 ↑   │  │  areas   │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  🎮 GAME PROGRESS                                            │
│                                                              │
│  Think & Feel      15 sessions  Avg: 78%  Trend: ↑          │ ← Game List
│  Logic Detective    8 sessions  Avg: 82%  Trend: ↑          │
│  Tower of Hanoi     3 sessions  Avg: 65%  Trend: →          │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  💬 CONVERSATION STARTERS                                    │
│                                                              │
│  "What was your favorite part of the game today?"            │ ← Talk Prompts
│  "Ask Sofia about a tricky problem she solved!"             │
│  "How did you feel when you got something right?"            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔘 EDIT MODAL — DESKTOP VIEW

```
┌─────────────────────────────────────────────────────────────┐
│  🔒 Edit Sofia                                          ✕    │ ← Header
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────┬──────────────────────────────────┐    │
│  │  👤 Profile      │  ⚙️ Settings                     │    │ ← Tabs
│  └──────────────────┴──────────────────────────────────┘    │
│                                                              │
│  Display Name                                                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Sofia                                                 │  │ ← Name Input
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  Choose Avatar                                               │
│  ┌───┬───┬───┬───┬───┐                                      │
│  │🐰 │🐻 │🦊 │🐱 │🐶 │                                      │
│  ├───┼───┼───┼───┼───┤                                      │ ← Avatar Grid
│  │🐼 │🧒 │👧 │👦 │🦁 │  (🦁 = selected)                     │
│  ├───┼───┼───┼───┼───┤                                      │
│  │🐯 │🦄 │🐉 │🦖 │🚀 │                                      │
│  └───┴───┴───┴───┴───┘                                      │
│                                                              │
│  Age (7 years)                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ [3] [4] [5] [6] [●7] [8] [9] [10] [11] [12] [13]...  │  │ ← Age Selector
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                    [Cancel]  [Save Changes]                  │ ← Footer
└─────────────────────────────────────────────────────────────┘
```

---

## ⚙️ SETTINGS TAB — DESKTOP VIEW

```
┌─────────────────────────────────────────────────────────────┐
│  🔒 Edit Sofia                                          ✕    │ ← Header
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────┬──────────────────────────────────┐    │
│  │  👤 Profile      │  ⚙️ Settings                     │    │ ← Tabs
│  └──────────────────┴──────────────────────────────────┘    │
│                                                              │
│  Game Language                                               │
│  ┌───────┬───────┬───────┐                                  │
│  │ 🇺🇸 EN │ 🇪🇸 ES │ 🇮🇳 HI │  (EN = selected)              │ ← Language
│  └───────┴───────┴───────┘                                  │
│                                                              │
│  Daily Time Limit                                            │
│  ┌────────┬────────┬────────┬────────┬────────┬──────────┐  │
│  │ 15 min │ 30 min │ 45 min │ 60 min │ 90 min │ ∞ Unlim. │  │ ← Time Limit
│  └────────┴────────┴────────┴────────┴────────┴──────────┘  │
│                                                              │
│  Max Difficulty Cap                                          │
│  ┌────────┬────────┬────────┬────────┐                      │
│  │  Easy  │ Medium │  Hard  │ Expert │  (Medium = selected) │ ← Difficulty
│  └────────┴────────┴────────┴────────┘                      │
│                                                              │
│  Allowed Subjects                                            │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ ✓ Think & Feel (EQ)                                 │    │ ← Categories
│  ├─────────────────────────────────────────────────────┤    │   (Multi-select)
│  │ ✓ Logic Detectives                                  │    │
│  ├─────────────────────────────────────────────────────┤    │
│  │ ✓ Language Games                                    │    │
│  ├─────────────────────────────────────────────────────┤    │
│  │ □ Spanish Sudoku                                    │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                    [Cancel]  [Save Changes]                  │ ← Footer
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 MOBILE BOTTOM SHEET VIEW

```
┌─────────────────────────────────────┐
│  ════════════════════════════       │ ← Drag Handle
│                                     │
│  🔒 Edit Sofia              ✕       │ ← Header (Sticky)
│                                     │
│  ┌────────┬────────────────────┐   │
│  │ 👤     │  ⚙️ Settings       │   │ ← Tabs
│  │ Profile│                    │   │
│  └────────┴────────────────────┘   │
│                                     │
│  ┌──────────────────────────────┐  │
│  │ Display Name                 │  │
│  │ ┌──────────────────────────┐ │  │
│  │ │ Sofia                    │ │  │ ← Scrollable
│  │ └──────────────────────────┘ │  │   Content
│  │                              │  │
│  │ Choose Avatar                │  │
│  │ ┌──┬──┬──┬──┬──┐            │  │
│  │ │🐰│🐻│🦊│🐱│🐶│            │  │
│  │ ├──┼──┼──┼──┼──┤            │  │
│  │ │🐼│🧒│👧│👦│🦁│            │  │
│  │ └──┴──┴──┴──┴──┘            │  │
│  │                              │  │
│  │ Age (7 years)                │  │
│  │ [3][4][5][6][●7][8][9]...    │  │
│  │                              │  │
│  └──────────────────────────────┘  │
│                                     │
│  ┌──────────────────────────────┐  │
│  │      Save Changes            │  │ ← Sticky Footer
│  └──────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

## 🔄 DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERACTION                          │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Parent Dashboard Component                                  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  State Management                                     │  │
│  │  • showEditChild: boolean                            │  │
│  │  • selectedChild: ChildData | null                   │  │
│  │  • allChildren: ChildData[]                          │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  EditChildProfileModal Component                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Props:                                               │  │
│  │  • open: true                                         │  │
│  │  • child: selectedChild                              │  │
│  │  • avatars: AVAILABLE_AVATARS                        │  │
│  │  • onClose: () => setShowEditChild(false)            │  │
│  │  • onSave: handleSaveChildProfile                    │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Local State:                                         │  │
│  │  • name: string                                       │  │
│  │  • age: number                                        │  │
│  │  • avatar: string                                     │  │
│  │  • settings: ChildSettings                           │  │
│  │  • activeTab: 'profile' | 'settings'                 │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
                  [Save Changes Button Click]
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  handleSaveChildProfile(childId, updates, settings)          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Step 1: updateProfile(childId, updates)             │  │
│  │          → Syncs to Firestore                        │  │
│  │          → Updates usePlayerProfile context          │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │  Step 2: setLanguage(settings.language)              │  │
│  │          → Updates LanguageContext immediately       │  │
│  │          → Triggers UI re-render in new language     │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │  Step 3: setAllChildren(updated)                     │  │
│  │          → Updates local state                       │  │
│  │          → Dashboard reflects changes instantly      │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │  Step 4: toast({ success })                          │  │
│  │          → Shows success notification                │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │  Step 5: setShowEditChild(false)                     │  │
│  │          → Closes modal                              │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │  Step 6: handleRefresh()                             │  │
│  │          → Re-syncs with server                      │  │
│  │          → Ensures data consistency                  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                      DATA PERSISTENCE                        │
│  ┌────────────────────┬──────────────────────────────────┐  │
│  │  localStorage      │  Firestore (Cloud)               │  │
│  ├────────────────────┼──────────────────────────────────┤  │
│  │  Key:              │  Collection: profiles            │  │
│  │  pequemente_       │  Document:                       │  │
│  │  child_settings_   │  users/{userId}/children/{id}    │  │
│  │  ${childId}        │                                  │  │
│  ├────────────────────┼──────────────────────────────────┤  │
│  │  Contains:         │  Contains:                       │  │
│  │  • screenTimeLimit │  • name                          │  │
│  │  • allowedCat...   │  • avatar                        │  │
│  │  • maxDifficulty   │  • age                           │  │
│  │  • language        │  • ageBand                       │  │
│  │                    │  • settings: {...}               │  │
│  │                    │  • synced: true                  │  │
│  └────────────────────┴──────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                       UI UPDATES                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  • Dashboard header shows new avatar/name            │  │
│  │  • Age band label updates                            │  │
│  │  • Language UI switches immediately                  │  │
│  │  • Success toast appears                             │  │
│  │  • Sync status badge shows "Synced"                  │  │
│  │  • Modal closes smoothly                             │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 KEY COMPONENTS

### 1. AVAILABLE_AVATARS Constant
```typescript
Location: ParentDashboard.tsx (Line ~85)
Purpose: Provides 36 avatars for child profiles
Structure: Array of emoji strings
Usage: Passed to EditChildProfileModal as prop
```

### 2. handleSaveChildProfile Handler
```typescript
Location: ParentDashboard.tsx (Line ~756)
Purpose: Saves profile updates and syncs settings
Flow:
  1. Update profile → Cloud sync
  2. Apply language → Immediate UI update
  3. Update local state → Dashboard refresh
  4. Show toast → Visual feedback
  5. Close modal → Clean UX
  6. Refresh data → Ensure consistency
```

### 3. EditChildProfileModal Component
```typescript
Location: EditChildProfileModal.tsx
Props:
  • open: boolean
  • child: ChildData | null
  • avatars: string[]
  • onClose: () => void
  • onSave: (id, updates, settings) => Promise<void>
Features:
  • Tabbed interface (Profile | Settings)
  • Mobile-responsive bottom sheet
  • Large touch targets (48px min)
  • Segmented controls for quick selection
  • Visual feedback on interactions
```

---

## 🎨 DESIGN TOKENS

### Colors
```
Primary: #6366f1 (Indigo-500)
Success: #10b981 (Green-500)
Warning: #f59e0b (Amber-500)
Error: #ef4444 (Red-500)

Gradient: from-purple-600 to-indigo-600
Background: #f8fafc (Slate-50)
Card: #ffffff (White)
Border: #e2e8f0 (Slate-200)
```

### Spacing
```
Modal Padding: 24px (1.5rem)
Card Gap: 16px (1rem)
Button Height: 48px (3rem) minimum
Touch Target: 48x48px minimum
Border Radius: 12px (0.75rem)
```

### Typography
```
Heading: font-black text-xl
Subheading: font-bold text-base
Body: font-medium text-sm
Caption: font-normal text-xs
```

---

## ✅ IMPLEMENTATION CHECKLIST

- [x] Import EditChildProfileModal
- [x] Add AVAILABLE_AVATARS constant
- [x] Create handleSaveChildProfile handler
- [x] Render modal conditionally
- [x] Pass correct props to modal
- [x] Implement language sync
- [x] Add success toast feedback
- [x] Update local state on save
- [x] Trigger server sync
- [x] Document architecture
- [x] Create test guide
- [ ] **User performs manual testing**
- [ ] **Deploy to production**

---

**🎉 Implementation Complete! Ready for Testing! 🎉**
