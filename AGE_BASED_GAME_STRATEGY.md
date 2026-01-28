# 🎯 Age-Based Game Mode Strategy
**Date**: January 24, 2026
**Status**: Implementation Guide

---

## 🎮 Game Mode by Age Strategy

### Core Principle
**Each game mode is designed for specific age ranges based on cognitive development.**

---

## 📊 Game Mode Matrix

| Age Range | Think & Feel | Logic Detectives | Spanish Sudoku | Mini Games |
|-----------|--------------|------------------|----------------|------------|
| **3-5** | ✅ Easy only | ❌ Too complex | ❌ Too complex | ✅ Simple ones |
| **5-7** | ✅ Easy-Medium | ❌ Too complex | ❌ Too complex | ✅ Age-appropriate |
| **8-10** | ✅ Medium | ✅ Easy (8-12 band) | ✅ Beginner | ✅ Most games |
| **11-13** | ✅ Medium-Hard | ✅ Medium (8-12 band) | ✅ Intermediate | ✅ All games |
| **14-17** | ✅ Hard-Expert | ✅ Hard-Expert (12-15 band) | ✅ Advanced | ✅ All games |

---

## 🎯 Game Mode Descriptions

### Think & Feel (ConsequenceQuestions)
**Purpose**: Social-Emotional Learning (EQ)
**Age Range**: 3-17 (all ages)
**Question Type**: ConsequenceQuestions

**Age-Based Content**:
- **Ages 3-5**: Simple sharing, turn-taking, basic emotions
- **Ages 5-7**: Friendship, feelings, simple conflicts
- **Ages 8-10**: Peer relationships, problem-solving, empathy
- **Ages 11-13**: Social dynamics, integrity, responsibility
- **Ages 14-17**: Identity, ethics, complex relationships

**Difficulty Mapping**:
```typescript
if (age <= 7) → difficulty = 'easy'
if (age <= 10) → difficulty = 'easy' or 'medium'
if (age <= 13) → difficulty = 'medium' or 'hard'
if (age >= 14) → difficulty = 'hard' or 'expert'
```

---

### Logic Detectives (ScenarioQuestions)
**Purpose**: Critical Thinking & Reasoning (IQ)
**Age Range**: 8-17 (NO younger kids!)
**Question Type**: ScenarioQuestions

**Age-Based Content**:
- **Ages 8-10**: Simple cause-effect, basic reasoning, evidence checking
- **Ages 11-13**: Multi-variable problems, planning, systematic thinking
- **Ages 14-17**: Complex systems, strategic planning, meta-cognition

**AgeBand Mapping**:
```typescript
if (age < 8) → HIDE THIS GAME MODE
if (age <= 13) → ageBand = '8-12'
if (age >= 14) → ageBand = '12-15'
```

**Why NO ages 5-7?**
- Requires abstract reasoning not yet developed
- Needs attention span for 3-step consequence chains
- Planning tokens concept too advanced
- Better served by Think & Feel

---

### Spanish Sudoku
**Purpose**: Language + Logic
**Age Range**: 8-17
**Question Type**: Sudoku puzzles

**Age-Based Difficulty**:
```typescript
if (age < 8) → HIDE THIS GAME MODE
if (age <= 10) → 4x4 grids, beginner
if (age <= 13) → 6x6 grids, intermediate
if (age >= 14) → 9x9 grids, advanced
```

---

## 🚀 Implementation Strategy

### Phase 1: Fix Logic Detectives Access (IMMEDIATE)
**Problem**: 6-year-old can access Logic Detectives and sees "ageBand 8-12"

**Solution**:
1. Check player age before showing game mode
2. Hide Logic Detectives if age < 8
3. Add age-gate with friendly message
4. Route young kids to Think & Feel instead

**Code Location**: `useGameSetup.ts`, game mode selection UI

---

### Phase 2: Add Ages 5-7 Questions for Think & Feel (THIS WEEK)
**Current**: 5 questions for ages 5-7
**Target**: 15-20 questions

**Topics Needed**:
1. Sharing toys
2. Taking turns
3. Asking for help
4. Expressing feelings
5. Making friends
6. Following rules
7. Handling disappointment
8. Being kind
9. Cleaning up
10. Saying sorry

---

### Phase 3: Age-Appropriate UI (THIS WEEK)
**Young Kids (3-7)**:
- Larger buttons (min 60px)
- More emojis and visuals
- Simpler language
- Shorter text
- Bright colors
- Audio support (read-aloud)

**Older Kids (8-13)**:
- Standard button sizes (44px+)
- Balanced text/visuals
- More detailed scenarios
- Multi-paragraph text OK
- Professional but playful

**Teens (14-17)**:
- Mature design
- Longer text acceptable
- Complex scenarios
- Subtle colors
- Less "childish" elements

---

## 📋 Validation Rules

### Before Showing Game Mode
```typescript
function canAccessGameMode(age: number, gameMode: GameModeId): boolean {
  switch (gameMode) {
    case 'think-feel':
      return age >= 3; // All ages
      
    case 'logic-detectives':
      return age >= 8; // Only 8+
      
    case 'spanish-sudoku':
      return age >= 8; // Only 8+
      
    case 'lego-builder':
      return age >= 5; // 5+
      
    default:
      return true;
  }
}
```

