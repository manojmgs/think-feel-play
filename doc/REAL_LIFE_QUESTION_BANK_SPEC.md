# 📚 REAL-LIFE QUESTION BANK SPECIFICATION
## Think-Feel-Play — Content Guidelines for FIN, LIFE, TECH, CIVIC Pillars

**Version:** 1.0  
**Created:** February 1, 2026  
**Status:** Active — Binding Content Specification  
**Authors:** Co-Founder Team + Child Psychologist + Education Specialist  
**Part of:** 18-Document Architecture (Layer 2 — Doc #6)

---

> **Purpose:** This document provides content creators, translators, and engineers with detailed blueprints for building questions across all 32 real-life sub-skills. Every question type, scenario template, and content guideline lives here.

---

## 📋 TABLE OF CONTENTS

1. [Overview](#1-overview)
2. [Question Types for Real-Life Skills](#2-question-types-for-real-life-skills)
3. [Content Creation Principles](#3-content-creation-principles)
4. [Financial Literacy (FIN) Question Templates](#4-financial-literacy-fin-question-templates)
5. [Life Mastery (LIFE) Question Templates](#5-life-mastery-life-question-templates)
6. [Digital & Tech Thinking (TECH) Question Templates](#6-digital--tech-thinking-tech-question-templates)
7. [Social & Civic Responsibility (CIVIC) Question Templates](#7-social--civic-responsibility-civic-question-templates)
8. [Difficulty Progression Rules](#8-difficulty-progression-rules)
9. [Translation Guidelines](#9-translation-guidelines)
10. [Content Review Checklist](#10-content-review-checklist)

---

# 1. OVERVIEW

## What This Document Defines

This spec provides **question templates and content blueprints** for the 4 new skill pillars:
- **Pillar 3:** Financial Literacy (FIN) — 8 sub-skills
- **Pillar 4:** Life Mastery (LIFE) — 8 sub-skills
- **Pillar 5:** Digital & Tech Thinking (TECH) — 8 sub-skills
- **Pillar 6:** Social & Civic Responsibility (CIVIC) — 8 sub-skills

**Total:** 32 sub-skills × 3 difficulty levels × 5 languages = **480 question templates minimum**

## Who Uses This Document

| Role | How They Use It |
|------|----------------|
| **Content Writers** | Follow templates to create scenarios in original language (English) |
| **Translators** | Adapt scenarios to es, hi, ar, de while preserving cultural relevance |
| **Engineers** | Implement question types, validate against schema, integrate with game engines |
| **QA** | Verify questions match spec, test TTS triggers, check age-appropriateness |

## How This Extends Existing Architecture

The **SKILL_BASED_QUESTION_SYSTEM.md** defines the infrastructure (coverage tracking, priority selection, question sets). This document defines the **content** that flows through that infrastructure.

**Integration points:**
- Every question references a `subSkillId` from `SKILL_TAXONOMY_MASTER_CONFIG.ts`
- Questions use existing question types (scenario-choice, drag-drop, sequence-ordering)
- Coverage tracker works identically — these are just new sub-skills in the same system

---

# 2. QUESTION TYPES FOR REAL-LIFE SKILLS

## Core Question Types

Real-life skill questions use the **same question types** as EQ and Logic, but with different content patterns.

### Quick Reference Table

| Question Type | Ages | Pillars That Use It | Example Use |
|--------------|------|---------------------|-------------|
| `image-choice` | 3-7 | FIN, LIFE, CIVIC | "Tap the coin that costs 5 cents" |
| `drag-drop` | 3-10 | FIN, LIFE, CIVIC | "Drag items: NEED or WANT?" |
| `scenario-choice` | 5-17 | FIN, LIFE, TECH, CIVIC | "You have €10. The toy costs €8. The snack costs €5. What do you buy?" |
| `sequence-ordering` | 5-14 | LIFE | "Put these steps in order: [Get bread] [Spread PB] [Close sandwich]" |
| `timeline-planning` | 7-17 | LIFE | "Arrange your Saturday schedule (drag tasks onto timeline)" |
| `slider-allocation` | 8-17 | FIN, CIVIC | "You have €50. Split between: Save, Spend, Give (sliders)" |
| `chat-simulation` | 8-17 | TECH | "Someone online asks: 'Where do you live?' What do you say?" |
| `multi-step-consequence` | 8-17 | FIN, LIFE, TECH, CIVIC | "Your choice leads to a 3-step consequence chain. Reflection follows." |
| `case-study` | 11-17 | CIVIC, TECH | "Read this news headline. Real or fake? Explain." |
| `goal-tracker` | 10-17 | LIFE | "Set a 2-week goal. Break into daily steps. Track progress." |

---

# 3. CONTENT CREATION PRINCIPLES

## Universal Rules for ALL Real-Life Questions

### 1. **No MCQ Patterns Ever**
❌ Never: "Which is correct? A) Save B) Spend C) Invest D) Give"  
✅ Always: "You have €10. Drag it into: Save, Spend, or Give. See what happens."

### 2. **Consequence > Correction**
❌ Never: "Wrong! Try again."  
✅ Always: "You bought the candy. Now you don't have enough for the bus home. What do you do?"

### 3. **Real-World Context Only**
- Use items kids recognize: coins, toys, snacks, phones, apps, school supplies
- Use scenarios kids face: allowance, chores, screen time, homework, friends
- No fantasy: No dragons, wizards, or magic. Real-life only.

### 4. **TTS Mandatory for Ages 3-7**
- Every scenario setup, every choice label, every consequence text MUST have a `ttsKey` in the locale file
- If TTS fails for ages 3-7 → block gameplay, alert parent
- Ages 8+: TTS optional (tap 💬 icon to hear)

### 5. **Reflection Always Required**
Every scenario ends with a reflection prompt:
- Ages 3-7: "How did that feel? 😊😐😢" (tap emotion face)
- Ages 8-10: "What would you change? Why?"
- Ages 11+: "What trade-off did you make? Was it worth it? What did you learn?"

### 6. **Cultural Sensitivity**
- Money: Show multiple currencies (€, $, ₹, AED) — adapt per locale
- Food: Vary examples (no pork in ar locale, vegetarian options in hi)
- Holidays: Use neutral terms or multi-faith examples
- Names: Use diverse character names (Emma, Sofia, Arjun, Fatima, Ahmed, Yuki)

### 7. **Avoid Gendered Stereotypes**
- ❌ "Mom cooks dinner" (always)
- ✅ "Your parent cooks dinner" OR "You help cook dinner"
- Show boys doing chores, girls in STEM, all genders in all roles

### 8. **Localization ≠ Direct Translation**
- **English (en):** "You get $5 allowance."
- **Spanish (es):** "Recibes 5€ de paga."
- **Hindi (hi):** "तुम्हें ₹100 मिलते हैं।" (adjust amounts to local context)
- **Arabic (ar):** Entire layout flips (RTL), amounts in AED
- **German (de):** "Du bekommst 5€ Taschengeld."

---

# 4. FINANCIAL LITERACY (FIN) QUESTION TEMPLATES

## Sub-Skill: FIN_COUNTING_MONEY

### Template 1: Simple Purchase (Ages 3-5)
**Question Type:** `image-choice`  
**Difficulty:** Easy  
**Setup:**
```
You have 5 coins: 🪙🪙🪙🪙🪙
The toy costs 3 coins. The candy costs 2 coins.
What will you buy first?
```
**Choices:**
- [Image of toy] (tap)
- [Image of candy] (tap)

**Consequence Chain:**
- If toy: "You bought the toy! You have 2 coins left: 🪙🪙. You can buy candy too!"
- If candy: "You ate the candy! Yum. You have 3 coins left: 🪙🪙🪙. You can buy the toy!"

**Reflection:** "You got both! Next time, what if you only had 4 coins? Could you still get both?" (Ages 3-5: emotion face tap only)

**TTS Keys:**
- `fin.counting.setup1` (auto-play ages 3-5)
- `fin.counting.choice.toy` (spoken on tap)
- `fin.counting.choice.candy` (spoken on tap)
- `fin.counting.consequence.toy_first`
- `fin.counting.reflection1`

---

### Template 2: Not Enough Money (Ages 5-7)
**Question Type:** `scenario-choice`  
**Difficulty:** Medium  
**Setup:**
```
You have 5 coins: 🪙🪙🪙🪙🪙
The toy costs 4 coins. The candy costs 3 coins.
What do you buy?
```
**Choices:**
- Buy toy first (4 coins)
- Buy candy first (3 coins)
- Don't buy anything (save)

**Consequence Chain:**
- If toy first: "You have 1 coin left. Candy costs 3. You can't afford it. 😢"
- If candy first: "You have 2 coins left. Toy costs 4. You can't afford it. 😢"
- If save: "You saved all 5 coins! Maybe you can earn more and get both later."

**Reflection:** "Why couldn't you get both this time? What changed from before?"

**TTS Keys:**
- `fin.counting.setup2` (auto-play after 3s pause ages 5-7)
- `fin.counting.consequence.not_enough`
- `fin.counting.reflection2`

---

### Template 3: Coin Recognition (Ages 3-5)
**Question Type:** `image-choice`  
**Difficulty:** Easy  
**Setup:**
```
Which coin is worth 5 cents?
[Show 4 coin images: 1 cent, 5 cent, 10 cent, 25 cent]
```
**Choices:** Tap the correct coin.

**Consequence:**
- Correct: "Yes! That's 5 cents. You can buy a candy with 5 cents!"
- Incorrect: "This coin is [X cents]. Let's find the 5-cent coin. [Highlight correct one]"

**Reflection:** (none for ages 3-5 on pure recognition tasks)

---

## Sub-Skill: FIN_EARNING_CONCEPT

### Template 1: Work Then Spend (Ages 5-7)
**Question Type:** `sequence-ordering`  
**Difficulty:** Easy  
**Setup:**
```
Your piggy bank is empty: 🐷
You want a book. It costs 5 coins.
Your parent says: "Do 3 chores, earn 5 coins."
```
**Chores (drag to plan):**
- [Clean room] (2 coins)
- [Water plants] (2 coins)
- [Set table] (1 coin)

**Consequence:**
- If they pick all 3: "You earned 5 coins! Now you can buy the book. 📚"
- If they pick only 1-2: "You have [X] coins. The book costs 5. Do more chores?"

**Reflection:** "How did it feel to earn your own money? Was it hard?"

**TTS Keys:**
- `fin.earning.setup1`
- `fin.earning.consequence.success`
- `fin.earning.reflection1`

---

### Template 2: Earning Trade-offs (Ages 8-10)
**Question Type:** `scenario-choice`  
**Difficulty:** Medium  
**Setup:**
```
You want €10 for a game.
Your parent offers 3 ways to earn it:
A) Mow the lawn (2 hours, €10 today)
B) Tutor your sibling (4 hours over the week, €10 Friday)
C) Wash the car (1 hour, €5 today + €5 if you do it again next week)
```
**Choices:** Pick one.

**Consequence:**
- If A: "It's hard work, but you finish in 2 hours. You get €10 today! You buy the game now."
- If B: "It's easier but takes all week. Friday comes — you get €10! But the game sale ended yesterday. 😢"
- If C: "You earn €5 today. Not enough for the game. But you have a plan for next week!"

**Reflection:** "Which method was best? Fast money or more money? What if the game sale ended?"

---

## Sub-Skill: FIN_SAVING_VS_SPENDING

### Template 1: Buy Now or Wait (Ages 5-7)
**Question Type:** `scenario-choice`  
**Difficulty:** Easy  
**Setup:**
```
You have 10 coins. 
Option A: Buy a small toy today (10 coins).
Option B: Wait 1 week, you'll have 15 coins → buy a LEGO set!
```
**Choices:** A or B.

**Consequence:**
- If A: "You got the toy! It's fun... but tomorrow your friend shows you their LEGO set. You wish you had waited."
- If B: "It's hard to wait... but next week you get the LEGO set! It's even better than you thought. 🎉"

**Reflection:** "Was waiting hard? Was it worth it?"

---

### Template 2: Save for Emergency (Ages 11-13)
**Question Type:** `multi-step-consequence`  
**Difficulty:** Hard  
**Setup:**
```
You have €50 saved for a concert ticket (costs €45).
Suddenly: Your bike tire breaks. Repair costs €15.
What do you do?
A) Use €15 from concert savings → fix bike, have €35 left (not enough for concert)
B) Skip bike repair, walk everywhere → keep €50, go to concert
C) Ask parent for €15 loan → fix bike, pay back from birthday money
```
**Choices:** A, B, or C.

**Consequence Chain (3 steps each):**
- If A: Step 1: Bike fixed, you can ride. Step 2: Concert day — you're €10 short. Step 3: You watch friends go, you stay home. 😢
- If B: Step 1: Walking takes 40 extra minutes/day. Step 2: You're exhausted. Step 3: Concert was amazing... but you missed a week of bike rides.
- If C: Step 1: Bike fixed, concert paid. Step 2: Birthday comes — you owe €15. Step 3: You pay back, but you learned: loans have costs.

**Reflection:** "What's more important: the concert or the bike? Did you plan for emergencies?"

---

## Sub-Skill: FIN_BUDGETING

### Template 1: Weekly Budget (Ages 8-10)
**Question Type:** `slider-allocation`  
**Difficulty:** Medium  
**Setup:**
```
You have €20 for the week.
Must pay: School lunch (€10), Bus (€4).
Optional: Cinema (€6), Snacks (€3), Save (any leftover).
Allocate your money (sliders).
```
**Interaction:** Child drags sliders. Total must = €20.

**Consequence:**
- If they try to exceed €20: "You're over budget by €X! Remove something."
- If they allocate perfectly: "Great plan! You covered needs and chose [X]."
- If they forget lunch: "Day 3: You're hungry. No money for lunch. 😢"

**Reflection:** "What did you prioritize? Did you save anything? What would you change?"

---

## Sub-Skill: FIN_TRADE_OFFS

### Template 1: Quality vs Price (Ages 11-13)
**Question Type:** `scenario-choice`  
**Difficulty:** Hard  
**Setup:**
```
You need headphones.
Option A: €15 (basic, might break in 3 months)
Option B: €40 (high quality, lasts 2+ years)
You have €50 total.
```
**Choices:** A or B.

**Consequence:**
- If A: "They work! But... 3 months later they break. You need to buy again. Total spent: €30 over 6 months."
- If B: "Expensive! But... 2 years later, still perfect. Total spent: €40 over 2 years."

**Reflection:** "Which was better value? Sometimes cheaper costs more. Why?"

---

## Sub-Skill: FIN_NEEDS_VS_WANTS

### Template 1: Grocery Sorting (Ages 5-7)
**Question Type:** `drag-drop`  
**Difficulty:** Easy  
**Setup:**
```
Your family is shopping. You have €50.
Drag items: NEED (left) or WANT (right)?
Items: [Milk] [Bread] [Medicine] [Candy] [Toy] [Electricity bill] [Ice cream] [Vegetables]
```
**Validation:**
- NEED: Milk, Bread, Medicine, Electricity, Vegetables
- WANT: Candy, Toy, Ice cream

**Consequence:**
- Correct sorting: "Perfect! Your family needs [X]. The rest is extra."
- If candy in NEED: "Candy is yummy, but... do you NEED it to survive? Move it to WANT."

**Reflection:** "Why is medicine more important than candy? What if you only had €20?"

---

### Template 2: Fixed Budget Needs (Ages 8-10)
**Question Type:** `scenario-choice`  
**Difficulty:** Medium  
**Setup:**
```
Your family has €100 this week.
NEEDS: Rent (€60), Food (€25), Medicine (€10). Total: €95.
LEFT: €5.
What do you do with €5?
A) Buy candy for everyone
B) Save for next week
C) Give to charity
```
**Choices:** A, B, or C.

**Consequence:**
- If A: "Everyone enjoyed candy! But... next week, an emergency happens. No savings. 😢"
- If B: "Smart! Next week, your sister's bike breaks. The €5 helps pay for repair."
- If C: "The charity feeds 2 families. You feel good. But... next week, your phone breaks. No savings."

**Reflection:** "What's the right balance between fun, saving, and giving?"

---

## Sub-Skill: FIN_GIVING_SHARING

### Template 1: Split Gift Money (Ages 8-10)
**Question Type:** `slider-allocation`  
**Difficulty:** Medium  
**Setup:**
```
Your class has €50 for a teacher's gift.
5 students contributed:
You: €15, Anna: €10, Ben: €5, Clara: €10, Dan: €10.
Gift costs €40. You have €10 left. How do you split it?
A) Equal: Everyone gets €2.
B) By contribution: You get €3, Anna/Clara/Dan get €2, Ben gets €1.
C) Donate the €10 to the school library.
D) Save for the next class event.
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: Everyone feels fair, but Ben says "I gave less, I shouldn't get the same back."
- If B: You get more, but Clara feels it's unfair: "We should all be equal."
- If C: The librarian thanks the class. Everyone feels proud. But no one gets money back.
- If D: Smart planning! But Anna wanted her money back for lunch.

**Reflection:** "What does fairness mean to you? Did everyone agree with your choice?"

---

## Sub-Skill: FIN_BASIC_INVESTMENT

### Template 1: Where Money Grows (Ages 11-13)
**Question Type:** `multi-step-consequence`  
**Difficulty:** Expert  
**Setup:**
```
You earned €100 from tutoring.
Inflation: 3% this year.
Where do you put it?
A) Under your bed (€100 stays €100, but buys 3% less due to inflation)
B) Savings account (1.5% interest → €101.50)
C) Stock investment (50% chance: doubles to €200 OR drops to €50)
```
**Interaction:** Child can split (e.g., €50 in A, €50 in C).

**Consequence (1-year simulation):**
- System simulates. Shows results.
- If all in A: "You have €100, but bread that cost €1 now costs €1.03. You lost buying power."
- If all in B: "You have €101.50. Safe! But inflation still ate some value."
- If all in C and it wins: "You have €200! Risky, but it paid off."
- If all in C and it loses: "You have €50. Ouch. Risk didn't pay off."

**Reflection:** "What's your risk tolerance? Would you change your strategy? Why do people invest?"

---

# 5. LIFE MASTERY (LIFE) QUESTION TEMPLATES

## Sub-Skill: LIFE_DAILY_PLANNING

### Template 1: Morning Routine (Ages 5-7)
**Question Type:** `sequence-ordering`  
**Difficulty:** Easy  
**Setup:**
```
You need to get ready for school in 30 minutes.
Put these in order: [Brush teeth] [Get dressed] [Eat breakfast] [Pack bag]
```
**Validation:** Any sensible order works, but breakfast-last is suboptimal.

**Consequence:**
- If breakfast last: "You're full now, but... you're 5 minutes late! Rushing isn't fun."
- If logical order: "Perfect! You finished on time. You feel ready for school. 😊"

**Reflection:** "What happens if you eat first vs last? Which order works best for you?"

---

### Template 2: Saturday Schedule (Ages 8-10)
**Question Type:** `timeline-planning`  
**Difficulty:** Medium  
**Setup:**
```
It's Saturday. You wake at 10am. Bedtime: 8pm.
Tasks: Homework (1.5h), Lunch (30min), Play with friend (2h), Help mom (1h), Free time (flexible).
Friend arrives at 2pm.
Drag tasks onto the timeline.
```
**Validation:** Friend arrives at 2pm — they can't wait.

**Consequence:**
- If homework last: "Friend is waiting. You feel rushed. Homework is sloppy. 😰"
- If homework first: "You finish early, play guilt-free, help mom after. Perfect day! 😊"
- If no lunch planned: "You're starving by 3pm. Hard to focus."

**Reflection:** "How did you feel when rushed vs prepared? What would you change?"

---

## Sub-Skill: LIFE_SIMPLE_COOKING

### Template 1: Make a Sandwich (Ages 3-5)
**Question Type:** `sequence-ordering`  
**Difficulty:** Easy  
**Setup:**
```
Help Teddy make a peanut butter sandwich.
Steps: [Get bread] [Spread peanut butter] [Put top slice on] [Cut in half]
Drag into order.
```
**Validation:**
- Correct order: Each step animates, sandwich appears
- Wrong order (e.g., spread before bread): "Oops! You're spreading on the table! Get bread first."

**Consequence:** Visual feedback only (animation).

**Reflection:** "You made a sandwich! What do you want to make next?" (emotion face tap)

---

### Template 2: Follow a Recipe (Ages 8-10)
**Question Type:** `sequence-ordering`  
**Difficulty:** Medium  
**Setup:**
```
Make pasta with sauce.
Steps: [Boil water] [Add pasta] [Cook 10 min] [Drain] [Add sauce] [Serve]
Put in order.
```
**Validation:**
- If add pasta before boiling: "Pasta is in cold water. It won't cook!"
- If drain before cooking: "The pasta is still hard. Cook it first."

**Consequence:**
- Correct: "Perfect pasta! It tastes great. 🍝"
- Wrong order: "It's... weird. Crunchy or mushy. Not good."

**Reflection:** "Why does order matter? What happens if you skip a step?"

---

## Sub-Skill: LIFE_TIME_MANAGEMENT

### Template 1: Task Time Estimation (Ages 8-10)
**Question Type:** `slider-allocation`  
**Difficulty:** Medium  
**Setup:**
```
You have 3 tasks before bed.
Estimate how long each takes (slider: 5min - 2h):
1. Homework
2. Shower
3. Pack school bag
Then... we'll see how long they ACTUALLY take!
```
**Interaction:** Child sets sliders (estimates).

**Consequence:**
- System reveals: "Homework took 45min (you said 30min). Shower took 15min (you said 10min). Pack took 8min (you said 5min)."
- Total: 68 minutes. You estimated 45 minutes. You're 23 minutes off!
- Clock shows: It's 10:30pm. You're tired.

**Reflection:** "What surprised you? Next time, add extra time for hard tasks!"

---

## Sub-Skill: LIFE_SAFETY_AWARENESS

### Template 1: Fire at Home (Ages 5-7)
**Question Type:** `scenario-choice`  
**Difficulty:** Easy  
**Setup:**
```
You smell smoke in your house. What do you do?
A) Hide under your bed
B) Run to your parents' room
C) Open the window and shout "Fire!"
D) Call 112 (emergency)
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: "Hiding makes it hard for rescuers to find you. NOT SAFE! 😢"
- If B: "Good! Tell your parents immediately. ✓"
- If C: "Smart! You're getting help. ✓"
- If D: "Excellent! You called for help. The fire truck is coming. ✓"

**After showing all outcomes:** "What would you do FIRST? Why is telling an adult important?"

**Reflection:** (emotion face tap for ages 5-7)

---

### Template 2: Lost at the Mall (Ages 8-10)
**Question Type:** `scenario-choice`  
**Difficulty:** Medium  
**Setup:**
```
You're at the mall with friends. You turn around and they're gone.
A) Start crying and stay where you are
B) Look for them in every store
C) Go to the information desk
D) Call your mom
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: "A security guard sees you and helps. Staying put was smart! ✓"
- If B: "You get more lost. Now you can't find the exit. 😢"
- If C: "Perfect! They announce your name. Your friends come back. ✓"
- If D: "Your mom is worried, but she comes to get you. Crisis solved. ✓"

**Reflection:** "What's the safest option when lost in public? Why?"

---

## Sub-Skill: LIFE_HEALTH_DECISIONS

### Template 1: Weekly Health Plan (Ages 11-13)
**Question Type:** `timeline-planning`  
**Difficulty:** Hard  
**Setup:**
```
It's Monday. You have a big test on Friday. Plan your week.
Each day, set: Sleep time (6h/7h/8h/9h), Screen time (0h/1h/2h/3h+), Exercise (yes/no), Meals (healthy/mixed/junk).
```
**Interaction:** Child sets sliders for 5 days.

**Consequence (simulated over 5 days):**
- Day 1: 6h sleep, 3h screen, no exercise, junk food → Energy: 40%. Mood: 😐. Focus: Low.
- Day 3: Still low energy. Hard to study.
- Day 5 (test day): "You're exhausted. The test feels impossible. Score: 60%."

**Alternative path:**
- 8h sleep, 1h screen, daily exercise, healthy food → Test day: Energy: 90%. Mood: 😊. Score: 95%!

**Reflection:** "What's the link between sleep and performance? Can you fix it mid-week or does it compound?"

---

## Sub-Skill: LIFE_HOUSEHOLD_TASKS

### Template 1: Get Teddy Dressed (Ages 3-5)
**Question Type:** `sequence-ordering`  
**Difficulty:** Easy  
**Setup:**
```
Help Teddy get dressed for school.
Items: [Shoes] [Socks] [Shirt] [Pants] [Jacket] [Hat]
Drag in order.
```
**Validation:**
- If shoes before socks: "Oops! Shoes on bare feet! Teddy's feet hurt. 😢"
- Correct order: Pants → Shirt → Socks → Shoes → Jacket → Hat → "Teddy is ready! 🎉"

**Reflection:** (emotion face tap)

---

### Template 2: Clean the House (Ages 8-10)
**Question Type:** `timeline-planning`  
**Difficulty:** Medium  
**Setup:**
```
Your parents are coming home in 30 minutes. The house is messy.
Tasks: [Put toys in box] [Wipe table] [Put dishes in sink] [Vacuum floor] [Take out trash]
You have 30 minutes. What order?
```
**Validation:** Timer runs. If not done in 30 min, parents arrive while house is half-done.

**Consequence:**
- If vacuum first (floor still has toys): "You're vacuuming over toys! Clean them first."
- If efficient order: "Wow! The house looks great. Parents are proud. 😊"

**Reflection:** "What's the best order? Why does it matter?"

---

## Sub-Skill: LIFE_GOAL_SETTING

### Template 1: 2-Week Goal (Ages 10-12)
**Question Type:** `goal-tracker`  
**Difficulty:** Medium  
**Setup:**
```
You want to learn 10 new skateboard tricks in 2 weeks.
Break it down:
Week 1: Learn tricks 1-5 (how many per day?)
Week 2: Learn tricks 6-10 + practice.
```
**Interaction:** Child creates daily checkboxes.

**Tracking (daily prompts):**
- Day 3: "Did you practice today?" → Yes: ✅ Trick 2 learned! → No: "Uh oh, falling behind."
- Day 10: Only 4 tricks learned. "You're behind. Work extra this weekend?"
- Day 14: Review: 8 tricks learned. Close!

**Reflection:** "What got in the way? If you had 3 weeks, would you succeed? What would you change?"

---

## Sub-Skill: LIFE_PROBLEM_SOLVING_REAL

### Template 1: Flat Tire (Ages 11-13)
**Question Type:** `multi-step-consequence`  
**Difficulty:** Hard  
**Setup:**
```
You're biking to your friend's house (10 min away).
Suddenly: flat tire. No repair kit.
Constraints: Friend expects you in 20 min. You have €5. Phone battery: 5%.
What do you do?
A) Walk the bike (takes 30 min → late)
B) Call friend to pick you up (uses last battery)
C) Go to nearby shop for repair kit (costs €8 — you don't have enough)
D) Ask a passing stranger for help
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: You arrive 10 min late, tired, but safe. Friend understands.
- If B: Friend's mom drives you. Problem solved fast!
- If C: Shop owner sees you're short €3. Gives you the kit anyway. Kindness wins!
- If D: Stranger helps you fix it in 5 min. You arrive on time!

**Reflection:** "What was the fastest solution? The safest? Which would YOU choose?"

---

# 6. DIGITAL & TECH THINKING (TECH) QUESTION TEMPLATES

## Sub-Skill: TECH_ONLINE_SAFETY

### Template 1: Free Prize Popup (Ages 8-10)
**Question Type:** `chat-simulation`  
**Difficulty:** Medium  
**Setup:**
```
You're playing an online game. A message pops up:
"CONGRATS! YOU WON! Click here for your FREE prize!"
What do you do?
A) Click the link
B) Ask your parent if it's real
C) Ignore it and keep playing
D) Report it to the game admins
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: "It's a virus! Your game account is hacked. 😢"
- If B: "Your parent says it's a scam. Good job asking! ✓"
- If C: "Smart! You kept playing safely. ✓"
- If D: "The admins block the scammer. You protected other players too! ✓"

**Reflection:** "What was the clue this was fake? (Hint: 'FREE' + 'Click here')"

---

## Sub-Skill: TECH_STRANGER_DANGER

### Template 1: Online Friend Request (Ages 10-12)
**Question Type:** `chat-simulation`  
**Difficulty:** Hard  
**Setup:**
```
You're on a game chat. Someone messages you:
"Hey! I'm 11 too. What's your name? Where do you go to school? Want to be friends?"
What do you say?
A) Tell them your full name and school
B) Say "I don't share that info with people I don't know."
C) Ask your parent if it's okay to answer
D) Ask THEM questions back: "Who are you? How do you know my age?"
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: "They know where to find you now. NOT SAFE. Tell a parent immediately."
- If B: "Smart! They stop messaging you. You stayed safe. ✓"
- If C: "Your parent says no. They help you block the person. ✓"
- If D: "They say 'Never mind' and disappear. Suspicious!"

