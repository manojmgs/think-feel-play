# 🌍 REAL-LIFE SKILLS TAXONOMY
## Think-Feel-Play — The 4 New Pillars (Premium)

**Version:** 1.0  
**Created:** February 1, 2026  
**Status:** Active — Binding Specification  
**Authors:** Co-Founder Team + Child Psychologist + Education Specialist  
**Part of:** 18-Document Architecture (Layer 2 — Doc #5)

---

> **Purpose:** This document defines the complete taxonomy for the 4 new skill pillars beyond EQ and Logic. Every sub-skill ID, age band, scenario guideline, and integration point lives here.

---

## 📋 TABLE OF CONTENTS

1. [Overview](#1-overview)
2. [Why These 4 Pillars?](#2-why-these-4-pillars)
3. [Pillar 3: Financial Literacy](#3-pillar-3-financial-literacy--money-matters)
4. [Pillar 4: Life Mastery](#4-pillar-4-life-mastery--real-world)
5. [Pillar 5: Digital & Tech Thinking](#5-pillar-5-digital--tech-thinking--tech-detectives)
6. [Pillar 6: Social & Civic Responsibility](#6-pillar-6-social--civic-responsibility--community-builder)
7. [Integration Architecture](#7-integration-architecture)
8. [Age-Specific Availability](#8-age-specific-availability)
9. [Monetization Boundary](#9-monetization-boundary)
10. [Coding Rules](#10-coding-rules)

---

# 1. OVERVIEW

## The 6-Pillar System

Think-Feel-Play is built on **6 skill pillars**, not 2. Here's the complete map:

| # | Pillar | Main Skill ID | Game Mode | Tier | Status |
|---|--------|---------------|-----------|------|--------|
| 1 | **Emotional Intelligence** | `EQ` | Think & Feel | Free | ✅ Launched |
| 2 | **Logical Reasoning** | `LOGIC` | Logic Detectives | Free | ✅ Launched |
| 3 | **Financial Literacy** | `FIN` | Money Matters | **Premium** | 🔴 **This doc** |
| 4 | **Life Mastery** | `LIFE` | Real World | **Premium** | 🔴 **This doc** |
| 5 | **Digital & Tech Thinking** | `TECH` | Tech Detectives | **Premium** | 🔴 **This doc** |
| 6 | **Social & Civic Responsibility** | `CIVIC` | Community Builder | **Premium** | 🔴 **This doc** |

**Total sub-skills across all 6 pillars:** 24 (EQ + Logic, existing) + **32 (new)** = **56 sub-skills**

---

# 2. WHY THESE 4 PILLARS?

## The Global Pedagogy Mandate

### Singapore Model
- **Financial literacy mandatory from age 6** — kids learn earning, saving, and trade-offs in real scenarios
- **Media literacy mandatory from age 6** — online safety and digital citizenship start early
- **Social harmony education from age 5** — collaborative skills and civic responsibility are national priorities

### Finland Model
- **Life skills (kotitalous) mandatory from age 7** — cooking, planning, time management for all genders
- **Digital citizenship from age 7** — tech thinking integrated into curriculum
- **Collaborative learning** — every subject includes group problem-solving

### The Parent Gap
- 70% of adults globally are financially illiterate — this starts in childhood
- Parents' #1 fear: "Is my child safe online?" — yet most parents don't know how to teach it
- Parents report: "My teenager can't cook, plan their day, or handle basic emergencies"

### Our Position
> **EQ + Logic teach *how* to think. The 4 new pillars teach *what* to think about — the real-world domains every child will face.**

Singapore and Finland prove it works. Parents everywhere demand it. We're the first platform that delivers it in a way kids actually enjoy.

---

# 3. PILLAR 3: FINANCIAL LITERACY — "Money Matters"

## Main Skill ID
`FIN`

## Game Mode
**Money Matters** — consequence-based scenarios where the child makes decisions about money and sees the real outcomes.

## Why Kids Need This NOW
- Singapore teaches financial literacy from age 6 (mandatory in schools)
- Finland integrates money math into real-world problem sets by age 8
- 70% of adults globally are financially illiterate — this starts in childhood
- Parents everywhere say: *"Nobody taught me money. I don't want that for my child."*

## The 8 Sub-Skills

### Quick Reference Table
| Sub-Skill ID | Name | Min Age | Max Age | What the child actually does |
|-------------|------|---------|---------|------------------------------|
| `FIN_COUNTING_MONEY` | Counting & Recognizing Money | 3 | 7 | Identifies coins/notes, counts to buy a toy |
| `FIN_EARNING_CONCEPT` | Understanding Earning | 5 | 10 | *"You did a chore → you earned this. How will you use it?"* |
| `FIN_SAVING_VS_SPENDING` | Save or Spend? | 5 | 12 | Chooses: buy now vs save for something bigger |
| `FIN_BUDGETING` | Simple Budgeting | 8 | 14 | Plans a week with a fixed amount — what fits? |
| `FIN_TRADE_OFFS` | Trade-off Decisions | 8 | 17 | *"You can have A or B. Which gives more value? Why?"* |
| `FIN_NEEDS_VS_WANTS` | Needs vs Wants | 5 | 13 | Sorts items: *"The family needs milk. Do we need candy?"* |
| `FIN_GIVING_SHARING` | Giving & Sharing Money | 8 | 17 | Decides how to split money for a group gift — fairness |
| `FIN_BASIC_INVESTMENT` | Where Money Grows | 11 | 17 | Simulates: save in jar vs put in bank — which wins after 1 year? |

---

### Detailed Sub-Skill Definitions

#### `FIN_COUNTING_MONEY`
**Name:** Counting & Recognizing Money  
**Ages:** 3-7  
**Learning Objective:** The child recognizes coins and notes, counts money, and understands "this costs X, I have Y, can I buy it?"

**Scenario Guideline:**
- Visual: Show coins/notes with clear denominations
- Action: Child taps items to "buy" them — system deducts money
- Consequence: If not enough → "You need 2 more coins!" (visual + TTS)
- No "wrong answer" — let them discover through trying

**Example Scenario:**
```
Setup: You have 5 coins (shown visually: 🪙🪙🪙🪙🪙).
       Ice cream costs 3 coins. Candy costs 2 coins.
Child action: Taps ice cream.
→ System: Takes 3 coins. Shows: 🪙🪙 left.
→ TTS (ages 3-5): "You bought ice cream! You have 2 coins left."
→ Next: Child tries to buy candy.
→ System: Takes 2 coins. Shows: 🪙🪙 disappear.
→ TTS: "You have no coins left. Time to earn more!"
```

---

#### `FIN_EARNING_CONCEPT`
**Name:** Understanding Earning  
**Ages:** 5-10  
**Learning Objective:** The child connects *doing something* → *getting money* → *using it*. Earns money through "chores" in the scenario, then decides how to use it.

**Scenario Guideline:**
- Start with: "Your piggy bank is empty."
- Offer 3 tasks (drag tasks into a planner or tap to "do them")
- Each task gives X coins — child sees the earned amount visually accumulate
- Then: "Now what will you buy?" — same consequence flow as FIN_COUNTING_MONEY

**Example Scenario:**
```
Setup: You want a book (costs 5 coins). Your piggy bank: 0 coins.
       Parent offers: Clean your room (3 coins), water plants (2 coins), 
       help with dishes (2 coins).
Child action: Chooses 2 tasks.
→ If only 1 task: "You have 3 coins. The book costs 5. What do you do now?"
   → Keep working? Save for later? Buy something smaller?
→ Consequence teaches: earning takes effort, and you must earn enough.
```

---

#### `FIN_SAVING_VS_SPENDING`
**Name:** Save or Spend?  
**Ages:** 5-12  
**Learning Objective:** The child chooses between immediate gratification (spend now) vs delayed gratification (save for something bigger). Sees the outcome of both paths.

**Scenario Guideline:**
- Present a small reward NOW vs a bigger reward LATER
- Use a visual timeline: "If you wait 3 days, you'll have 10 coins instead of 5"
- If they spend now → show what they got. Then show what they COULD have gotten.
- Reflection: "You chose X. If you had waited, you could have Y. Would you change your choice?"

**Example Scenario (Age 8-10):**
```
Setup: You saved 10 coins. 
       Option A: Buy a small toy today (10 coins).
       Option B: Save for 1 more week → you'll have 15 coins → buy the LEGO set you wanted.
Child action: Chooses A or B.
→ If A: "You got the toy! It's fun... but tomorrow your friend shows you their LEGO set. 
         You wish you had waited."
→ If B: "It's hard to wait... but next week you get the LEGO set! It's even better than you thought."
→ Reflection: "What did waiting feel like? Was it worth it?"
```

---

#### `FIN_BUDGETING`
**Name:** Simple Budgeting  
**Ages:** 8-14  
**Learning Objective:** The child plans spending across multiple categories with a fixed amount. Learns: "If I spend X here, I have less for Y."

**Scenario Guideline:**
- Give the child a weekly/monthly budget in a visual wallet/bar
- Present 5-7 expenses (some essential, some optional)
- As they allocate money, the bar depletes
- If they run out → "Oops, you're out of money. What will you skip?"
- Reflection: Prioritization and trade-offs

**Example Scenario (Age 11-13):**
```
Setup: You have €30 for the week.
       Must-pay: School lunch (€15), bus fare (€5).
       Optional: Cinema with friends (€8), new game (€12), save (any leftover).
Child action: Drags money into each category.
→ If they try to do everything: "You don't have enough! Choose what matters most."
→ If they skip cinema: "You saved €8. Your friends went without you. How do you feel?"
→ If they skip the game: "You went to the cinema. The game is still there next week."
→ Reflection: "What was hardest to give up? Why?"
```

---

#### `FIN_TRADE_OFFS`
**Name:** Trade-off Decisions  
**Ages:** 8-17  
**Learning Objective:** The child evaluates options: "Which gives more value? Why?" Learns that every choice has an opportunity cost.

**Scenario Guideline:**
- Present 2-3 mutually exclusive options
- Each has visible pros/cons (price, quality, duration, impact)
- Child chooses one
- Consequence shows what they got AND what they gave up
- Advanced (ages 14+): Add a "regret" mechanic — can they undo? At what cost?

**Example Scenario (Age 14-17):**
```
Setup: You have €50. Summer job money.
       Option A: Concert ticket (€45) — one amazing night.
       Option B: Guitar lessons (€50 for 4 sessions) — learn a skill.
       Option C: Save it all — keep options open.
Child action: Chooses A, B, or C.
→ If A: "Concert was incredible! But 2 weeks later, your friend starts a band. 
         You can't play. You wish you'd chosen lessons."
→ If B: "Lessons were hard. But now you can jam with friends. The concert is forgotten."
→ If C: "You feel proud of your discipline... but nothing happened. Was it worth it?"
→ Reflection: "What's more valuable to you: experiences or skills? Why?"
```

---

#### `FIN_NEEDS_VS_WANTS`
**Name:** Needs vs Wants  
**Ages:** 5-13  
**Learning Objective:** The child distinguishes between things the family *needs* (survival, health, responsibility) and things they *want* (fun, luxury, comfort).

**Scenario Guideline:**
- Present a list of items (groceries, toys, medicine, candy, rent, game console)
- Child sorts them: NEED (left) vs WANT (right)
- System gives feedback: "Medicine is a need. Your leg is broken!" vs "Candy is yummy but... do you need it?"
- Advanced (ages 10+): Fixed budget — child must cover all needs first, then allocate leftover to wants

**Example Scenario (Age 8-10):**
```
Setup: Your family has €100. Here are 8 items. Sort them: NEED or WANT?
       [Milk] [Electricity bill] [New shoes (yours are broken)] [Video game] 
       [Bread] [Concert ticket] [Medicine for grandma] [Ice cream]
Child action: Drags items into NEED or WANT piles.
→ System validates: Milk, electricity, shoes, medicine, bread = NEED. Others = WANT.
→ Then: "You have €20 left after needs. What do you buy?"
→ If video game: "It's fun! But grandma asks why we didn't buy her medicine yet. Oops."
→ Reflection: "Why is medicine more important than ice cream?"
```

---

#### `FIN_GIVING_SHARING`
**Name:** Giving & Sharing Money  
**Ages:** 8-17  
**Learning Objective:** The child decides how to allocate money in a group context — fairness, generosity, and trade-offs. Learns that money isn't just for "me."

**Scenario Guideline:**
- Present a group goal (buy a gift for teacher, donate to charity, split snack money)
- Child decides: equal split? Give more? Keep some for themselves?
- Consequence shows social impact: how others react, what gets accomplished
- Reflection: "Was it fair? How did everyone feel?"

**Example Scenario (Age 11-13):**
```
Setup: Your class collected €50 for a teacher's birthday gift.
       5 students contributed: You (€15), Anna (€10), Ben (€5), Clara (€10), Dan (€10).
       The gift costs €40. You have €10 left. What do you do?
       A) Split equally: everyone gets €2 back.
       B) Give back based on contribution: You get €3, others less.
       C) Donate the €10 to the school library.
       D) Save it for the next class event.
Child action: Chooses A, B, C, or D.
→ If A: Everyone feels fair, but Ben says "I gave less, I shouldn't get the same back."
→ If B: You get more, but Clara feels it's unfair: "We should all be equal."
→ If C: The librarian thanks the class. Everyone feels proud. But no one gets money back.
→ If D: Smart planning! But Anna wanted her money back for lunch.
→ Reflection: "What does fairness mean to you? Did everyone agree?"
```

---

#### `FIN_BASIC_INVESTMENT`
**Name:** Where Money Grows  
**Ages:** 11-17  
**Learning Objective:** The child understands that money can *grow* if you put it in the right place. Learns the basics of interest, risk, and time.

**Scenario Guideline:**
- Start with: "You have €100. Where do you put it?"
- Options: Under mattress (0% growth), savings account (1.5% interest), risky investment (could double OR lose half)
- Fast-forward 1 year — show what happened to each €1
- Reflection: "What risk did you take? Was it worth it?"

**Example Scenario (Age 14-17):**
```
Setup: You earned €100 from tutoring. You can:
       A) Keep it under your bed (€100 stays €100, but inflation = 3%, so you can buy less).
       B) Put it in a savings account (1.5% interest → €101.50 after 1 year).
       C) Invest in a stock (50% chance it doubles to €200, 50% chance it drops to €50).
Child action: Chooses A, B, or C. Can split across options (€50 in A, €50 in C, etc.)
→ System simulates 1 year. Shows outcome.
→ If all in C and it fails: "You lost €50. You have €50 left. How do you feel?"
→ If split: "Smart! You kept some safe, tried some risky. Balanced."
→ Reflection: "What's your risk tolerance? Would you change your strategy?"
```

---

## Scenario Design Rules for FIN Pillar

1. **No MCQ ever.** Every decision is action-based (drag, tap, allocate on a slider).
2. **Consequence > Correction.** Never say "wrong." Show what happened and let the child reflect.
3. **Visual money.** Always show coins/notes/bars. Never abstract numbers alone for ages < 10.
4. **TTS mandatory for ages 3-7.** Every scenario text auto-plays. If TTS fails, block gameplay.
5. **Real-world context.** Use items kids recognize (toys, snacks, bus fare, phone credit).
6. **Reflection required.** Every scenario ends with: "What did you learn? Would you change anything?"

---

# 4. PILLAR 4: LIFE MASTERY — "Real World"

## Main Skill ID
`LIFE`

## Game Mode
**Real World** — sequence-based scenarios where the child plans, arranges, and executes real-life tasks. Sees the outcome of good/bad planning.

## Why Kids Need This NOW
- Finland: "Life skills" (kotitalous) is a mandatory school subject for ALL genders from age 7
- Singapore: Practical skills are part of the holistic education model
- Parents globally report: *"My teenager cannot cook, plan their day, or handle basic emergencies"*
- This pillar makes abstract planning concrete — kids plan *real* things

## The 8 Sub-Skills

### Quick Reference Table
| Sub-Skill ID | Name | Min Age | Max Age | What the child actually does |
|-------------|------|---------|---------|------------------------------|
| `LIFE_DAILY_PLANNING` | Planning Your Day | 5 | 14 | Arranges activities in a realistic schedule with time limits |
| `LIFE_SIMPLE_COOKING` | Cooking & Nutrition | 5 | 17 | Follows recipe steps, understands healthy choices |
| `LIFE_TIME_MANAGEMENT` | Time Management | 7 | 17 | Estimates how long tasks take — then sees if they were right |
| `LIFE_SAFETY_AWARENESS` | Safety & Emergencies | 5 | 14 | *"What do you do if...?"* — fire, lost, stranger, injury |
| `LIFE_HEALTH_DECISIONS` | Health & Wellbeing | 8 | 17 | Sleep, exercise, screen time — sees consequences of choices |
| `LIFE_HOUSEHOLD_TASKS` | Helping at Home | 3 | 10 | Sorts laundry, sets table — sequence and responsibility |
| `LIFE_GOAL_SETTING` | Setting & Tracking Goals | 10 | 17 | Sets a 2-week goal, breaks it down, tracks progress |
| `LIFE_PROBLEM_SOLVING_REAL` | Real-World Problem Solving | 8 | 17 | *"The car broke down. It's raining. You have 30 minutes."* |

---

### Detailed Sub-Skill Definitions

#### `LIFE_DAILY_PLANNING`
**Name:** Planning Your Day  
**Ages:** 5-14  
**Learning Objective:** The child arranges activities in a timeline with realistic time limits. Learns that time is finite and choices have consequences.

**Scenario Guideline:**
- Give the child a timeline (morning to night, visual clock/bar)
- Present 5-8 tasks (some required, some optional)
- Each task has a duration (shown visually)
- Child drags tasks into time slots
- System shows consequences: rushed, missed, relaxed, etc.

**Example Scenario (Age 8-10):**
```
Setup: Saturday. You wake at 10am. You have 6 hours before dinner.
       Tasks: Homework (1.5h), lunch (30min), play with friend (2h), help mom clean (1h), 
       free time (flexible). Friend arrives at 2pm.
Child action: Drags tasks onto timeline.
→ If homework last: "Friend is waiting. You feel rushed. Homework is sloppy."
→ If homework first: "You finish, play guilt-free, help mom after. She's happy."
→ System shows FEELING icons at each time slot: 😰 rushed, 😊 relaxed, 😢 sad friend waiting
→ Reflection: "What felt best? What would you change?"
```

---

#### `LIFE_SIMPLE_COOKING`
**Name:** Cooking & Nutrition  
**Ages:** 5-17  
**Learning Objective:** The child follows recipe steps in the correct order, understands ingredient substitutions, and learns about healthy vs unhealthy choices.

**Scenario Guideline:**
- Present a recipe (visual steps: 1-2-3-4)
- Child drags ingredients/actions into sequence
- If wrong order → consequence (burnt food, missing ingredient)
- Advanced (ages 10+): Substitution choices, nutrition labels, calorie awareness

**Example Scenario (Age 5-7):**
```
Setup: Make a peanut butter sandwich.
       Steps: [Get bread] [Spread peanut butter] [Put top slice on] [Cut in half]
Child action: Drags steps into order.
→ If "spread" before "get bread": "Oops! You're spreading on the table! Get the bread first."
→ Correct order: Each step animates. Sandwich appears. "Yum!"
→ TTS: "You made a sandwich! What do you want to make next?"
```

**Example Scenario (Age 11-13):**
```
Setup: Make pasta with sauce.
       Steps: [Boil water] [Add pasta] [Cook 10 min] [Drain] [Add sauce] [Serve]
Child action: Arranges steps.
→ If "add pasta" before "boil water": "Pasta is in cold water. It won't cook!"
→ If "cook 5 min": "It's still hard. You need to cook longer."
→ Bonus: Nutrition check: "This sauce has 12g sugar. Want to make a healthier one?"
→ Reflection: "What happens if you skip a step? Why does order matter?"
```

---

#### `LIFE_TIME_MANAGEMENT`
**Name:** Time Management  
**Ages:** 7-17  
**Learning Objective:** The child *estimates* how long tasks take, then sees the actual time. Learns to plan better by calibrating their estimates.

**Scenario Guideline:**
- Present 3-5 tasks (homework, shower, walk dog, call grandma)
- Child *estimates* duration for each (slider: 5min - 2h)
- Then: "Let's see how long it actually takes!"
- System reveals real durations — child compares
- Reflection: "What took longer than you thought? Why?"

**Example Scenario (Age 10-12):**
```
Setup: You have 3 tasks before bed.
       Task 1: Finish homework. Estimate: ___ minutes.
       Task 2: Shower and brush teeth. Estimate: ___ minutes.
       Task 3: Pack school bag. Estimate: ___ minutes.
Child action: Slides to estimate (e.g., homework = 30min, shower = 10min, pack = 5min).
→ System simulates: "Homework took 45min (harder than expected). 
   Shower took 15min (you got distracted). Pack took 8min (forgot where things were)."
→ Total: 68 minutes. You estimated 45 minutes.
→ Consequence: "It's now 10:30pm. You're tired. Next time, add 20 extra minutes!"
→ Reflection: "What surprised you? How will you plan better?"
```

---

#### `LIFE_SAFETY_AWARENESS`
**Name:** Safety & Emergencies  
**Ages:** 5-14  
**Learning Objective:** The child knows what to do in common emergencies (fire, getting lost, stranger approaches, minor injury). Practices decision-making under pressure.

**Scenario Guideline:**
- Present an emergency situation (visual + TTS for ages ≤ 7)
- Offer 3-4 actions (no "correct" label — child chooses)
- Consequence shows outcome (safe, unsafe, better option available)
- Reflection: "What did you do? What else could you have done?"

**Example Scenario (Age 5-7):**
```
Setup: You smell smoke in your house. What do you do?
       A) Hide under your bed.
       B) Run to your parents' room.
       C) Open the window and shout "Fire!"
       D) Call 112 (emergency number).
Child action: Taps A, B, C, or D.
→ If A: "Hiding makes it hard for rescuers to find you. Not safe!"
→ If B: "Good! Tell your parents immediately."
→ If C: "Smart! You're getting help."
→ If D: "Excellent! You called for help. The fire truck is coming."
→ System shows ALL outcomes, then: "What would you do FIRST?"
→ Reflection: "Why is telling an adult important?"
```

**Example Scenario (Age 10-12):**
```
Setup: You're at the mall with friends. You turn around and they're gone.
       A) Start crying and stay where you are.
       B) Look for them in every store.
       C) Go to the information desk and ask for help.
       D) Call your mom.
Child action: Chooses A, B, C, or D.
→ If A: "A security guard sees you and helps. Staying put was smart!"
→ If B: "You get more lost. Now you can't find the exit."
→ If C: "Perfect! They announce your name. Your friends come back."
→ If D: "Your mom is worried, but she comes to get you. Crisis solved."
→ Reflection: "What's the safest option when lost in public?"
```

---

#### `LIFE_HEALTH_DECISIONS`
**Name:** Health & Wellbeing  
**Ages:** 8-17  
**Learning Objective:** The child sees how daily choices (sleep, exercise, screen time, food) affect their energy, mood, and performance. Learns cause-and-effect for health.

**Scenario Guideline:**
- Present a week (7 days)
- Each day: child chooses sleep time, screen time, exercise, food
- System tracks: energy bar, mood meter, performance score
- By day 7: child sees cumulative effect
- Reflection: "What pattern do you see? What would you change?"

**Example Scenario (Age 11-13):**
```
Setup: It's Monday. You have a big test on Friday. Plan your week.
       Each day: Choose sleep time (6h, 7h, 8h, 9h), screen time (0h, 1h, 2h, 3h+), 
       exercise (yes/no), meals (healthy, mixed, junk).
Child action: Sets sliders for each day.
→ Day 1: 6h sleep, 3h screen, no exercise, junk food.
   → System: "Energy: 40%. Mood: 😞. Focus: Low."
→ Day 3: Still low energy. Hard to study.
→ Day 5 (test day): "You're exhausted. The test feels impossible."
→ Alternative path: 8h sleep, 1h screen, daily exercise, healthy food.
   → Test day: "Energy: 90%. Mood: 😊. You aced it!"
→ Reflection: "What's the link between sleep and performance? Can you fix it mid-week?"
```

---

#### `LIFE_HOUSEHOLD_TASKS`
**Name:** Helping at Home  
**Ages:** 3-10  
**Learning Objective:** The child learns to do common household tasks in the correct sequence. Understands responsibility and contribution to the family.

**Scenario Guideline:**
- Present a task (set the table, sort laundry, water plants)
- Child arranges steps or drags items to correct locations
- Consequence: visual feedback (table looks nice, plants grow, laundry is sorted)
- Ages 3-5: Simple drag-and-drop. Ages 8-10: Multi-step sequences with time limits

**Example Scenario (Age 3-5):**
```
Setup: Help Teddy get dressed for school.
       Items: [Shoes] [Socks] [Shirt] [Pants] [Jacket] [Hat]
Child action: Drags items in order.
→ If shoes before socks: "Oops! Shoes slide on bare feet! Teddy's feet hurt. 😢"
→ Correct order: Pants → Shirt → Socks → Shoes → Jacket → Hat.
   → Each item clicks into place with a happy sound. ✨
→ TTS: "You helped Teddy! He's ready for school!"
```

**Example Scenario (Age 8-10):**
```
Setup: Your parents are coming home in 30 minutes. The house is messy.
       Tasks: [Put toys in box] [Wipe table] [Put dishes in sink] [Vacuum floor] [Take out trash]
Child action: Chooses task order.
→ If vacuum first (floor is dirty from toys): "You're vacuuming over toys! Clean them first."
→ If trash first: "Good start! The smell is gone."
→ Timer runs. If not done in 30 min: "Parents arrive. The house is half-done. They help you finish."
→ If done in time: "Wow! The house looks great. Parents are proud. 😊"
→ Reflection: "What's the best order for tasks? Why does it matter?"
```

---

#### `LIFE_GOAL_SETTING`
**Name:** Setting & Tracking Goals  
**Ages:** 10-17  
**Learning Objective:** The child sets a 2-week goal, breaks it into daily steps, tracks progress, and reflects on what worked or didn't.

**Scenario Guideline:**
- Child picks a goal (learn a skill, save money, improve a grade, build something)
- System asks: "Break it into smaller steps."
- Child creates a 2-week plan (daily checkboxes)
- Each day: "Did you do today's step? Yes/No"
- After 2 weeks: review progress
- Reflection: "What made it hard? What helped you succeed?"

**Example Scenario (Age 12-14):**
```
Setup: You want to learn 10 new skateboard tricks in 2 weeks.
Child action: Breaks it down.
   → Week 1: Learn tricks 1-5 (1 trick every 2 days).
   → Week 2: Learn tricks 6-10 (1 trick every 2 days). Practice daily.
System: Tracks progress each day.
→ Day 3: "Did you practice today?" → Yes: ✅ Trick 2 learned! → No: "Uh oh, falling behind."
→ Day 10: Only 4 tricks learned. "You're behind. Work extra this weekend?"
→ Day 14: Review: 8 tricks learned. Close!
→ Reflection: "What got in the way? If you had 3 weeks, would you succeed? What would you change?"
```

---

#### `LIFE_PROBLEM_SOLVING_REAL`
**Name:** Real-World Problem Solving  
**Ages:** 8-17  
**Learning Objective:** The child faces a realistic problem with constraints (time, resources, people). Must prioritize, improvise, and execute a plan.

**Scenario Guideline:**
- Present a problem (broken car, lost wallet, sick pet, missed bus)
- Give constraints (30 minutes, no phone, €10, etc.)
- Child chooses actions in order
- Consequence chain unfolds — shows what happened
- Reflection: "What was your strategy? Did it work? What else could you have tried?"

**Example Scenario (Age 11-13):**
```
Setup: You're biking to your friend's house. 10 minutes away. 
       Suddenly: flat tire. You don't have a repair kit. 
       Constraints: Friend expects you in 20 minutes. You have €5. Phone battery: 5%.
Child action: What do you do?
   A) Walk the bike to friend's house (takes 30 min → late).
   B) Call friend to pick you up (uses last battery).
   C) Go to nearby shop to buy repair kit (€8 — you don't have enough).
   D) Ask a passing stranger for help.
→ If A: You arrive 10 min late, tired, but safe. Friend understands.
→ If B: Friend's mom drives you. Problem solved fast!
→ If C: Shop owner sees you're short €3. Gives you the kit anyway. Kindness wins!
→ If D: Stranger helps you fix it in 5 min. You arrive on time!
→ Reflection: "What was the fastest solution? The safest? Which would you choose?"
```

---

## Scenario Design Rules for LIFE Pillar

1. **Sequence matters.** Wrong order = consequence (burnt food, forgotten item, chaos).
2. **Time limits create realism.** "You have 30 minutes" makes planning urgent.
3. **No single "right answer."** Multiple paths can work — reflect on trade-offs.
4. **TTS mandatory for ages 3-7.** All setup text and feedback is spoken.
5. **Real-world items only.** No fantasy — use real tasks kids/parents recognize.
6. **Reflection is required.** Every scenario ends with: "What would you change?"

---

# 5. PILLAR 5: DIGITAL & TECH THINKING — "Tech Detectives"

## Main Skill ID
`TECH`

## Game Mode
**Tech Detectives** — scenario-choice gameplay where the child evaluates online situations, understands how tech works, and makes safe decisions.

## Why Kids Need This NOW
- 93% of children aged 3-17 are online (WHO 2024 estimate)
- Singapore: "Media Literacy" is mandatory from age 6
- Finland: Digital citizenship taught from age 7
- Parents' #1 fear: *"Is my child safe online?"* — we can teach them to protect themselves

## The 8 Sub-Skills

### Quick Reference Table
| Sub-Skill ID | Name | Min Age | Max Age | What the child actually does |
|-------------|------|---------|---------|------------------------------|
| `TECH_ONLINE_SAFETY` | Online Safety | 5 | 14 | Identifies safe vs unsafe situations in scenarios |
| `TECH_STRANGER_DANGER` | Talking to Strangers Online | 5 | 12 | *"This person asked for your address. What do you do?"* |
| `TECH_SCREEN_TIME` | Screen Time Awareness | 7 | 14 | Sees how time passes — plans screen vs non-screen activities |
| `TECH_HOW_APPS_WORK` | How Apps & Websites Work | 8 | 14 | Simple mental model: input → processing → output |
| `TECH_DATA_PRIVACY` | My Data, My Choice | 10 | 17 | *"This app wants your birthday. Should you give it?"* |
| `TECH_FAKE_NEWS` | Real vs Fake Information | 10 | 17 | Evaluates a "news headline" — is it trustworthy? |
| `TECH_CODING_THINKING` | Computational Thinking | 8 | 17 | Breaks problems into steps — the thinking behind code |
| `TECH_AI_LITERACY` | Understanding AI | 11 | 17 | *"AI wrote this. Can you tell? Is it always right?"* |

---

### Detailed Sub-Skill Definitions

#### `TECH_ONLINE_SAFETY`
**Name:** Online Safety  
**Ages:** 5-14  
**Learning Objective:** The child recognizes common online dangers (scams, inappropriate content, cyberbullying) and knows what to do.

**Scenario Guideline:**
- Present a chat/message/website screenshot (visual + text)
- Child evaluates: "Is this safe?"
- Options: "Trust it," "Ask a parent," "Block," "Report," "Ignore"
- Consequence shows what happens with each choice
- Reflection: "What clues told you it was unsafe?"

**Example Scenario (Age 8-10):**
```
Setup: You're playing an online game. A message pops up:
       "CONGRATS! YOU WON! Click here for your FREE prize!"
Child action: What do you do?
   A) Click the link.
   B) Ask your parent if it's real.
   C) Ignore it and keep playing.
   D) Report it to the game admins.
→ If A: "It's a virus! Your game account is hacked. 😢"
→ If B: "Your parent says it's a scam. Good job asking!"
→ If C: "Smart! You kept playing safely."
→ If D: "The admins block the scammer. You protected other players too!"
→ Reflection: "What was the clue this was fake? (Hint: 'FREE' + 'Click here')"
```

---

#### `TECH_STRANGER_DANGER`
**Name:** Talking to Strangers Online  
**Ages:** 5-12  
**Learning Objective:** The child understands that not everyone online is who they say they are. Learns to protect personal information and tell a trusted adult.

**Scenario Guideline:**
- Present a chat conversation (anonymized, but realistic)
- Stranger asks questions (name, age, school, address, photo)
- Child chooses how to respond
- Consequence shows safety outcome
- Reflection: "What information is safe to share? What isn't?"

**Example Scenario (Age 10-12):**
```
Setup: You're on a game chat. Someone messages you:
       "Hey! I'm 11 too. What's your name? Where do you go to school? Want to be friends?"
Child action: What do you say?
   A) Tell them your full name and school.
   B) Say "I don't share that info with people I don't know."
   C) Ask your parent if it's okay to answer.
   D) Ask THEM questions back: "Who are you? How do you know my age?"
→ If A: "They know where to find you now. NOT SAFE. Tell a parent immediately."
→ If B: "Smart! They stop messaging you. You stayed safe."
→ If C: "Your parent says no. They help you block the person."
→ If D: "They say 'Never mind' and disappear. Suspicious!"
→ Reflection: "Why is your school name private? What if they're not really 11?"
```

---

#### `TECH_SCREEN_TIME`
**Name:** Screen Time Awareness  
**Ages:** 7-14  
**Learning Objective:** The child sees how time passes when using screens. Learns to balance screen time with other activities and notices how it affects their mood/energy.

**Scenario Guideline:**
- Give the child a daily schedule (after school to bedtime)
- Present options: homework, play outside, screen time, chores, family dinner
- Child allocates time (sliders or drag onto timeline)
- System shows: "Screen time: 3 hours. Outdoor time: 0 hours."
- Consequence: mood/energy bar + reflection

**Example Scenario (Age 10-12):**
```
Setup: It's Saturday. You have 8 free hours.
       Options: Watch YouTube (unlimited), play outside (2h max before dark), 
       homework (1h), video games (unlimited), read (flexible), call friends (1h).
Child action: Drags activities onto timeline.
→ If 6 hours of screens: "It's 8pm. You feel tired and bored. You didn't go outside at all."
→ If balanced: "You played outside, finished homework, had 2 hours of games. You feel great!"
→ System shows: 📊 Screen time: 6h. Mood: 😐. Energy: 40%.
   vs 📊 Screen time: 2h. Mood: 😊. Energy: 85%.
→ Reflection: "How did you feel after too much screen time? What's the right balance for you?"
```

---

#### `TECH_HOW_APPS_WORK`
**Name:** How Apps & Websites Work  
**Ages:** 8-14  
**Learning Objective:** The child builds a simple mental model of how technology works: input → processing → output. Understands that apps aren't magic — someone built them.

**Scenario Guideline:**
- Use a visual "app builder" (blocks or flowchart)
- Child assembles: "If user clicks button → show message" or "If user types name → save it"
- System executes the logic they built
- Child sees: "I created this behavior!"
- Reflection: "What happens when you press a button? Who decides?"

**Example Scenario (Age 11-13):**
```
Setup: Build a simple "greeting app."
       Steps: [User types their name] → [App stores it] → [App says "Hello, [name]!"]
Child action: Drags blocks into order.
→ If wrong order (say hello before storing name): "Hello, ! (no name appears)"
→ Correct order: "Hello, Emma!" (their name appears)
→ Advanced: "Add a rule: If name is empty, say 'Please enter your name.'"
→ Child builds the IF-THEN logic.
→ Reflection: "Who decides what an app does? Can you build your own?"
```

---

#### `TECH_DATA_PRIVACY`
**Name:** My Data, My Choice  
**Ages:** 10-17  
**Learning Objective:** The child understands that apps collect data. Learns to evaluate: "Do they NEED this info? What will they do with it?"

**Scenario Guideline:**
- Present an app permission request (screenshot-style)
- App asks for: location, contacts, photos, microphone, birthday, etc.
- Child chooses: Allow or Deny
- Consequence shows: "The app works / doesn't work. Your data is safe / at risk."
- Reflection: "What's the trade-off?"

**Example Scenario (Age 12-14):**
```
Setup: You download a "fun quiz app." It asks permission for:
       📍 Your location — "To find friends nearby"
       📷 Your photos — "To make custom avatars"
       🎤 Your microphone — "For voice commands"
       🎂 Your birthday — "To wish you happy birthday"
Child action: Allow or Deny each one.
→ If Allow All: "The app works! But your location is tracked 24/7. Creepy."
→ If Deny All: "The app says 'We need permissions to work.' It closes."
→ If Allow photos only: "You get a custom avatar! The rest stays private."
→ Reflection: "Did the app NEED your location? What's the risk? Can you trust it?"
```

---

#### `TECH_FAKE_NEWS`
**Name:** Real vs Fake Information  
**Ages:** 10-17  
**Learning Objective:** The child evaluates online information for credibility. Learns to spot fake news, clickbait, and misleading content.

**Scenario Guideline:**
- Present 3-5 headlines or social media posts
- Child evaluates each: "Real or Fake?"
- System reveals the truth + explains how to tell
- Reflection: "What clues did you notice?"

**Example Scenario (Age 13-15):**
```
Setup: You see this headline on social media:
       "SCIENTISTS DISCOVER DINOSAURS STILL ALIVE IN SECRET JUNGLE!!!"
       Source: "TotallyRealNews.com" (no verified badge)
       Posted by: "User12345" (account created yesterday)
Child action: Real or Fake?
→ If Real: "Nope! Check the source. No reputable outlet reported this."
→ If Fake: "Correct! Clues: ALL CAPS, no credible source, brand new account."
→ Then: "How do you check if news is real?" 
   → Cross-check with known outlets (BBC, Reuters, AP).
   → Look for verified sources.
   → Ask: Does this sound too crazy to be true?
→ Reflection: "What's the danger of sharing fake news? How do you stop it?"
```

---

#### `TECH_CODING_THINKING`
**Name:** Computational Thinking  
**Ages:** 8-17  
**Learning Objective:** The child learns to break problems into steps, identify patterns, and create logical sequences — the foundation of coding, even without writing code.

**Scenario Guideline:**
- Present a real-world problem (plan a route, sort items, automate a task)
- Child creates a step-by-step "algorithm"
- System executes it — shows if it works
- Reflection: "Did your steps work? What did you miss?"

**Example Scenario (Age 10-12):**
```
Setup: You're a robot programmed to make a sandwich. 
       Instructions must be VERY specific (robots can't think!).
       Available actions: [Pick up bread] [Open jar] [Spread PB] [Close sandwich] [Cut]
Child action: Writes the sequence.
→ If "Spread PB" before "Open jar": "Error! Jar is closed. Robot is confused."
→ If "Cut" before "Close sandwich": "You cut the open sandwich. Mess everywhere!"
→ Correct: [Pick up bread] → [Open jar] → [Spread PB] → [Close sandwich] → [Cut]
   → "Success! Sandwich complete. 🥪"
→ Advanced: "Now do it for 5 sandwiches. Can you use a LOOP?"
→ Reflection: "Why does order matter? What's the difference between robot logic and human logic?"
```

---

#### `TECH_AI_LITERACY`
**Name:** Understanding AI  
**Ages:** 11-17  
**Learning Objective:** The child understands what AI is, how it works (pattern recognition, not magic), and when to trust or question it.

**Scenario Guideline:**
- Present AI-generated content (text, image, answer to a question)
- Child evaluates: "Did AI write this? Is it correct?"
- System reveals: "Yes, AI wrote it. Here's what it got wrong."
- Reflection: "When is AI helpful? When should you double-check?"

**Example Scenario (Age 14-17):**
```
Setup: You ask an AI chatbot: "What's the capital of Australia?"
       AI says: "Sydney."
Child action: Correct or Incorrect?
→ If Correct: "Nope! AI made a mistake. The capital is Canberra."
→ Why did AI get it wrong? "Sydney is more famous, so AI guessed based on patterns."
→ Then: "You ask AI to write your essay. It sounds great... but some facts are wrong."
→ Question: "Is it okay to submit this? What should you do?"
   A) Submit as-is (consequence: teacher catches it, you lose trust).
   B) Fact-check every claim (consequence: takes time, but you learn + submit accurate work).
   C) Rewrite in your own words (consequence: AI was a starting point, you own the work).
→ Reflection: "When is AI a tool? When is it a crutch? How do you stay honest?"
```

---

## Scenario Design Rules for TECH Pillar

1. **Visual chats/screenshots.** Show realistic interfaces — kids recognize them.
2. **No fear-mongering.** Teach safety, not paranoia. Tone: empowering, not scary.
3. **Consequence > Lecture.** Show what happens, don't just say "that's bad."
4. **TTS mandatory for ages ≤ 7.** Safety scenarios MUST be spoken aloud.
5. **Parental involvement nudges.** Every scenario encourages: "Ask a parent if unsure."
6. **Reflection required.** "What clues helped you decide? What would you do differently?"

---

# 6. PILLAR 6: SOCIAL & CIVIC RESPONSIBILITY — "Community Builder"

## Main Skill ID
`CIVIC`

## Game Mode
**Community Builder** — collaborative and consequence-based scenarios where the child makes decisions that affect others. Learns fairness, teamwork, and citizenship.

## Why Kids Need This NOW
- Singapore: Social harmony education is a national priority from age 5
- Finland: Collaborative learning and civic responsibility from age 7
- The world needs kids who think about others, not just themselves
- This is also our school sales story: "21st century skills" always includes citizenship

## The 8 Sub-Skills

### Quick Reference Table
| Sub-Skill ID | Name | Min Age | Max Age | What the child actually does |
|-------------|------|---------|---------|------------------------------|
| `CIVIC_FAIRNESS` | Understanding Fairness | 3 | 10 | *"Is this fair? Why or why not?"* — resource distribution |
| `CIVIC_TEAMWORK` | Working as a Team | 5 | 14 | Collaborative puzzles where individual success = team failure |
| `CIVIC_HELPING_OTHERS` | Helping & Volunteering | 5 | 13 | Chooses how to help — sees the impact |
| `CIVIC_ENVIRONMENT` | Caring for the Environment | 7 | 17 | Sees long-term impact of small daily choices |
| `CIVIC_CULTURAL_RESPECT` | Respecting Differences | 7 | 17 | Scenarios with diverse characters — perspective-taking |
| `CIVIC_LEADERSHIP` | Simple Leadership | 10 | 17 | *"Your group needs a plan. You're in charge. What do you do?"* |
| `CIVIC_VOTING_DECISIONS` | How Decisions Are Made Together | 11 | 17 | Simulates group decision-making — majority, consensus, trade-offs |
| `CIVIC_GLOBAL_AWARENESS` | Understanding the World | 11 | 17 | *"A drought in country X affects your food prices. Why?"* |

---

### Detailed Sub-Skill Definitions

#### `CIVIC_FAIRNESS`
**Name:** Understanding Fairness  
**Ages:** 3-10  
**Learning Objective:** The child evaluates resource distribution scenarios and decides: "Is this fair? Why or why not?" Learns that fairness isn't always "equal."

**Scenario Guideline:**
- Present a scenario (sharing toys, splitting chores, distributing snacks)
- Show 2-3 options (equal split, need-based, random)
- Child chooses what's fair
- Consequence shows reactions from others
- Reflection: "Was it fair to everyone? Why?"

**Example Scenario (Age 5-7):**
```
Setup: You and your friend have 4 cookies total.
       Option A: You get 2, friend gets 2 (equal).
       Option B: You get 3, friend gets 1 (you're bigger).
       Option C: You get 1, friend gets 3 (friend is hungrier).
Child action: Chooses A, B, or C.
→ If A: "You both smile. Fair!"
→ If B: "Friend is sad. 'That's not fair!' they say."
→ If C: "Friend is happy. You feel good for sharing more."
→ Reflection: "Is fair always the same? Does 'need' matter?"
```

**Example Scenario (Age 8-10):**
```
Setup: Your class has 100 pencils to share. 25 students.
       Option A: Everyone gets 4 pencils (4 left over).
       Option B: Students who lost theirs get 5, others get 3.
       Option C: Raffle the pencils randomly.
Child action: Chooses A, B, or C.
→ If A: "Easy and fair! But 4 pencils are wasted."
→ If B: "Kids who lost pencils are happy. Others grumble: 'I took care of mine!'"
→ If C: "Some kids get 6, some get 2. Chaos!"
→ Reflection: "What's fair: equal, or based on need? Does taking care of things matter?"
```

---

#### `CIVIC_TEAMWORK`
**Name:** Working as a Team  
**Ages:** 5-14  
**Learning Objective:** The child solves puzzles where they must cooperate. Individual success without teamwork = failure. Learns: "We win together or lose together."

**Scenario Guideline:**
- Present a puzzle (bridge-building, treasure hunt, escape room)
- Each "player" has a unique resource or ability
- Child must delegate, coordinate, and collaborate
- If they act alone → puzzle fails
- Reflection: "What role did each person play? What happens when one person doesn't help?"

**Example Scenario (Age 8-10):**
```
Setup: You and 2 friends need to cross a river.
       Resources: You have a rope. Anna has a boat. Ben has a paddle.
       Problem: Boat needs paddle to move. Rope is needed to tie boat to shore.
Child action: What's the plan?
   A) Everyone goes separately (doesn't work — boat drifts, rope is short).
   B) Use rope + boat + paddle together: Tie boat, paddle across, all get over.
   C) You go first, leave others behind (they're stuck).
→ If A: "Boat drifts. Anna is stuck in the water!"
→ If B: "Perfect teamwork! Everyone crosses safely."
→ If C: "You made it... but your friends are angry. You left them."
→ Reflection: "What happens when the team doesn't work together? Who needed who?"
```

---

#### `CIVIC_HELPING_OTHERS`
**Name:** Helping & Volunteering  
**Ages:** 5-13  
**Learning Objective:** The child chooses how to help someone in need. Sees the direct impact of their choice. Learns empathy and responsibility.

**Scenario Guideline:**
- Present someone who needs help (elderly neighbor, lost pet, homeless person, sick friend)
- Offer 3-4 ways to help (time, money, items, skills)
- Child chooses one
- Consequence shows the impact
- Reflection: "How did helping make you feel? What if everyone helped?"

**Example Scenario (Age 7-9):**
```
Setup: Your neighbor, Mrs. Lopez, broke her leg. She can't walk her dog.
       How can you help?
       A) Walk her dog every day for 2 weeks.
       B) Make her a "Get Well Soon" card.
       C) Ask your parents to help her with groceries.
       D) Do nothing (too busy).
Child action: Chooses A, B, C, or D.
→ If A: "Mrs. Lopez is so grateful! The dog is happy too. She bakes you cookies."
→ If B: "She smiles. The card is on her fridge. But the dog still needs walks."
→ If C: "Your parents help. Mrs. Lopez says, 'Your family is so kind!'"
→ If D: "Her dog is sad. She struggles alone. How do you feel?"
→ Reflection: "What's the most helpful? Can you do more than one?"
```

---

#### `CIVIC_ENVIRONMENT`
**Name:** Caring for the Environment  
**Ages:** 7-17  
**Learning Objective:** The child sees the long-term impact of small daily choices (recycling, energy use, water waste). Understands: "My actions affect the planet."

**Scenario Guideline:**
- Present daily choices (plastic vs reusable, lights on/off, water running, trash sorting)
- Track impact over time (days → weeks → years)
- System shows: "Your CO2 footprint," "Water saved," "Trash reduced"
- Consequence: visual of environmental change (park cleaner, river polluted, etc.)
- Reflection: "What one change makes the biggest difference?"

**Example Scenario (Age 10-12):**
```
Setup: Track your choices for 1 week.
       Daily: Plastic water bottle or refillable? Leave lights on or turn off? 
       Walk to school or car ride? Trash goes where?
Child action: Makes choices each day.
→ If all bad choices: "You used 7 plastic bottles. CO2: +2kg. Trash: +1kg."
   → System shows: "Your city park looks like this [polluted image]."
→ If all good choices: "You saved 7 bottles. CO2: -3kg. Trash: -0.8kg."
   → System shows: "Your city park looks like this [clean, green image]."
→ Reflection: "What if EVERYONE in your class did the same? What changes?"
```

---

#### `CIVIC_CULTURAL_RESPECT`
**Name:** Respecting Differences  
**Ages:** 7-17  
**Learning Objective:** The child practices perspective-taking in scenarios with diverse characters (race, religion, language, ability). Learns: "Different is okay. Everyone has value."

**Scenario Guideline:**
- Present a diverse group (characters with varied backgrounds)
- Scenario involves a conflict or decision (who leads? whose tradition do we follow?)
- Child chooses how to handle it
- Consequence shows: harmony vs conflict, inclusion vs exclusion
- Reflection: "How did your choice make everyone feel?"

**Example Scenario (Age 10-12):**
```
Setup: Your school is planning a party. 
       Students celebrate: Christmas, Hanukkah, Eid, Diwali, and none.
       What theme should the party have?
       A) Christmas only (majority celebrates it).
       B) "Winter Festival" (includes everyone).
       C) Let each group decorate their own corner.
       D) No decorations (neutral).
Child action: Chooses A, B, C, or D.
→ If A: "Some kids feel left out. 'Why isn't my holiday included?'"
→ If B: "Everyone feels welcome! The party is about togetherness."
→ If C: "Beautiful! Every culture is celebrated. Kids learn from each other."
→ If D: "Safe... but boring. No one feels special."
→ Reflection: "How do you include everyone? Is 'majority rules' always fair?"
```

---

#### `CIVIC_LEADERSHIP`
**Name:** Simple Leadership  
**Ages:** 10-17  
**Learning Objective:** The child leads a group in a scenario. Must make decisions, delegate, and handle conflict. Learns: "Leadership is responsibility, not power."

**Scenario Guideline:**
- Child is "the leader" of a team (planning an event, solving a crisis, making a choice)
- Must decide: solo or consult others? Fair or fast? Safe or risky?
- Consequence shows: team morale, outcome, and whether they'd follow you again
- Reflection: "What makes a good leader? Would you lead differently next time?"

**Example Scenario (Age 12-14):**
```
Setup: You're team captain for a school project. Deadline: 1 week.
       Team: 5 people. 3 are working hard, 2 are slacking off.
       What do you do?
       A) Do their work for them (finish on time, but unfair).
       B) Tell the teacher they're not helping (they get in trouble).
       C) Talk to them: "We need everyone. Can you help?"
       D) Split the team: let the slackers fail, you work with the others.
Child action: Chooses A, B, C, or D.
→ If A: "Project succeeds! But you're exhausted and resentful."
→ If B: "They're mad at you. Team trust is broken."
→ If C: "They explain: 'We're stressed at home.' You help them. Team bonds!"
→ If D: "Your sub-team succeeds. The slackers fail. School questions your leadership."
→ Reflection: "What's fair? What's effective? Can a leader be both?"
```

---

#### `CIVIC_VOTING_DECISIONS`
**Name:** How Decisions Are Made Together  
**Ages:** 11-17  
**Learning Objective:** The child simulates group decision-making (voting, consensus, compromise). Learns: "Democracy isn't perfect, but it's fair."

**Scenario Guideline:**
- Present a group decision (where to go on a trip, how to spend class funds)
- Show voting methods: majority, consensus (everyone agrees), weighted (priority-based)
- Child sees outcome of each method
- Reflection: "Which method feels fairest? What if the minority disagrees strongly?"

**Example Scenario (Age 13-15):**
```
Setup: Your club has €100 to spend. 10 members. 3 options:
       A) Pizza party (6 votes).
       B) Donate to charity (3 votes).
       C) Buy equipment (1 vote).
Decision methods:
   → Majority: A wins (pizza party).
   → Consensus: Everyone must agree (takes forever, might not reach a decision).
   → Compromise: Pizza party, but donate €20 to charity too.
Child action: Which method should we use?
→ If Majority: "Pizza party happens! But 4 members are disappointed."
→ If Consensus: "Debate for hours. No decision. The €100 sits unused."
→ If Compromise: "Not everyone's first choice, but everyone gets something."
→ Reflection: "Is majority always fair? When should the minority's voice matter more?"
```

---

#### `CIVIC_GLOBAL_AWARENESS`
**Name:** Understanding the World  
**Ages:** 11-17  
**Learning Objective:** The child sees how global events (drought, war, trade, innovation) affect their daily life. Learns: "We're all connected."

**Scenario Guideline:**
- Present a global event (drought in a farming country, oil price spike, new tech invention)
- Show ripple effects (food prices rise, gas costs more, new jobs appear)
- Child traces cause → effect
- Reflection: "How are we connected? What can you do about it?"

**Example Scenario (Age 14-17):**
```
Setup: A drought hits a major wheat-growing country.
       What happens?
       A) Wheat prices rise globally.
       B) Bread and pasta cost more in your local store.
       C) Farmers in your country plant more wheat (opportunity).
       D) Food aid programs need donations.
Child action: Traces the effects.
→ System shows: "Your family's grocery bill went up 15%. Why?"
→ Child must connect: Drought → less wheat → higher prices → your family affected.
→ Then: "What can YOU do?"
   → Donate to food aid?
   → Waste less food at home?
   → Learn about climate change?
→ Reflection: "How does something in another country affect you? What's your role in the world?"
```

---

## Scenario Design Rules for CIVIC Pillar

1. **Diverse characters.** Show varied races, religions, abilities, languages — without making it "the point."
2. **No single "right answer."** Most civic decisions involve trade-offs — teach nuance, not rules.
3. **Consequence shows social impact.** How did others feel? What changed?
4. **TTS mandatory for ages ≤ 7.** All fairness and teamwork scenarios are spoken.
5. **Reflection is central.** "How did everyone feel? Would you choose differently?"
6. **Global > local for ages 11+.** Expand awareness beyond their own community.

---

# 7. INTEGRATION ARCHITECTURE

## How New Pillars Fit Into Existing Infrastructure

### No New Engines Required
> **Key principle:** The 4 new pillars use the SAME game engines and question-serving infrastructure as EQ and Logic. We add content and sub-skill definitions — we do NOT rebuild the platform.

| New Pillar | Maps To Existing Engine | Question Type Pattern |
|------------|------------------------|-----------------------|
| **Financial Literacy (`FIN`)** | Think & Feel engine | Consequence-based (same as EQ) |
| **Life Mastery (`LIFE`)** | Tower of Hanoi engine | Sequence + consequence |
| **Digital & Tech (`TECH`)** | Logic Detectives engine | Scenario-choice + what-would-you-do |
| **Social & Civic (`CIVIC`)** | Think & Feel engine | Consequence + collaborative |

### What Gets Extended

#### 1. `questionConfig.ts` (Single Source of Truth)
Add all 32 sub-skill IDs to the existing config:

```typescript
// Existing
SKILLS = {
  EQ: { ... },
  LOGIC: { ... },
  // NEW
  FIN: {
    FIN_COUNTING_MONEY: { minAge: 3, maxAge: 7, difficulty: [1,2,3] },
    FIN_EARNING_CONCEPT: { minAge: 5, maxAge: 10, difficulty: [1,2,3] },
    // ... all 8 FIN sub-skills
  },
  LIFE: { /* 8 sub-skills */ },
  TECH: { /* 8 sub-skills */ },
  CIVIC: { /* 8 sub-skills */ },
}
```

#### 2. SKILL_BASED_QUESTION_SYSTEM.md
- Coverage tracker extends to 56 sub-skills (24 existing + 32 new)
- Priority selection algorithm unchanged — it already handles N sub-skills generically
- Translation workflow unchanged — same 5 languages

#### 3. SELF_COMPARISON_SYSTEM.md
- Week-over-week progress calculation works identically for new pillars
- Growth charts render for all 6 pillars
- Mastery timelines extend automatically

#### 4. Parent + Teacher Dashboards
- Add 4 new pillar cards (same UI pattern as EQ and Logic)
- Suggestion engine generates real-world activities for all 6 pillars
- Conversation starters pull from all 6

#### 5. Data Models (MariaDB)
- `user_progress` table already has `skills: JSON` field — it now holds 56 sub-skills instead of 24
- No schema migration needed — JSON is flexible

---

# 8. AGE-SPECIFIC AVAILABILITY

Not all pillars are available to all ages. Here's the unlock map:

| Age Band | Available Pillars | Notes |
|----------|-------------------|-------|
| **3-5** | EQ, LOGIC, FIN, LIFE, CIVIC | TECH unlocks at age 5. All others available. |
| **5-7** | EQ, LOGIC, FIN, LIFE, TECH, CIVIC | All 6 pillars available. |
| **8-10** | All 6 | Advanced sub-skills unlock (e.g., FIN_BUDGETING, TECH_CODING_THINKING). |
| **11-13** | All 6 | Expert sub-skills unlock (e.g., FIN_BASIC_INVESTMENT, CIVIC_VOTING_DECISIONS). |
| **14-17** | All 6 | Full access to all sub-skills at highest difficulty. |

### Why TECH Unlocks Later
- **Online Safety** can start at age 5 (early exposure to devices)
- But **Computational Thinking** and **AI Literacy** require abstract reasoning (ages 8+)
- The pillar "unlocks" at age 5, but advanced sub-skills are age-gated

---

# 9. MONETIZATION BOUNDARY

## What's Free vs Premium

| Pillar | Tier | Rationale |
|--------|------|-----------|
| **EQ (Emotional Intelligence)** | Free | Core value prop — kids learn *how* to think. Everyone gets this. |
| **LOGIC (Logical Reasoning)** | Free | Core value prop — kids learn *how* to think. Everyone gets this. |
| **FIN (Financial Literacy)** | **Premium** | Real-life skills = premium value. Parents pay for this. |
| **LIFE (Life Mastery)** | **Premium** | Real-life skills = premium value. Finland model. |
| **TECH (Digital & Tech Thinking)** | **Premium** | Parents' #1 concern = online safety. This solves it. |
| **CIVIC (Social & Civic Responsibility)** | **Premium** | School sales story: "21st century skills" includes citizenship. |

### Why This Split?
1. **Free tier has full learning value** — EQ + Logic teach the thinking frameworks. Kids can play forever and grow.
2. **Premium tier solves parent pain** — "I want my child to be financially literate, safe online, and responsible" = Premium.
3. **School tier unlocks all 6 for all students** — schools don't want to paywall learning. We give them everything.

---

# 10. CODING RULES

## For Engineers Implementing These Pillars

### Hard Rules
1. **Never hard-code sub-skill IDs.** All 32 must live in `src/config/questionConfig.ts`.
2. **TTS mandatory for ages ≤ 7.** Every FIN, LIFE, TECH, CIVIC scenario targeting ages 3-7 must auto-play audio. If TTS fails, block gameplay.
3. **No MCQ patterns.** All scenarios are drag-and-drop, tap-to-choose, or slider-based. Never A/B/C/D radio buttons.
4. **Consequence > Correction.** Never say "wrong." Show what happened and let the child reflect.
5. **All strings in all 5 locales.** Every new scenario must have entries in en.json, es.json, hi.json, ar.json, de.json.
6. **Premium gate enforced server-side.** Free users cannot access FIN, LIFE, TECH, CIVIC questions. Check subscription status before serving questions.

### Checklist Before Shipping
- [ ] Sub-skill ID added to `questionConfig.ts`
- [ ] Age band min/max verified
- [ ] Difficulty levels defined (1-5)
- [ ] Scenario content written for 3 example ages (e.g., 5-7, 10-12, 14-17)
- [ ] TTS tested for ages ≤ 7 (auto-play + block-on-failure)
- [ ] All strings present in all 5 locale files
- [ ] Consequence chain tested (no "correct/wrong" language)
- [ ] Reflection prompt present at scenario end
- [ ] Coverage tracker integration verified (skill progress updates correctly)
- [ ] Parent dashboard shows the new sub-skill card
- [ ] Teacher dashboard shows the new sub-skill in class heatmap

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| **1.0** | **Feb 1, 2026** | **Co-Founder Team + Child Psychologist + Education Specialist** | **Initial specification. Defines all 4 new skill pillars (FIN, LIFE, TECH, CIVIC) with 32 sub-skills total. Includes: complete sub-skill definitions with age bands, scenario design guidelines with examples for every sub-skill, integration architecture (maps to existing engines), age-specific availability rules, monetization boundary (Premium tier), coding rules and ship checklist. Aligns with MASTER_DESIGN_FRAMEWORK.md v4.0 and ARCHITECT.md v3.0. Part of the 18-document architecture (Layer 2 — Doc #5).** |

---

**This document is binding. Every engineer implementing a new skill MUST reference this before writing any code. When in doubt, cross-reference MASTER_DESIGN_FRAMEWORK.md (Doc #2) and ARCHITECT.md (Doc #1).**

**Now go build skills that change lives. 🌍**