### Before Loading Questions
```typescript
function getAppropriateQuestions(
  age: number, 
  gameMode: GameModeId, 
  difficulty: DifficultyLevel
): Question[] {
  
  // Think & Feel
  if (gameMode === 'think-feel') {
    const ageGroup = getAgeGroup(age); // '3-5', '5-7', '8-10', '11-13', '14-17'
    return ConsequenceQuestionsAPI.list({ 
      ageGroup, 
      difficulty: mapAgeToDifficulty(age, difficulty),
      count: 5 
    });
  }
  
  // Logic Detectives
  if (gameMode === 'logic-detectives') {
    if (age < 8) {
      throw new Error('Logic Detectives requires age 8+');
    }
    const ageBand = age <= 13 ? '8-12' : '12-15';
    return ScenarioQuestionsAPI.list({ 
      ageBand, 
      count: 5 
    });
  }
}
```

---

## 🎨 UI/UX Guidelines by Age

### Ages 3-5: Preschool
**Cognitive**: Concrete thinking, short attention span
**UI Needs**:
- ✅ HUGE buttons (80px+)
- ✅ One choice at a time flow
- ✅ Lots of animation
- ✅ Character mascots
- ✅ Audio for everything
- ✅ Very short text (5-10 words)
- ❌ NO timers
- ❌ NO complex navigation

---

### Ages 5-7: Early Elementary
**Cognitive**: Developing reading, basic reasoning
**UI Needs**:
- ✅ Large buttons (60px+)
- ✅ Simple 2-3 step flows
- ✅ Character-based stories
- ✅ Visual emojis for emotions
- ✅ Optional audio
- ✅ Short paragraphs (2-3 sentences)
- ⚠️ Optional timer (no pressure)
- ✅ Clear navigation with icons

---

### Ages 8-10: Middle Elementary
**Cognitive**: Reading fluent, logical thinking emerging
**UI Needs**:
- ✅ Standard buttons (50px+)
- ✅ Multi-step scenarios OK
- ✅ Mix character + "You" perspective
- ✅ Emojis + text descriptions
- ⚠️ Audio optional
- ✅ Medium paragraphs (3-5 sentences)
- ✅ Timer (with pause option)
- ✅ Standard navigation

**Current Screen**: This age should see "ageBand 8-12" ✅

---

### Ages 11-13: Middle School
**Cognitive**: Abstract thinking, peer-focused, identity forming
**UI Needs**:
- ✅ Standard buttons (44px+)
- ✅ Complex multi-choice scenarios
- ✅ "You" perspective (2nd person)
- ✅ Subtle emojis
- ❌ Audio not needed
- ✅ Long scenarios (5-8 sentences)
- ✅ Timer with stakes
- ✅ Dashboard/progress visible

---

### Ages 14-17: High School
**Cognitive**: Fully abstract, future-oriented, philosophical
**UI Needs**:
- ✅ Mature button design
- ✅ Ethical dilemmas with nuance
- ✅ "You" perspective always
- ⚠️ Emojis minimal (not childish)
- ❌ NO audio
- ✅ Very long scenarios (8+ sentences)
- ✅ Planning features (tokens, analysis)
- ✅ Advanced dashboards
- ✅ Meta-cognitive prompts

---

## 🐛 Current Bug Fix

### Issue: 6-year-old seeing "ageBand 8-12"
**Root Cause**: No age validation before game mode selection
**Impact**: High - wrong content shown, poor UX
**Fix Priority**: P0 (Critical)

**Fix Implementation**:
1. Add age check in game mode selection UI
2. Hide Logic Detectives for ages < 8
3. Show friendly message: "This game is for kids 8 and up! Try Think & Feel instead 😊"
4. Auto-route to appropriate game

---

## 📝 Content Creation Priority

### Ages 5-7 (URGENT - Only 5 questions!)
- [ ] Create 10 more simple ConsequenceQuestions
- [ ] Topics: sharing, turns, feelings, friends
- [ ] Keep text under 2 sentences
- [ ] Use character names (not "You")
- [ ] 3 choices maximum
- [ ] Clear right/wrong less important (all about learning)

### Ages 8-10 (HIGH - Only 5 questions!)
- [ ] Create 10-15 more ConsequenceQuestions
- [ ] Topics: peer conflicts, school challenges, fairness
- [ ] Mix character + "You" perspective
- [ ] 4 choices
- [ ] Show trade-offs

---

## ✅ Success Criteria

### Game Mode Access
- [ ] 6-year-old CANNOT see Logic Detectives
- [ ] 6-year-old sees Think & Feel only
- [ ] 9-year-old sees both Think & Feel and Logic Detectives
- [ ] 15-year-old sees all games

### Content Appropriateness
- [ ] 6-year-old gets ages 5-7 questions
- [ ] 9-year-old gets ages 8-10 questions
- [ ] 12-year-old gets ages 11-13 questions
- [ ] 15-year-old gets ages 14-17 questions

### UI Appropriateness
- [ ] Young kids see larger buttons
- [ ] Young kids see character stories
- [ ] Older kids see "You" perspective
- [ ] Teens see mature design

---

**Strategy Version**: 1.0
**Date**: January 24, 2026
**Status**: Ready for Implementation
**Next**: Fix age-gating immediately