**Reflection:** "Why is your school name private? What if they're not really 11?"

---

## Sub-Skill: TECH_SCREEN_TIME

### Template 1: Saturday Balance (Ages 10-12)
**Question Type:** `timeline-planning`  
**Difficulty:** Medium  
**Setup:**
```
It's Saturday. 8 free hours.
Options: Watch YouTube (unlimited), Play outside (2h max before dark), Homework (1h), Video games (unlimited), Read (flexible), Call friends (1h).
Plan your day (drag onto timeline).
```
**Validation:** System tracks screen time vs non-screen time.

**Consequence:**
- If 6+ hours screens: "It's 8pm. You feel tired and bored. You didn't go outside at all. Mood: 😐. Energy: 40%."
- If balanced: "You played outside, finished homework, had 2 hours of games. You feel great! Mood: 😊. Energy: 85%."

**Reflection:** "How did you feel after too much screen time? What's the right balance for you?"

---

## Sub-Skill: TECH_HOW_APPS_WORK

### Template 1: Build a Greeting App (Ages 11-13)
**Question Type:** `sequence-ordering`  
**Difficulty:** Medium  
**Setup:**
```
Build a simple app that says "Hello, [your name]!"
Blocks: [User types name] → [App stores it] → [App says "Hello, [name]!"]
Drag blocks into order.
```
**Validation:**
- Wrong order (say hello before storing name): "Hello, ! (no name appears)"
- Correct order: "Hello, Emma!" (their name appears)

