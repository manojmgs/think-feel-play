# 🎮 PARENT CONTROLS - VISUAL GUIDE

## **Quick Reference for Parent Features**

---

## 📱 **GAME CONTROLS (Always Visible)**

```
┌─────────────────────────────────────────────────────────┐
│                                    [<] [EN▼] [🔊] [⛶] [🔒] │  ← Top-right controls
│                                                          │
│                     GAME CONTENT                         │
│                                                          │
│                                                          │
└─────────────────────────────────────────────────────────┘

[<]   = Back button
[EN▼] = Language switcher (English, Spanish, Hindi, Arabic, German)
[🔊]  = Voice toggle (On/Off)
[⛶]   = Fullscreen toggle
[🔒]  = Parent access (PIN required)
```

---

## 🔒 **PARENT ACCESS FLOW**

### **Step 1: Click Parent Button**
```
Child is playing game
         ↓
Parent taps 🔒 button
         ↓
PIN Dialog appears
```

### **Step 2: Enter PIN**
```
┌──────────────────────────┐
│   🔒 Parent Access       │
│                          │
│   Enter 4-digit PIN:     │
│   [____]                 │
│                          │
│   [Cancel]  [Unlock]     │
└──────────────────────────┘

Default PIN: 1234
```

### **Step 3: Access Granted**
```
┌────────────────────────────────────────┐
│ 🛡️ Parent Controls - Emma              │
│                                        │
│  [Menu Access] [Voice Settings] [Actions] │
│                                        │
│  Games Menu              [✓ ON]       │
│  Tutorials               [✓ ON]       │
│  Achievements            [✓ ON]       │
│  Leaderboard             [✗ OFF]      │
│  Settings                [✗ OFF]      │
│  Profile Editing         [✗ OFF]      │
│                                        │
│                    [Done]              │
└────────────────────────────────────────┘
```

---

## 🎯 **MENU PERMISSIONS**

### **Default Settings (New Child):**
```
✅ Games Menu      - Can select and play games
✅ Tutorials       - Can access tutorial island
✅ Achievements    - Can view badges/progress
🔒 Leaderboard     - Locked (privacy)
🔒 Settings        - Locked (parent-only)
🔒 Profile         - Locked (parent-only)
```

### **Child Menu View:**

**With All Permissions:**
```
┌─────────────────────────────────────────┐
│    Welcome, Emma! 👧                    │
│                                         │
│   [🎮 Play Games]    [📚 Tutorials]    │
│                                         │
│   [🏆 Achievements]  [📊 Leaderboard]  │
│                                         │
│   Stats: 145 Questions | 5-day Streak  │
└─────────────────────────────────────────┘
```

**With Some Locked:**
```
┌─────────────────────────────────────────┐
│    Welcome, Emma! 👧                    │
│                                         │
│   [🎮 Play Games]    [📚 Tutorials]    │
│                                         │
│   [🏆 Achievements]  [🔒 Leaderboard]  │
│                      (Ask parent)       │
│                                         │
│   Stats: 145 Questions | 5-day Streak  │
└─────────────────────────────────────────┘
```

---

## 🔊 **VOICE SETTINGS**

### **Voice Tab in Parent Controls:**
```
┌────────────────────────────────────┐
│  Voice Settings                    │
│                                    │
│  Voice Enabled     [✓ ON]          │
│  Auto-Play         [✓ ON]          │
│                                    │
│  Voice Speed: 1.0x                 │
│  [0.75x] [1.0x] [1.25x]           │
│                                    │
└────────────────────────────────────┘

Voice Enabled = TTS on/off
Auto-Play = Automatically read questions
Speed = Slow (0.75x), Normal (1x), Fast (1.25x)
```

---

## 📱 **MOBILE FULLSCREEN**

### **Auto-Enabled on Mobile:**
```
Phone/Tablet Detected
         ↓
Automatically enters fullscreen mode
         ↓
Hides browser UI for immersive play
         ↓
[⛶] button can exit fullscreen
```

### **Desktop:**
```
Click [⛶] button
         ↓
Manual fullscreen toggle
         ↓
Press ESC to exit
```

