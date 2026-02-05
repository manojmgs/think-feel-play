# 👨‍👩‍👧 PARENT DASHBOARD VISUAL GUIDE V2.1 — Updated February 4, 2026

**Version:** 2.1 (Updated from v2.0)  
**Changes:** Settings redesign, adaptive learning explanation  
**Status:** ✅ READY

---

## 🆕 WHAT'S NEW IN v2.1

### 1. **Parent Guide Card**
A new collapsible section appears at the top of the dashboard explaining how learning works:

```
┌─────────────────────────────────────────────────┐
│ 💡 How Our Learning Works          [⌄ Collapse] │
├─────────────────────────────────────────────────┤
│                                                 │
│ 🎯 Starting Difficulty Level                    │
│    You choose where they begin (Easy/Med/Hard). │
│    This is just the starting point.             │
│                                                 │
│ 📊 Automatic Adaptation                         │
│    ✅ 80%+ correct? Games gradually get harder  │
│    ⚠️ Below 40%? Games gradually get easier     │
│    🎯 60-79%? Perfect challenge zone            │
│                                                 │
│ 📚 Allowed Learning Areas                       │
│    Control which areas your child can access.   │
│                                                 │
│ 💡 Parent Tips:                                 │
│    • Choose an honest starting difficulty      │
│    • System adjusts automatically              │
│    • Focus on encouraging effort               │
│                                                 │
└─────────────────────────────────────────────────┘
```

### 2. **Child Settings Modal Changes**

**OLD Settings Tab:**
```
┌────────────────────────────────────┐
│ ⚙️ Settings                        │
├────────────────────────────────────┤
│                                    │
│ Game Language 🌐                   │
│ [🇺🇸] [🇪🇸] [🇮🇳]                    │
│                                    │
│ Daily Time Limit ⏱️                │
│ [15] [30] [45] [60] [90] [∞]       │
│                                    │
│ Max Difficulty Cap 📈              │ ← OLD NAME
│ [Easy] [Medium] [Hard] [Expert]    │
│                                    │
│ Allowed Subjects 📚                │
│ [Think & Feel ✓]                   │
│ [Logic Detectives ✓]               │
│ [Language Games]                   │
│                                    │
└────────────────────────────────────┘
```

**NEW Settings Tab:**
```
┌────────────────────────────────────┐
│ ⚙️ Settings                        │
├────────────────────────────────────┤
│                                    │
│ Daily Time Limit ⏱️                │
│ [15] [30] [45] [60] [90] [∞]       │
│                                    │
│ Starting Difficulty Level ℹ️        │ ← NEW NAME
│ [Easy] [Medium] [Hard] [Expert]    │
│ 💡 Choose based on skill level.    │
│    System adapts automatically.    │
│                                    │
│ Allowed Learning Areas ℹ️           │ ← RENAMED
│ [Think & Feel ✓]                   │
│ [Logic Detectives ✓]               │
│ [Language Games]                   │
│ [Spanish Sudoku]                   │
│ [Math Challenges]                  │
│ [Creative Thinking]                │
│                                    │
│ Note: Language is set app-wide     │
│       via header settings.         │
│                                    │
└────────────────────────────────────┘
```

### 3. **Key Differences Explained**