**Advanced:** "Add a rule: If name is empty, say 'Please enter your name.'"

**Reflection:** "Who decides what an app does? Can you build your own?"

---

## Sub-Skill: TECH_DATA_PRIVACY

### Template 1: App Permissions (Ages 12-14)
**Question Type:** `scenario-choice`  
**Difficulty:** Hard  
**Setup:**
```
You download a "fun quiz app." It asks permission for:
📍 Your location — "To find friends nearby"
📷 Your photos — "To make custom avatars"
🎤 Your microphone — "For voice commands"
🎂 Your birthday — "To wish you happy birthday"
What do you allow?
```
**Choices:** Allow All, Allow None, or Pick specific ones.

**Consequence:**
- If Allow All: "The app works! But your location is tracked 24/7. Creepy."
- If Deny All: "The app says 'We need permissions to work.' It closes."
- If Allow photos only: "You get a custom avatar! The rest stays private. ✓"

**Reflection:** "Did the app NEED your location? What's the risk? Can you trust it?"

---

## Sub-Skill: TECH_FAKE_NEWS

### Template 1: Clickbait Headline (Ages 13-15)
**Question Type:** `case-study`  
**Difficulty:** Expert  
**Setup:**
```
You see this headline on social media:
"SCIENTISTS DISCOVER DINOSAURS STILL ALIVE IN SECRET JUNGLE!!!"
Source: "TotallyRealNews.com" (no verified badge)
Posted by: "User12345" (account created yesterday)
Real or Fake?
```
**Choices:** Real or Fake.