---

## 🌍 **LANGUAGE SWITCHER**

### **Dropdown Menu:**
```
Click [EN▼] button
         ↓
┌──────────────────┐
│ 🇬🇧 English      │
│ 🇪🇸 Spanish      │
│ 🇮🇳 Hindi        │
│ 🇸🇦 Arabic       │
│ 🇩🇪 German       │
└──────────────────┘
         ↓
Select language
         ↓
UI + Questions change instantly
```

---

## 🎮 **COMPLETE GAME FLOW**

```
Parent Dashboard
    ↓
Select Child Profile (Emma, age 7)
    ↓
Child Menu
├─ 🎮 Play Games (allowed)
├─ 📚 Tutorials (allowed)
├─ 🏆 Achievements (allowed)
└─ 🔒 Leaderboard (locked)
    ↓
Click "Play Games"
    ↓
Choose Category
    ↓
Game Starts (Fullscreen on mobile)
    ↓
GameControls Available:
├─ [<] Back to menu
├─ [EN▼] Change language
├─ [🔊] Pause/resume voice
├─ [⛶] Toggle fullscreen
└─ [🔒] Parent access
    ↓
Parent clicks [🔒]
    ↓
Enter PIN: 1234
    ↓
Parent Controls Open:
├─ Toggle menu permissions
├─ Adjust voice settings
└─ Exit to parent dashboard
    ↓
Parent clicks "Done"
    ↓
Back to game (changes applied)
```

---

## 🎯 **USE CASES**

### **1. Restrict Social Features:**
```
Parent wants Emma to focus on learning,
not comparing with others.

Action:
├─ Open Parent Controls
├─ Toggle Leaderboard OFF
└─ Child sees locked icon

Result: Emma can't access leaderboard
```

### **2. Voice Too Fast:**
```
Emma struggles with fast speech.

Action:
├─ Open Parent Controls
├─ Go to Voice Settings
├─ Select "Slow (0.75x)"
└─ Voice slows down

Result: Questions read slower
```

### **3. During Homework:**
```
Parent wants Emma to only do
tutorial, not free play.

Action:
├─ Open Parent Controls
├─ Toggle Games OFF
└─ Keep Tutorials ON

Result: Emma can only access tutorials
```

### **4. Language Practice:**
```
Family wants Emma to practice Spanish.

Action:
├─ Click [EN▼]
├─ Select "🇪🇸 Spanish"
└─ UI switches to Spanish

Result: Questions in Spanish
```

---

## 🔐 **SECURITY**

### **PIN Protection:**
```
Default PIN: 1234
Location: Parent Access Dialog

To Change (Future):
Parent Dashboard → Settings → Change PIN
```

### **Lock Timeout:**
```
After 3 incorrect attempts:
├─ 30-second cooldown
├─ "Too many attempts" message
└─ Must wait before retry
```

### **Auto-Lock:**
```
Parent Controls auto-lock after:
├─ 2 minutes of inactivity
└─ When dialog closes

PIN required to re-enter
```

---

## 📊 **PARENT DASHBOARD INTEGRATION**

### **Profile Editor:**
```
Parent Dashboard
    ↓
Children Tab
    ↓
Click "Settings" on child card
    ↓
┌─────────────────────────────────┐
│ Emma's Settings                 │
│                                 │
│ [Menu Permissions]              │
│ [Voice Settings]                │
│ [Time Limits]                   │
│ [Allowed Categories]            │
│                                 │
└─────────────────────────────────┘
```

---

## ✅ **QUICK CHECKLIST**

### **For Parents:**
- [ ] Know the default PIN (1234)
- [ ] Understand menu permissions
- [ ] Can toggle voice settings
- [ ] Can access controls during game
- [ ] Can exit to parent dashboard

### **For Children:**
- [ ] See clear menu options
- [ ] Know locked items need parent
- [ ] Can change language anytime
- [ ] Can pause/resume voice
- [ ] Understand fullscreen mode

---

**📱 All controls designed for easy access and maximum safety!**
