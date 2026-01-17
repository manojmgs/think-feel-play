# 🎄 SANTA'S DELIVERY PUZZLE
## Game Design Document (Aligned with Master Framework)

**Version:** 1.0  
**Created:** January 17, 2026  
**Status:** Ready for Implementation  
**Reference:** MASTER_DESIGN_FRAMEWORK.md, ARCHITECT.md  

---

## 1. CORE INFORMATION

| Field | Value |
|-------|-------|
| **Game Name** | Santa's Delivery Puzzle |
| **Age Band** | 3-17 (All bands with age-appropriate variants) |
| **Primary Thinking Skill** | Algorithmic Thinking, Optimization |
| **Secondary Skills** | Planning, Cost-Benefit Analysis, Systems Thinking |
| **Estimated Development Time** | 4 weeks |
| **Priority Level** | High |

---

## 2. THE HOOK (WOW MOMENTS)

| Stakeholder | Wow Moment |
|-------------|------------|
| **Child's Wow** | "I found a secret shortcut!" / "I delivered all gifts with time left!" |
| **Parent's Wow** | "My child is naturally discovering shortest-path algorithms" |
| **School's Wow** | "Students learn graph theory concepts through play, not lecture" |

---

## 3. FRAMEWORK ALIGNMENT

### The Ten Commandments Check ✅

| Commandment | How Santa's Delivery Complies |
|-------------|-------------------------------|
| 1. No Multiple Choice | Paths are drawn/selected, not A/B/C/D |
| 2. Age-Appropriate Feedback | Instant animation for 3-7; replay for 8+; analytics for 14+ |
| 3. No Extrinsic Rewards | No points/stars; efficiency shown as "time saved" and "gifts delivered" |
| 4. Enable, Not Punish, Failure | "Some houses missed this time. Let's see what happened..." |
| 5. Build Identity | "You're becoming a Master Route Planner!" |
| 6. Compare Only to Past Self | "You saved 2 more minutes than last time!" |
| 7. Layer Complexity Gradually | See Phase-by-Phase level design below |
| 8. Make Thinking Visible | Track: planning time, route efficiency, cost awareness |
| 9. Create Wow Moments | Magical animations, Santa emotions, gift delivery celebrations |
| 10. Be Ethical Always | No dark patterns; COPPA compliant; no unnecessary data |

---

## 4. CORE MECHANIC

### In One Sentence
"Plan Santa's delivery route across a connected village, balancing time, cost, and path conditions, then watch your plan execute."

### Player Actions
- **Primary:** Tap/click paths to select route
- **Secondary:** Choose vehicle (when unlocked), review/adjust route, watch execution

### Game Response
- **Immediate:** Path highlights, Santa shows emotion (excited/worried)
- **Delayed:** Full route animation with time/cost consequences
- **Pattern:** Efficiency trends across levels

---

## 5. THE MAP SYSTEM (GRAPH-BASED)

### Node Types (Houses)
| Type | Visual | Behavior |
|------|--------|----------|
| Regular House | 🏠 Cozy house | Standard delivery |
| Big House | 🏡 Large house | More gifts, more time |
| Apartment | 🏢 Building | Multiple deliveries in one stop |

### Edge Types (Paths)
| Type | Visual | Time Impact | Cost | Ages Introduced |
|------|--------|-------------|------|-----------------|
| Clear Road | Gray path | Normal | Free | 3-5 |
| Snowy Road | White + snowflakes | Slow (-30%) | Free | 6-7 |
| Icy Road | Blue shimmer | Random delay | Free | 8-9 |
| Toll Road | Gold gate | Fast (+50%) | Paid | 10+ |
| Blocked Path | Fallen tree | Impassable | — | 8+ |

### Vehicle Types (Ages 10+)
| Vehicle | Speed | Cost | Best For |
|---------|-------|------|----------|
| Walking | 1x | Free | Short distances, zero cost |
| Sleigh | 2x | Low | Balanced efficiency |
| Turbo Sleigh | 3x | High | Speed priority |
| Magic Sleigh | 4x | Very High | Emergency/greedy option |

---

## 6. AGE-SPECIFIC LEVEL DESIGN

### 🧒 Ages 3-5: Explorers (Discovery Phase)

**Map Complexity:** 2-3 nodes, 1-2 paths
```
Start ── House1 ── House2
```

**Mechanics:**
- ONE path type only (clear road)
- No costs, no timer
- Tap house to deliver
- Santa waves and says "Ho ho ho!"

**Feedback:** < 2 seconds, purely visual
**Retry:** Unlimited, instant, cheerful

**Cognitive Load:** 2 items (start + destination)

---

### 🧒 Ages 5-7: Causal Thinkers (Planning Phase)