**Consequence:**
- If Real: "Nope! Check the source. No reputable outlet reported this."
- If Fake: "Correct! Clues: ALL CAPS, no credible source, brand new account. ✓"

**Then:** "How do you check if news is real?"
- Cross-check with known outlets (BBC, Reuters, AP)
- Look for verified sources
- Ask: Does this sound too crazy to be true?

**Reflection:** "What's the danger of sharing fake news? How do you stop it?"

---

## Sub-Skill: TECH_CODING_THINKING

### Template 1: Robot Sandwich (Ages 10-12)
**Question Type:** `sequence-ordering`  
**Difficulty:** Medium  
**Setup:**
```
You're a robot programmed to make a sandwich.
Instructions must be VERY specific (robots can't think!).
Actions: [Pick up bread] [Open jar] [Spread PB] [Close sandwich] [Cut]
Write the sequence.
```
**Validation:**
- If "Spread PB" before "Open jar": "Error! Jar is closed. Robot is confused."
- If "Cut" before "Close sandwich": "You cut the open sandwich. Mess everywhere!"
- Correct: [Pick up bread] → [Open jar] → [Spread PB] → [Close sandwich] → [Cut] → "Success! 🥪"

**Advanced:** "Now do it for 5 sandwiches. Can you use a LOOP?"

