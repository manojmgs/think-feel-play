# 📚 Teacher Question Creation Guide

## **Complete Guide for Creating Questions That Match Our Framework**

This guide explains how to create custom questions that align with our educational framework and technical structure.

---

## 🎯 **Two Question Types**

### **1. Consequence Questions (Think & Feel)**
Used in the "Think & Feel" game where students see immediate consequences of their choices.

**Structure:**
- **Scenario:** Brief setup (2-3 sentences)
- **Challenge:** Decision point question
- **Choices:** 2-5 options with consequences
- **Reflection:** Open-ended metacognition prompt

**Example:**
```typescript
{
  id: 'custom-sharing-1',
  scenario: {
    setup: "Max has 5 crayons. His friend Sarah doesn't have any.",
    character: "Max",
    emotion: "calm",
  },
  challenge: "What should Max do?",
  choices: [
    {
      action: "Share 3 crayons with Sarah",
      consequence: {
        immediate: "Both kids can draw now! They smile at each other.",
        characterReaction: "happy",
        situationChange: "improves"
      },
      emoji: "🖍️",
      helpfulness: 5
    }
  ],
  skill: "empathy",
  ageGroup: "5-7",
  difficulty: "easy"
}
```

### **2. Scenario Questions (Logic Detectives)**
Used in "Logic Detectives" with 3-step consequence chains and reflection gates.

**Structure:**
- **Scenario:** Problem description
- **Challenge:** "What should you do first?"
- **Choices:** 3-5 options with 3-step outcomes
- **Reflection Gate:** Triggers after 3 attempts

**Example:**
```typescript
{
  id: 'custom-logic-1',
  ageBand: '8-12',
  difficulty: 'easy',
  scenario: {
    text: "You forgot your homework at home. School starts in 10 minutes."
  },
  challenge: "What should you do first?",
  choices: [
    {
      action: "Tell the teacher right away",
      emoji: "🗣️",
      outcome: "optimal",
      attemptResult: {
        step1: { text: "The teacher appreciates your honesty." },
        step2: { text: "She gives you a plan to complete it tonight." },
        step3: { text: "You feel relieved and can focus on class." }
      }
    }
  ]
}
```

---

## 📋 **Age-Specific Requirements**

### **Ages 3-5 (Tiny Explorers)**
- **Choices:** 2-3 maximum
- **Complexity:** Simple cause → effect
- **Features:**
  - Character-driven stories (not "You")
  - Audio-first design
  - No timer pressure
  - Large touch targets
- **Example:** "Teddy has a cookie. Bunny is sad. What does Teddy do?"

### **Ages 5-7 (Early Explorers)**
- **Choices:** 3-4
- **Complexity:** Sequential logic, 2 steps
- **Features:**
  - Simple consequences (1-2 steps)
  - Clear emotional reactions
  - Visual emojis required
  - Short scenarios
- **Example:** "Max's toy is stuck. He can: [pull hard] [ask for help] [try a tool]"

### **Ages 8-10 (Young Thinkers)**
- **Choices:** 3-4
- **Complexity:** Trade-offs, planning
- **Features:**
  - 2-3 step consequence chains
  - Trade-offs introduced
  - Planning elements
  - Reflection prompts required
- **Example:** "Bus route planning with time constraints"

### **Ages 11-13 (Preteens)**
- **Choices:** 4-5
- **Complexity:** Systems thinking, hidden variables
- **Features:**
  - Multi-step consequences
  - Systems thinking required
  - Long-term hints required
  - Reflection required
- **Example:** "Group project with conflicting priorities"

### **Ages 14-17 (Teens)**
- **Choices:** 4-5
- **Complexity:** Ethical dilemmas, meta-cognition
- **Features:**
  - Always use "You" (2nd person)
  - Multi-stakeholder scenarios
  - Ethical dilemmas (no clear "right" answer)
  - Long-term consequences
  - Abstract reasoning
  - Meta-cognitive reflection