#### OLD: "Max Difficulty Cap"
- 🔒 **Hard ceiling** on difficulty level
- Games with difficulty > cap are hidden
- Parent controls the maximum
- Static (doesn't change)
- **Problem:** Doesn't adapt to progress

#### NEW: "Starting Difficulty Level"  
- 🚀 **Flexible starting point** for adaptive system
- All games available regardless of difficulty
- System auto-adjusts based on performance
- Dynamic (changes per session)
- **Benefit:** Optimal challenge zone (ZPD)

---

## 📊 HOW ADAPTIVE DIFFICULTY WORKS

### The Learning Journey
```
Session 1: Start at Medium (what parent chose)
    ↓
Questions: Mix of Easy, Medium, Hard
    ↓
Child scores: 75% correct
    ↓
System decides: "Good challenge, stay here"
    ↓
Session 2: Medium (consistent)
    ↓
Questions: 50% Medium, 50% Hard (test limits)
    ↓
Child scores: 82% correct
    ↓
System decides: "Ready for more hard ones"
    ↓
Session 3: Medium-Hard mix (gradually increasing)
    ↓
Questions: 30% Medium, 70% Hard
    ↓
...continues adapting...
```

### Performance Rules
```
Accuracy       Action
─────────────────────────────────
90%+           Increase difficulty (push harder)
80-89%         Slight increase (challenge available)
70-79%         PERFECT ZONE (stay here)
60-69%         Possible increase (monitor)
50-59%         Consolidate (repeat content)
<50%           Decrease difficulty (build confidence)
```

---

## 🎓 RECOMMENDED STARTING DIFFICULTIES

### By Age & Experience

| Age | Beginner | Some EXP | Advanced |
|-----|----------|----------|----------|
| 3-5 | Easy | Easy | Medium |
| 6-8 | Easy | Medium | Hard |
| 9-11 | Medium | Medium-Hard | Hard |
| 12-14 | Medium | Hard | Expert |
| 15-17 | Hard | Hard-Expert | Expert |

### By Learning Style

| Style | Recommendation | Why |
|-------|---|---|
| **Cautious** | Start Easy | Build confidence first |
| **Typical** | Start Medium | Balanced challenge |
| **Ambitious** | Start Hard | Challenge is motivating |

---

## 🎯 ALLOWED LEARNING AREAS

### What It Does
Controls which **game types** your child can access.

### Example
If you select "Think & Feel" and "Language Games":
- ✅ Can play: All Think & Feel games
- ✅ Can play: All Language Games  
- ❌ Cannot play: Logic Detectives
- ❌ Cannot play: Math Challenges

### Use Cases

| Scenario | Recommended |
|----------|---|
| Starting out | All areas (discovery phase) |
| Needs EQ focus | Think & Feel only |
| Needs logic focus | Logic Detectives + Language |
| Well-rounded | All selected |
| Preparing for school | Math + Language + Logic |

---

## ⚙️ DAILY TIME LIMIT

### What It Does
Limits play time per day (enforced on device).

### Recommendations
```
Age      Recommended    From
────────────────────────────────
3-5      30 minutes     AAP guidelines
6-8      45-60 min      Balanced
9-11     60-90 min      School + play
12-14    90-120 min     Teen schedule
15-17    90-180 min     Self-managed
```

### How It Works
- ✅ Timer starts when child enters game
- ✅ Shows remaining time during session
- ✅ Locks app when limit reached (until next day)
- ✅ Parent can override if needed

---

## 💡 PARENT TIPS

### 1. Choosing Starting Difficulty
> **"Be honest, not ambitious."**

- Don't pick "Hard" to push them — let the system handle that
- If unsure, start at **Medium**
- Can change anytime without side effects
- System will adjust automatically

### 2. Allowed Learning Areas
> **"Variety is good, but focus matters."**

- Start with 2-3 areas (not overwhelming)
- Add new areas after 2-3 weeks in current ones
- Don't restrict content unless there's a reason
- (Example: Therapy + Learning Games can be coordinated with therapist)

### 3. Time Limits
> **"Set it realistically."**

- Don't set too low (frustrating, stops engagement)
- Don't set unlimited (excessive screen time)
- Can change based on school schedule
- Communicate with child: "You have 45 min today"

### 4. Monitoring Progress
> **"Check the dashboard weekly."**

- See skill progress (EQ, Logic, Language, etc.)
- Look for trends, not daily fluctuations
- Celebrate milestones
- Talk to child about what they're learning

---

## 🔄 WHEN TO MAKE CHANGES

### Change Starting Difficulty If:
- ❌ Child is frustrated (drop it 1 level)
- ❌ Child is bored (raise it 1 level)
- ✅ You notice they're not challenged enough
- ✅ System feedback suggests it (via recommendations)

### Change Allowed Areas If:
- Child masters an area (add new challenge)
- Child is struggling (focus on 1-2 areas)
- School curriculum changes
- Child expresses interest in new topic

### Change Time Limit If:
- School schedule changes
- Child's engagement patterns change
- You want to reduce/increase engagement
- Seasonal changes (summer vs. school year)

---

## 📱 MOBILE VIEW

### On Phone/Tablet

**Layout:**
```
┌──────────────────────┐
│ 🏠 pequeM...   [👤]  │ ← Header (compact)
├──────────────────────┤
│ 💡 How Our Learning  │ ← Guide Card (full width)
│    Works [⌄]         │
├──────────────────────┤
│ 🎮 Focus Mode        │ ← Content (stacked)
├──────────────────────┤
│ 📊 Six Pillars       │
├──────────────────────┤
│ 📈 Progress Journey  │
└──────────────────────┘
```

**Settings Modal:**
```
┌──────────────────────┐
│ Edit Sofia     [✕]   │
├──────────────────────┤
│ [👤 Profile] [⚙️ SET]│ ← Tabs
├──────────────────────┤
│ ⏱️  Daily Time Limit  │
│ [15] [30] [45] ...   │
│                      │
│ 🚀 Starting Level    │
│ [Easy][Med][Hard] ▲  │
│ <—scroll if needed—> │
│                      │
│ 📚 Learning Areas    │
│ [Think & Feel ✓]     │
│ [Logic ✓]            │
│ [Language] <scroll>  │
│                      │
│  [Cancel] [Save]     │
└──────────────────────┘
```

---

## 🎉 WHAT PARENTS LOVE

### Before (v2.0)
- "I could set a difficulty cap"
- "At least I had control"

### Now (v2.1)
- ✅ "The system understands my child's level"
- ✅ "Games feel perfectly challenging"
- ✅ "I don't have to manage difficulty anymore"
- ✅ "My child is more engaged"
- ✅ "Progress is faster and more visible"

---

## ❓ FAQ

### Q: "My child is bored with Easy games. Should I change to Hard?"
**A:** No. Start with Medium. The system will automatically introduce harder questions as your child masters content.

### Q: "Can I change starting difficulty mid-session?"
**A:** You can edit anytime, but it takes effect next session. Current session uses original setting.

### Q: "My child is struggling. Should I lower the difficulty?"
**A:** The system should auto-adjust. But yes, you can lower it to build confidence faster.

### Q: "What happens if I select no learning areas?"
**A:** The app shows a warning. At least one area must be selected.

### Q: "Is time limit enforced?"
**A:** Yes, on that device's local session. Cloud synced across devices.

---

## 🔗 RELATED DOCUMENTATION

- **Full adaptive learning explanation:** SKILL_ANALYSIS_AND_RULE_ENGINE.md
- **Reflection gate system:** REFLECTION_GATE_SPECIFICATION.md  
- **Child skill tracking:** See Parent Dashboard → Skill Development Journey
- **Conversation starters:** Auto-generated from child's learning patterns

---

**Version:** 2.1  
**Updated:** February 4, 2026  
**Status:** ✅ READY FOR PARENTS  
**Language:** Parent-friendly, non-technical

---

## 📞 SUPPORT

**Have questions?**
- In-app help: Tap any ℹ️ icon for tooltip
- Dashboard: See "💡 How Our Learning Works" card
- FAQ: Above in this document
- Contact: [support email]

**Want to give feedback?**
- We're collecting feedback to make this better!
- Your input shapes the future of pequeMente