**Reflection:** "Why does order matter? What's the difference between robot logic and human logic?"

---

## Sub-Skill: TECH_AI_LITERACY

### Template 1: AI Mistakes (Ages 14-17)
**Question Type:** `case-study`  
**Difficulty:** Expert  
**Setup:**
```
You ask an AI chatbot: "What's the capital of Australia?"
AI says: "Sydney."
Correct or Incorrect?
```
**Answer:** Incorrect! The capital is Canberra.

**Then:**
```
Why did AI get it wrong?
"Sydney is more famous, so AI guessed based on patterns in its training data."
Now: You ask AI to write your essay. It sounds great... but some facts are wrong.
What do you do?
A) Submit as-is (risky)
B) Fact-check every claim (time-consuming, but safe)
C) Rewrite in your own words (AI is a starting point, you own the work)
```
**Choices:** A, B, or C.

**Consequence:**
- If A: Teacher catches it. You lose trust.
- If B: Takes time, but you learn + submit accurate work. ✓
- If C: AI helped, but it's YOUR essay now. Honest and effective. ✓

**Reflection:** "When is AI a tool? When is it a crutch? How do you stay honest?"

---

# 7. SOCIAL & CIVIC RESPONSIBILITY (CIVIC) QUESTION TEMPLATES

## Sub-Skill: CIVIC_FAIRNESS