- **Example:** "School phone policy design with multiple stakeholders"

---

## 🎚️ **Difficulty Level Guidelines**

### **Easy**
- **Description:** Simple 1-2 step consequences, clear outcomes
- **Avg Time:** 30 seconds
- **Target Success Rate:** 80-90%
- **Example:** Lost notebook → check last place used → found it

### **Medium**
- **Description:** 2-3 step consequences, some trade-offs
- **Avg Time:** 45 seconds
- **Target Success Rate:** 60-80%
- **Example:** Bus route → check time vs duration → choose best

### **Hard**
- **Description:** Multi-step consequences, complex trade-offs
- **Avg Time:** 60 seconds
- **Target Success Rate:** 40-60%
- **Example:** Group project → balance speed, quality, team dynamics

### **Expert**
- **Description:** Abstract reasoning, ethical dilemmas, systems thinking
- **Avg Time:** 90 seconds
- **Target Success Rate:** 30-50%
- **Example:** Policy design → multiple stakeholders, long-term effects

---

## ✅ **Required Fields (Consequence Questions)**

### Minimum Required:
- `scenario.setup` - Brief description
- `scenario.character` - Character name or "You"
- `challenge` - Decision point question
- `choices` - Array of options
- `skill` - empathy, logic, emotion, problem-solving
- `ageGroup` - 3-5, 5-7, 8-10, 11-13, 14-17
- `difficulty` - easy, medium, hard, expert

### Each Choice Must Have:
- `action` - What the character does
- `consequence.immediate` - What happens right away
- `consequence.characterReaction` - How they feel (happy, sad, worried, etc.)
- `consequence.situationChange` - improves, worsens, stays-same
- `emoji` - Visual indicator (🎯, 🤔, 💭, etc.)
- `thinkingPattern` - Label for the strategy
- `helpfulness` - 1-5 scale (5 = most helpful)

### Optional But Recommended:
- `consequence.longTermHint` - What might happen later (required for ages 11+)
- `reflection` - Metacognition prompt (required for ages 8+)
- `tags` - For filtering (e.g., ["friendship", "sharing"])
- `optimalTimeSeconds` - Expected completion time

---

## ✅ **Required Fields (Scenario Questions)**

### Minimum Required:
- `ageBand` - '8-12' or '12-15'
- `difficulty` - easy, medium, hard, expert
- `scenario.text` - Problem description
- `challenge` - "What should you do first?"
- `choices` - Array of options (3-5)
- `domain` - Primary skill domain

### Each Choice Must Have:
- `action` - Specific action to take
- `emoji` - Visual indicator
- `outcome` - optimal, risky, or suboptimal
- `attemptResult.step1` - First consequence
- `attemptResult.step2` - Second consequence
- `attemptResult.step3` - Final outcome

### Optional But Recommended:
- `reflectionGate` - Triggers after 3 attempts
- `tryAgainPrompt` - Hint for non-optimal choices
- `rationalePrompt` - Ask students to explain their choice

---

## 🚫 **Common Mistakes to Avoid**

### ❌ **Too Many Choices for Young Kids**
- Ages 3-5 should have 2-3 choices max
- More choices = cognitive overload

### ❌ **Character Name for Teens**
- Ages 14-17 should always use "You" (2nd person)
- Not "Max decides..." but "You decide..."

### ❌ **Missing Long-Term Hints for Older Kids**
- Ages 11+ need to see long-term consequences
- Teaches cause-effect chains

### ❌ **Unclear Consequences**
- Be specific: "Papers spill everywhere" not "Things get messy"
- Students learn best with concrete outcomes

### ❌ **Too Long Scenarios**
- Keep scenarios to 2-3 sentences
- More than 50 words = students lose focus

### ❌ **No Reflection Prompts for Ages 8+**
- Reflection builds metacognition
- Required for ages 8 and up

---

## 🎨 **Emoji Guide**

Use emojis to make choices visually distinct:

**Actions:**
- 🗣️ Communication
- 🧭 Planning/Navigation
- 🤝 Collaboration
- 🏃 Quick action
- 🧠 Thinking

**Outcomes:**
- ✅ Success
- ⚠️ Warning/Risk
- ❌ Failure
- 🎯 Optimal choice
- 💭 Thoughtful approach

**Emotions:**
- 😊 Happy
- 😢 Sad
- 😰 Worried
- 😤 Frustrated
- 😌 Calm

---

## 🔍 **Validation Checklist**

Before submitting your question, check:

- [ ] **Age-appropriate language** - Match vocabulary to age group
- [ ] **Correct number of choices** - Follow age-specific limits
- [ ] **Clear consequences** - Specific, concrete outcomes
- [ ] **Character naming** - "You" for teens, names for younger
- [ ] **Emojis present** - Visual clarity for all ages
- [ ] **Reflection included** - For ages 8+
- [ ] **Long-term hints** - For ages 11+
- [ ] **Realistic scenarios** - Situations kids actually face
- [ ] **No obvious "right" answer** - Especially for teens
- [ ] **Consequences make sense** - Logical cause-effect

---

## 🎯 **Quality Standards**

### **Good Question Characteristics:**
✅ Relatable to student's real life  
✅ Multiple valid approaches  
✅ Clear consequences that teach  
✅ Age-appropriate complexity  
✅ Specific, concrete outcomes  

### **Poor Question Characteristics:**
❌ Obvious "right" answer  
❌ Unrealistic scenarios  
❌ Vague consequences  
❌ Too complex for age  
❌ Moralistic/preachy tone  

---

## 📊 **Analytics & Iteration**

After students play your question, the system tracks:

- **Average attempts** - How many tries before success
- **Time spent** - How long students think
- **Success rate** - % who complete successfully
- **Effectiveness** - Too easy, optimal, or too hard

**Use this data to:**
1. Adjust difficulty if needed
2. Rewrite unclear choices
3. Add hints for struggling students
4. Move to different age group if mismatched

---

## 🚀 **Getting Started**

### **Step 1: Choose Question Type**
- Think & Feel → Consequence Questions
- Logic Detectives → Scenario Questions

### **Step 2: Pick Age Group & Difficulty**
- Review age-specific requirements
- Match complexity to difficulty level

### **Step 3: Use Template**
- Download JSON template from system
- Fill in required fields
- Follow structure exactly

### **Step 4: Validate**
- Use built-in validator
- Fix errors (red)
- Consider warnings (yellow)
- Implement suggestions (blue)

### **Step 5: Test & Iterate**
- Assign to small group first
- Review analytics
- Adjust based on data
- Roll out to more students

---

## 💡 **Tips from Experienced Teachers**

> **"Start with easy questions first"**  
> Get comfortable with the structure before attempting complex scenarios.

> **"Use real situations from your classroom"**  
> Students engage more with scenarios they recognize.

> **"Don't make everything a moral lesson"**  
> Focus on thinking strategies, not "right vs wrong."

> **"Watch the analytics"**  
> If success rate is < 40% or > 90%, adjust difficulty.

> **"Copy and modify existing questions"**  
> Start with a system question and adapt it to your needs.

---

## 🆘 **Need Help?**

1. **Browse System Questions** - See examples of well-structured questions
2. **View Templates Tab** - Download JSON templates with all required fields
3. **Use Validator** - Automatic checking before submission
4. **Check Analytics** - See how students interact with your questions
5. **Ask for Review** - Admins can review before publishing

---

## 📖 **Additional Resources**

- **Master Design Framework** - Full educational philosophy
- **Question Bank Guide** - Content creation guidelines
- **Age-Based Game Strategy** - Age-specific design rules
- **Rule Engine Documentation** - How difficulty adapts

---

**Last Updated:** January 26, 2026  
**Version:** 1.0  
**For:** Teacher Question Creation System