**Map Complexity:** 3-5 nodes, multiple paths
```
        House2
       /
Start ── House1 ── House3
```

**Mechanics:**
- Two path types (clear vs snowy)
- "Arrange-before-go" — select path, THEN press "Start Delivery"
- Visual time bar shows difference between paths
- Santa emotion reflects choice quality

**Phase Progression (Per Commandment #7):**
| Phase | Levels | What's Introduced |
|-------|--------|-------------------|
| 1 | 1-3 | Pure path selection, no consequences |
| 2 | 4-6 | Time visualization (path A vs B shown) |
| 3 | 7-10 | Snowy paths slow Santa down (visible) |

**Feedback:** < 3 seconds, comparison after each delivery
**Retry:** Unlimited with "Let's try a different route!"

---

### 🧒 Ages 8-10: Strategic Planners (Optimization Phase)

**Map Complexity:** 5-8 nodes, branching paths
```
       House2
      /
Start ─ House1 ─ House3 ─ House4
      \
       House5
```

**Mechanics:**
- Time limit introduced (night ends!)
- Blocked paths appear
- "Which houses first?" decision matters
- Replay shows: "You visited House5 first. What if you'd visited House2 first?"

**New Concepts (Hidden Algorithm Learning):**
- **BFS Intuition:** "Nearby houses first = more time for far ones"
- **Path Awareness:** Blocked paths require rerouting

**Reflection Gate (After 3 fails):**
```
"Let's look at what happened..."
[Shows replay with timestamps]
"What did you notice?"
- Some paths took longer
- I went to the far house first
- I ran out of time
```

---

### 🧒 Ages 10-13: Systems Thinkers (Trade-Off Phase)

**Map Complexity:** 8-12 nodes, weighted edges
```
       House2 (toll)
      /
Start ─ House1 ─ House3 ─ House4 ─ House5
      \
       House6 (snowy)
```

**Mechanics:**
- Budget introduced (coins for toll roads)
- Vehicle selection unlocked
- Cost-benefit decisions explicit
- Dynamic conditions (snowstorm warning!)

**New Concepts (Hidden Algorithm Learning):**
- **Weighted Graphs:** Some paths cost more but save time
- **Greedy vs Optimal:** Luxury sleigh = fast but expensive
- **Resource Management:** Limited budget, choose wisely

**Analytics Tracked:**
- Decision time per choice
- Cost awareness (checked budget before choosing?)
- Efficiency vs cost preference

---

### 🧑 Ages 14-17: Mastery (System Optimization Phase)

**Map Complexity:** 12+ nodes, dynamic conditions
- Multiple Santas (parallel delivery)
- Shared budget across team
- Weather changes mid-delivery
- VIP houses with time windows

**Mechanics:**
- Full optimization challenge
- Meta-statistics visible ("Your planning improved 40%")
- Portfolio-ready achievements

**New Concepts:**
- **Parallel Processing:** Coordinate multiple agents
- **Dynamic Replanning:** Adapt when conditions change
- **Multi-Constraint Optimization:** Time + Cost + Priority

---

## 7. ANTI-GUESSING DESIGN

Per MASTER_DESIGN_FRAMEWORK.md: "Random guessing must feel inefficient."

| Mechanism | Implementation |
|-----------|----------------|
| **Lock-in System** | Once route is confirmed, can't change mid-delivery |
| **Consequence Visibility** | Replay shows exactly what went wrong |
| **Retry Logic** | Ages 8+: Reflection gate after 3 attempts |
| **No Lucky Guessing** | Optimal route requires actual planning |

---

## 8. ANALYTICS & DETECTION

### Rule Engine Tracks (No AI for core logic)
- [ ] Planning time before first path selection
- [ ] Number of paths considered before choosing
- [ ] Route efficiency (actual vs optimal)
- [ ] Cost awareness (checked budget?)
- [ ] Time management (visited nearby first?)
- [ ] Retry patterns (random vs strategic changes)

### Patterns to Detect
| Pattern | Meaning | Parent Insight |
|---------|---------|----------------|
| Quick random clicks | Impulsive, not planning | "Takes time to think through options" |
| Always picks toll roads | Speed over cost bias | "Prefers speed, learning cost-benefit" |
| Visits nearby first | Natural BFS emergence | "Developing efficient planning!" |
| Long planning time | Careful strategist | "Takes time to evaluate options" |

### Dashboard Insights
**For Parents:** "Aiden is starting to check how long paths take before choosing. This shows developing planning skills!"

**For Teachers:** "Class average route efficiency improved from 62% to 78% this month."

---

## 9. VISUAL & AUDIO DESIGN

### Art Style
- Warm, holiday-themed (but not Christmas-exclusive)
- Works for: Christmas, Winter Festival, Gift Giving Season
- Santa character with expressive emotions (like Tower of Hanoi penguins)

### Animation Priority
**Must-have:**
- Santa walking/sleigh animation
- Path highlighting on hover/select
- Gift delivery celebration
- Time/cost visual feedback
- Route replay with timestamps

**Nice-to-have:**
- Weather effects (snow falling)
- Day-to-night transition
- Character customization

### Sound Design
- Cheerful background music (toggleable)
- Sleigh bells on movement
- "Ho ho ho!" on successful delivery
- Gentle chime on path selection
- Warning sound for low time/budget

---

## 10. TECHNICAL REQUIREMENTS

### Platform
- Web-first (React + TypeScript + Tailwind)
- Mobile responsive
- Offline-capable (PWA)

### Data Storage
```typescript
interface SantaGameProgress {
  levelId: string;
  attempts: number;
  bestEfficiency: number;
  planningTimeAvg: number;
  pathsConsidered: number;
  completedAt: string;
}

interface SantaLevelResult {
  levelId: string;
  route: string[]; // node IDs in order
  timeUsed: number;
  costUsed: number;
  efficiency: number; // 0-100%
  planningTimeMs: number;
  housesDelivered: number;
  housesTotal: number;
}
```

### Component Structure
```
src/components/game/santa-delivery/
├── SantaDeliveryRoute.tsx      # Main router (like TowerHanoiRoute)
├── SantaStartScreen.tsx        # Level/tier selection
├── SantaGame.tsx               # Core game logic
├── SantaMap.tsx                # SVG map rendering
├── SantaCharacter.tsx          # Animated Santa
├── PathSelector.tsx            # Path selection UI
├── VehicleSelector.tsx         # Vehicle choice (ages 10+)
├── DeliveryAnimation.tsx       # Route execution animation
├── SantaWinScreen.tsx          # Results + replay
├── SantaReflectionGate.tsx     # Ages 8+ reflection
└── types.ts                    # TypeScript interfaces
```

---

## 11. LEVEL DATA STRUCTURE

```typescript
interface SantaLevel {
  id: string;
  ageGroup: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  tier: 'baby' | 'little' | 'clever' | 'master' | 'expert';
  
  // Map structure
  nodes: {
    id: string;
    type: 'start' | 'house' | 'apartment';
    position: { x: number; y: number };
    gifts: number;
  }[];
  
  edges: {
    from: string;
    to: string;
    type: 'clear' | 'snowy' | 'icy' | 'toll' | 'blocked';
    time: number;
    cost: number;
  }[];
  
  // Constraints
  timeLimit?: number; // null for unlimited
  budget?: number; // null for no budget
  vehiclesAvailable?: ('walk' | 'sleigh' | 'turbo' | 'magic')[];
  
  // Optimal solution for comparison
  optimalRoute: string[];
  optimalTime: number;
  optimalCost: number;
}
```

---

## 12. SUCCESS METRICS

### Engagement
- Target session length: 10-15 min
- Target weekly return rate: 60%+
- Target completion rate: 80% reach level 5

### Learning
- 70% of children show "nearby first" pattern by level 10
- Average route efficiency improves 30% across first 20 levels
- Planning time increases (thoughtfulness) after level 5

---

## 13. IMPLEMENTATION PHASES

### Phase 1 (Week 1): Core Engine
- [ ] Graph data structure for maps
- [ ] Path selection logic
- [ ] Basic Santa animation
- [ ] Level 1-5 (Ages 5-7)

### Phase 2 (Week 2): Age Expansion
- [ ] Ages 3-5 simplified mode
- [ ] Ages 8-10 with time pressure
- [ ] Reflection gate integration
- [ ] Level 6-15

### Phase 3 (Week 3): Advanced Features
- [ ] Vehicle system (Ages 10+)
- [ ] Cost/budget mechanics
- [ ] Replay visualization
- [ ] Level 16-25

### Phase 4 (Week 4): Polish
- [ ] Parent analytics hooks
- [ ] Sound effects
- [ ] Mobile optimization
- [ ] Edge cases & testing

---

## 14. PRE-DESIGN CHECKLIST (Per ARCHITECT.md)

✅ **Age Appropriateness**
- Ages 3-5: 2 choices max, no failure
- Ages 5-7: <3 sec feedback, one variable at a time
- Ages 8+: Reflection gates, layered complexity

✅ **Anti-Guessing**
- Lock-in before execution
- Replay shows consequences
- No lucky random clicking

✅ **Thinking Skill Detection**
- Planning time tracked
- Route efficiency measured
- Cost awareness detected

✅ **Wow Moments Identified**
- Child: "I found a shortcut!"
- Parent: "He's learning graph algorithms!"
- Teacher: "Measurable optimization skills!"

---

**Ready for implementation. Let's build Santa's Delivery! 🎅🎄**