### Template 1: Cookie Split (Ages 5-7)
**Question Type:** `scenario-choice`  
**Difficulty:** Easy  
**Setup:**
```
You and your friend have 4 cookies total.
Option A: You get 2, friend gets 2 (equal)
Option B: You get 3, friend gets 1 (you're bigger)
Option C: You get 1, friend gets 3 (friend is hungrier)
What's fair?
```
**Choices:** A, B, or C.

**Consequence:**
- If A: "You both smile. Fair! 😊"
- If B: "Friend is sad. 'That's not fair!' they say. 😢"
- If C: "Friend is happy. You feel good for sharing more. 😊"

**Reflection:** "Is fair always the same? Does 'need' matter?"

---

### Template 2: Pencil Distribution (Ages 8-10)
**Question Type:** `scenario-choice`  
**Difficulty:** Medium  
**Setup:**
```
Your class has 100 pencils to share. 25 students.
Option A: Everyone gets 4 pencils (4 left over)
Option B: Students who lost theirs get 5, others get 3
Option C: Raffle the pencils randomly
What's fair?
```
**Choices:** A, B, or C.

**Consequence:**
- If A: "Easy and fair! But 4 pencils are wasted."
- If B: "Kids who lost pencils are happy. Others grumble: 'I took care of mine!'"
- If C: "Some kids get 6, some get 2. Chaos!"

**Reflection:** "What's fair: equal, or based on need? Does taking care of things matter?"

---

## Sub-Skill: CIVIC_TEAMWORK

### Template 1: River Crossing (Ages 8-10)
**Question Type:** `multi-step-consequence`  
**Difficulty:** Medium  
**Setup:**
```
You and 2 friends need to cross a river.
Resources: You have a rope. Anna has a boat. Ben has a paddle.
Problem: Boat needs paddle to move. Rope is needed to tie boat to shore.
What's the plan?
A) Everyone goes separately (doesn't work — boat drifts, rope is short)
B) Use rope + boat + paddle together: Tie boat, paddle across, all get over
C) You go first, leave others behind
```
**Choices:** A, B, or C.

**Consequence:**
- If A: "Boat drifts. Anna is stuck in the water! 😢"
- If B: "Perfect teamwork! Everyone crosses safely. ✓"
- If C: "You made it... but your friends are angry. You left them. 😢"

**Reflection:** "What happens when the team doesn't work together? Who needed who?"

---

## Sub-Skill: CIVIC_HELPING_OTHERS

### Template 1: Neighbor with Broken Leg (Ages 7-9)
**Question Type:** `scenario-choice`  
**Difficulty:** Easy  
**Setup:**
```
Your neighbor, Mrs. Lopez, broke her leg. She can't walk her dog.
How can you help?
A) Walk her dog every day for 2 weeks
B) Make her a "Get Well Soon" card
C) Ask your parents to help her with groceries
D) Do nothing (too busy)
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: "Mrs. Lopez is so grateful! The dog is happy too. She bakes you cookies. 😊"
- If B: "She smiles. The card is on her fridge. But the dog still needs walks."
- If C: "Your parents help. Mrs. Lopez says, 'Your family is so kind!' ✓"
- If D: "Her dog is sad. She struggles alone. How do you feel? 😢"

**Reflection:** "What's the most helpful? Can you do more than one?"

---

## Sub-Skill: CIVIC_ENVIRONMENT

### Template 1: Weekly Choices (Ages 10-12)
**Question Type:** `timeline-planning`  
**Difficulty:** Medium  
**Setup:**
```
Track your choices for 1 week.
Daily: Plastic water bottle or refillable? Leave lights on or turn off? Walk to school or car ride? Trash sorting?
Make choices each day.
```
**Tracking:** System accumulates impact.

**Consequence:**
- If all bad choices: "You used 7 plastic bottles. CO2: +2kg. Trash: +1kg. [Show polluted park image]"
- If all good choices: "You saved 7 bottles. CO2: -3kg. Trash: -0.8kg. [Show clean park image]"

**Reflection:** "What if EVERYONE in your class did the same? What changes?"

---

## Sub-Skill: CIVIC_CULTURAL_RESPECT

### Template 1: School Party (Ages 10-12)
**Question Type:** `scenario-choice`  
**Difficulty:** Medium  
**Setup:**
```
Your school is planning a party.
Students celebrate: Christmas, Hanukkah, Eid, Diwali, and none.
What theme should the party have?
A) Christmas only (majority celebrates it)
B) "Winter Festival" (includes everyone)
C) Let each group decorate their own corner
D) No decorations (neutral)
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: "Some kids feel left out. 'Why isn't my holiday included?' 😢"
- If B: "Everyone feels welcome! The party is about togetherness. ✓"
- If C: "Beautiful! Every culture is celebrated. Kids learn from each other. ✓"
- If D: "Safe... but boring. No one feels special."

**Reflection:** "How do you include everyone? Is 'majority rules' always fair?"

---

## Sub-Skill: CIVIC_LEADERSHIP

### Template 1: Team Project (Ages 12-14)
**Question Type:** `multi-step-consequence`  
**Difficulty:** Hard  
**Setup:**
```
You're team captain for a school project. Deadline: 1 week.
Team: 5 people. 3 are working hard, 2 are slacking off.
What do you do?
A) Do their work for them (finish on time, but unfair)
B) Tell the teacher they're not helping (they get in trouble)
C) Talk to them: "We need everyone. Can you help?"
D) Split the team: let the slackers fail, you work with the others
```
**Choices:** A, B, C, or D.

**Consequence:**
- If A: "Project succeeds! But you're exhausted and resentful. 😢"
- If B: "They're mad at you. Team trust is broken. 😢"
- If C: "They explain: 'We're stressed at home.' You help them. Team bonds! ✓"
- If D: "Your sub-team succeeds. The slackers fail. School questions your leadership."

**Reflection:** "What's fair? What's effective? Can a leader be both?"

---

## Sub-Skill: CIVIC_VOTING_DECISIONS

### Template 1: Club Budget (Ages 13-15)
**Question Type:** `case-study`  
**Difficulty:** Expert  
**Setup:**
```
Your club has €100 to spend. 10 members. 3 options:
A) Pizza party (6 votes)
B) Donate to charity (3 votes)
C) Buy equipment (1 vote)
Which decision method should we use?
→ Majority: A wins (pizza party)
→ Consensus: Everyone must agree (takes forever, might not decide)
→ Compromise: Pizza party, but donate €20 to charity too
```
**Choices:** Majority, Consensus, or Compromise.

**Consequence:**
- If Majority: "Pizza party happens! But 4 members are disappointed. 😢"
- If Consensus: "Debate for hours. No decision. The €100 sits unused."
- If Compromise: "Not everyone's first choice, but everyone gets something. ✓"

**Reflection:** "Is majority always fair? When should the minority's voice matter more?"

---

## Sub-Skill: CIVIC_GLOBAL_AWARENESS

### Template 1: Drought Impact (Ages 14-17)
**Question Type:** `case-study`  
**Difficulty:** Expert  
**Setup:**
```
A drought hits a major wheat-growing country.
What happens?
A) Wheat prices rise globally
B) Bread and pasta cost more in your local store
C) Farmers in your country plant more wheat (opportunity)
D) Food aid programs need donations
Trace the effects.
```
**Interaction:** Child must connect: Drought → less wheat → higher prices → family affected.

**Then:** "Your family's grocery bill went up 15%. Why?"
**Then:** "What can YOU do?"
- Donate to food aid?
- Waste less food at home?
- Learn about climate change?

**Reflection:** "How does something in another country affect you? What's your role in the world?"

---

# 8. DIFFICULTY PROGRESSION RULES

## How Difficulty Scales Within Each Sub-Skill

Every sub-skill has **3 difficulty levels** that scale complexity, not just "harder numbers."

### Example: FIN_COUNTING_MONEY

| Difficulty | Ages | What Changes |
|-----------|------|--------------|
| **Easy** | 3-5 | 2-3 items, prices ≤ 5 coins, always enough money |
| **Medium** | 5-7 | 4-5 items, prices ≤ 10 coins, sometimes not enough → introduces scarcity |
| **Hard** | 8-10 | 6+ items, mixed currencies (coins + notes), must calculate change |

### Example: LIFE_DAILY_PLANNING

| Difficulty | Ages | What Changes |
|-----------|------|--------------|
| **Easy** | 5-7 | 3-4 tasks, no time pressure, all fit in the day |
| **Medium** | 8-10 | 5-6 tasks, 30-minute window, some tasks conflict |
| **Hard** | 11-13 | 7-8 tasks, tight 15-minute windows, fixed appointments (friend arrives at 2pm) |

### Example: TECH_ONLINE_SAFETY

| Difficulty | Ages | What Changes |
|-----------|------|--------------|
| **Easy** | 5-7 | Obvious danger ("FREE PRIZE! CLICK HERE!"), binary choice (yes/no) |
| **Medium** | 8-10 | Subtle danger (friendly stranger asks school name), 3-4 choices |
| **Hard** | 11-13 | Complex scenario (friend's account hacked, sends you a link), must reason through trust |

## Difficulty Triggers in `questionConfig.ts`

```typescript
{
  subSkillId: 'FIN_COUNTING_MONEY',
  minAge: 3,
  maxAge: 7,
  difficulties: {
    easy: { ages: [3,4,5], itemCount: [2,3], maxPrice: 5 },
    medium: { ages: [5,6,7], itemCount: [4,5], maxPrice: 10 },
    hard: { ages: [7,8,9,10], itemCount: [6,7], maxPrice: 20 },
  }
}
```

---

# 9. TRANSLATION GUIDELINES

## Localization Workflow

### Step 1: Create in English (en.json)
Content writer creates the scenario in English first.

Example:
```json
{
  "fin.counting.setup1": "You have 5 coins. The toy costs 3 coins. The candy costs 2 coins. What will you buy first?",
  "fin.counting.choice.toy": "Buy the toy",
  "fin.counting.choice.candy": "Buy the candy",
  "fin.counting.consequence.toy_first": "You bought the toy! You have 2 coins left. You can buy candy too!"
}
```

### Step 2: Flag for Translation
System marks the question as `original_language_only: true` until translations are approved.

### Step 3: Translate with Cultural Adaptation

#### Spanish (es.json)
```json
{
  "fin.counting.setup1": "Tienes 5 monedas. El juguete cuesta 3 monedas. El caramelo cuesta 2 monedas. ¿Qué comprarás primero?",
  "fin.counting.choice.toy": "Comprar el juguete",
  "fin.counting.choice.candy": "Comprar el caramelo",
  "fin.counting.consequence.toy_first": "¡Compraste el juguete! Te quedan 2 monedas. ¡También puedes comprar caramelo!"
}
```

**Cultural note:** Use "caramelo" (Spain) or "dulce" (Latin America) based on target region.

#### Hindi (hi.json)
```json
{
  "fin.counting.setup1": "तुम्हारे पास 5 सिक्के हैं। खिलौना 3 सिक्के का है। कैंडी 2 सिक्के की है। तुम पहले क्या खरीदोगे?",
  "fin.counting.choice.toy": "खिलौना खरीदें",
  "fin.counting.choice.candy": "कैंडी खरीदें",
  "fin.counting.consequence.toy_first": "तुमने खिलौना खरीद लिया! तुम्हारे पास 2 सिक्के बचे हैं। तुम कैंडी भी खरीद सकते हो!"
}
```

**Cultural note:** Adjust amounts to ₹ if money is involved. 5 coins → ₹10 (more realistic in India).

#### Arabic (ar.json)
```json
{
  "fin.counting.setup1": "لديك 5 عملات معدنية. اللعبة تكلف 3 عملات. الحلوى تكلف عملتين. ماذا ستشتري أولاً؟",
  "fin.counting.choice.toy": "شراء اللعبة",
  "fin.counting.choice.candy": "شراء الحلوى",
  "fin.counting.consequence.toy_first": "اشتريت اللعبة! بقي لديك عملتان. يمكنك شراء الحلوى أيضاً!"
}
```

**Cultural note:** RTL layout. Entire UI flips. Amounts in AED (UAE dirham).

#### German (de.json)
```json
{
  "fin.counting.setup1": "Du hast 5 Münzen. Das Spielzeug kostet 3 Münzen. Die Süßigkeit kostet 2 Münzen. Was kaufst du zuerst?",
  "fin.counting.choice.toy": "Das Spielzeug kaufen",
  "fin.counting.choice.candy": "Die Süßigkeit kaufen",
  "fin.counting.consequence.toy_first": "Du hast das Spielzeug gekauft! Du hast noch 2 Münzen übrig. Du kannst auch die Süßigkeit kaufen!"
}
```

### Step 4: Admin Approval
Admin reviews translations. If approved → question becomes available in all 5 languages.

---

## Cultural Adaptation Rules

### Money
- **en/es/de:** Use € (Euro)
- **hi:** Use ₹ (Rupee) — scale amounts up (€5 → ₹100)
- **ar:** Use AED (Dirham) — similar scale to Euro

### Food
- **en/es/de:** Pizza, candy, ice cream OK
- **hi:** Prefer vegetarian options (samosa, jalebi, ladoo)
- **ar:** No pork. Halal options (dates, shawarma, kunafa)

### Names
Use diverse, locale-appropriate names:
- **en:** Emma, Jack, Olivia, Noah
- **es:** Sofia, Carlos, Maria, Diego
- **hi:** Arjun, Priya, Rohan, Ananya
- **ar:** Fatima, Ahmed, Layla, Omar
- **de:** Anna, Lukas, Mia, Leon

### Holidays
- Avoid single-religion examples ("Christmas party only")
- Use neutral terms ("Winter Festival") or multi-faith examples

---

# 10. CONTENT REVIEW CHECKLIST

Before submitting any new question for approval, verify:

## Content Quality
- [ ] Scenario is realistic and relatable to the target age
- [ ] No MCQ patterns (no A/B/C/D radio buttons)
- [ ] Consequence chain shows outcome, doesn't say "wrong"
- [ ] Reflection prompt is age-appropriate
- [ ] Real-world context only (no fantasy)

## Technical Compliance
- [ ] `subSkillId` matches ID in `SKILL_TAXONOMY_MASTER_CONFIG.ts`
- [ ] Age range (`minAge`, `maxAge`) is correct
- [ ] Difficulty level (`easy`/`medium`/`hard`) matches complexity
- [ ] Question type is allowed for the age (see table in Section 2)

## Localization
- [ ] All strings present in `en.json`
- [ ] TTS keys defined for all scenario text (mandatory ages 3-7)
- [ ] Cultural adaptation notes documented for translators
- [ ] No hard-coded currency symbols (use `{currency}` placeholder)
- [ ] No hard-coded names (use character variables)

## Accessibility
- [ ] Color contrast ratio ≥ 4.5:1 for all text
- [ ] Touch targets ≥ 48x48px
- [ ] Images have alt text
- [ ] TTS trigger verified for ages ≤ 7 (auto-play + block-on-failure)

## Premium Gate
- [ ] Question is tagged `tier: 'premium'` (FIN, LIFE, TECH, CIVIC are all Premium)
- [ ] Free users cannot access (server-side validation)

## Final Checks
- [ ] Reviewed by child psychologist (age-appropriateness)
- [ ] Reviewed by education specialist (pedagogy alignment)
- [ ] Tested with actual children in target age band (if possible)
- [ ] Approved by content lead

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| **1.0** | **Feb 1, 2026** | **Co-Founder Team + Child Psychologist + Education Specialist** | **Initial specification. Defines question templates for all 32 real-life sub-skills across FIN, LIFE, TECH, CIVIC pillars. Includes: question types, content creation principles (no MCQ, consequence over correction, TTS mandatory ages 3-7), detailed templates for each sub-skill (3-5 examples per sub-skill), difficulty progression rules, translation guidelines with cultural adaptation, content review checklist. Aligns with REAL_LIFE_SKILLS_TAXONOMY.md (Doc #5) and SKILL_TAXONOMY_MASTER_CONFIG.ts (Doc #7). Part of 18-document architecture (Layer 2 — Doc #6).** |

---

**This document is binding for all content creators. Every question must pass the checklist before integration. When in doubt, reference REAL_LIFE_SKILLS_TAXONOMY.md (Doc #5) for sub-skill definitions and ARCHITECT.md (Doc #1) for technical constraints.**

**Now go create questions that teach real life. 🌍**
