# 🧒 Multi-Profile Adaptive Learning System
**Version**: 2.0
**Date**: January 24, 2026
**Feature**: Cross-Age-Band Difficulty Adaptation

---

## 🎯 Overview

The **pequeMente** platform now supports multiple child profiles with intelligent cross-age-band adaptation. If a child struggles at their age-appropriate level, the Rule Engine automatically recommends easier content from younger age bands.

---

## 💡 The Problem We Solve

### Scenario: 10-Year-Old Struggling
**Traditional Approach**:
```
10-year-old → Age 8-10 Content → Easy → Still Struggling → Stuck
```

**Our Approach**:
```
10-year-old → Age 8-10 Easy → Struggling (40% efficiency)
           ↓
Rule Engine Analyzes Performance
           ↓
Recommendation: Try Age 5-7 Content at Hard Level
           ↓
Child succeeds, builds confidence, gradually returns to age-appropriate content
```

---

## 🔧 How It Works

### 1. Profile Creation & Starting Level

When a parent/teacher creates a profile:

```typescript
// Child: Emma, Age 10
engine.getStartingDifficultyForAge(10);

// Result:
{
  ageBand: '8-10',
  difficulty: 'easy',
  reason: 'Starting at easy to assess baseline, will quickly adapt'
}
```

**Starting Levels by Age**:
| Age | Age Band | Starting Difficulty | Reason |
|-----|----------|---------------------|--------|
| 3-5 | 3-5 | Easy | Foundational content |
| 5-7 | 5-7 | Easy | Building confidence |
| 8-10 | 8-10 | Easy | Assess baseline first |
| 11-13 | 11-13 | Medium | Can handle more challenge |
| 14-17 | 14-17 | Medium | Mature learners |

---

### 2. Performance Tracking

After each question, the system tracks:

```typescript
interface PerformanceData {
  userId: string;          // Profile ID
  attempts: number;        // How many tries (1-5+)
  efficiency: number;      // 0.0 to 1.0 (0% to 100%)
  timeToComplete: number;  // Milliseconds
  planningTime: number;    // Time before first action
  hintsUsed: number;       // How many hints clicked
  correct: boolean;        // Final result
  ageAtPlay: number;       // Child's age during this session
}
```

**Example Performance**:
```typescript
{
  userId: 'emma-profile-123',
  attempts: 4,
  efficiency: 0.35, // 35% - struggling!
  timeToComplete: 45000, // 45 seconds
  correct: false,
  ageAtPlay: 10
}
```

---

### 3. Adaptive Recommendations

After 5+ questions, the Rule Engine analyzes:

#### **Case 1: Child Excelling** (Efficiency > 70%, Attempts < 2)
```typescript
Recommendation: Level Up
- Keep same age band
- Increase difficulty
- Message: "🎉 Great progress! Moving to medium difficulty"
```

**Example**:
```
Emma (Age 10):
Current: Age 8-10 Easy
Performance: 90% efficiency, 1.2 avg attempts
→ Recommendation: Age 8-10 Medium ✅
```

---

#### **Case 2: Mild Struggling** (Efficiency 40-70%)
```typescript
Recommendation: Easier Difficulty (Same Age Band)
- Keep same age band
- Lower difficulty by 1 level
- Message: "Let's try easier content at your age level"
```

**Example**:
```
Emma (Age 10):
Current: Age 8-10 Medium
Performance: 55% efficiency, 3.5 avg attempts
→ Recommendation: Age 8-10 Easy ✅
```

---

#### **Case 3: Severe Struggling** (Efficiency < 40% OR 60%+ Failure Rate)
```typescript
Recommendation: Younger Age Band Content
- Move to previous age band
- Start at Hard difficulty in younger band
- Message: "📚 Let's try some [younger age] content at harder level to build confidence"
```

**Example**:
```
Emma (Age 10):
Current: Age 8-10 Easy
Performance: 35% efficiency, 4.5 avg attempts, 60% failure rate
→ Recommendation: Age 5-7 Hard ✅
```

**Why Hard in Younger Band?**
- Maintains appropriate challenge
- Younger content is simpler (smaller numbers, shorter text)
- Hard difficulty prevents boredom
- Builds confidence through achievable success

---

#### **Case 4: At Youngest Age Band**
```typescript
Recommendation: Add Scaffolding
- Stay at Age 3-5 Easy
- Enable maximum support
- Message: "💪 Let's add extra support and guidance"
```

**Scaffolding Includes**:
- Show hints earlier
- Provide worked examples
- Reduce number of choices
- Slow down question pacing
- Add audio read-aloud
- Visual supports

---

## 📊 Example: Complete Journey

### **Profile: Liam, Age 10**

#### **Week 1: Starting Out**
```
Day 1: Age 8-10 Easy
- Performance: 60% efficiency
- Attempts: 2.5 avg
- Status: Below expected ⚠️
```

#### **Week 2: Adjustment**
```
Day 8: Age 8-10 Easy
- Performance: 45% efficiency
- Attempts: 3.8 avg
- Rule Engine: "Too difficult for current level"
→ Recommendation: Age 5-7 Hard
```

#### **Week 3: Building Confidence**
```
Day 15: Age 5-7 Hard
- Performance: 75% efficiency ✅
- Attempts: 2.0 avg
- Feedback: "Great progress!"
- Status: Confidence building
```

#### **Week 4: Moving Back Up**
```
Day 22: Age 5-7 Hard
- Performance: 88% efficiency ✅
- Attempts: 1.5 avg
→ Recommendation: Age 5-7 Expert OR Age 8-10 Easy
```

#### **Week 5: Back to Age Level**
```
Day 29: Age 8-10 Easy
- Performance: 72% efficiency ✅
- Attempts: 2.2 avg
- Status: Back at age level with confidence!
```

---

## 🧮 Algorithm Logic

### Recommendation Decision Tree

```
START: Child completes 5+ questions
    ↓
Check Efficiency & Attempts
    ↓
┌─────────────────────────────────────┐
│ Efficiency >= 70% AND Attempts <= 2│
│ → LEVEL UP (same age band)          │
└─────────────────────────────────────┘
    ↓ NO
┌─────────────────────────────────────┐
│ Efficiency 40-70% AND Not at Easy  │
│ → EASIER DIFFICULTY (same age band) │
└─────────────────────────────────────┘
    ↓ NO
┌─────────────────────────────────────┐
│ Efficiency < 40% OR Failure >= 60% │
│ → CHECK AGE BAND                    │
└─────────────────────────────────────┘
    ↓
    ├─ If at 3-5: → ADD SCAFFOLDING
    │
    └─ Else: → YOUNGER AGE BAND (Hard difficulty)
```

---

## 💻 Code Usage

### Get Recommendation for Profile

```typescript
import { engine } from '@/rules/RuleEngine';

// Get performance history for child (from Firebase/localStorage)
const performanceHistory: PerformanceData[] = [
  { userId: 'emma-123', efficiency: 0.35, attempts: 4, correct: false, ... },
  { userId: 'emma-123', efficiency: 0.42, attempts: 3, correct: true, ... },
  // ... last 5-10 questions
];

// Get adaptive recommendation
const recommendation = engine.getAdaptiveRecommendation(
  childAge: 10,
  performanceHistory
);

console.log(recommendation);
// {
//   action: 'change-age-band',
//   targetAgeBand: '5-7',
//   targetDifficulty: 'hard',
//   reason: 'Age 8-10 content too advanced...',
//   message: '📚 Let\'s try some 5-7 content at harder level to build confidence'
// }
```

### Display to Parent/Teacher

```tsx
function AdaptiveRecommendationBanner({ childProfile }) {
  const recommendation = engine.getAdaptiveRecommendation(
    childProfile.age,
    childProfile.performanceHistory
  );

  if (recommendation.action === 'continue') {
    return null; // No banner needed
  }

  return (
    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
      <h3 className="font-bold text-lg">💡 Adaptive Learning Suggestion</h3>
      <p className="text-gray-700">{recommendation.message}</p>
      <p className="text-sm text-gray-500 mt-2">
        <strong>Current:</strong> Age {childProfile.ageBand} - {childProfile.difficulty}
      </p>
      <p className="text-sm text-gray-500">
        <strong>Suggested:</strong> Age {recommendation.targetAgeBand} - {recommendation.targetDifficulty}
      </p>
      <button 
        className="mt-3 bg-blue-600 text-white px-4 py-2 rounded"
        onClick={() => applyRecommendation(recommendation)}
      >
        Apply Recommendation
      </button>
    </div>
  );
}
```

---

## 📈 Parent/Teacher Dashboard

### Performance Summary View

```tsx
function ChildPerformanceDashboard({ childProfile }) {
  const stats = calculateStats(childProfile.performanceHistory);
  const recommendation = engine.getAdaptiveRecommendation(
    childProfile.age,
    childProfile.performanceHistory
  );

  return (
    <div className="dashboard">
      {/* Child Info */}
      <div className="child-header">
        <h2>{childProfile.name}, Age {childProfile.age}</h2>
        <p>Current Level: {childProfile.ageBand} - {childProfile.difficulty}</p>
      </div>

      {/* Performance Metrics */}
      <div className="metrics-grid">
        <MetricCard 
          title="Avg Efficiency" 
          value={`${Math.round(stats.avgEfficiency * 100)}%`}
          trend={stats.trend}
        />
        <MetricCard 
          title="Avg Attempts" 
          value={stats.avgAttempts.toFixed(1)}
          trend={stats.attemptTrend}
        />
        <MetricCard 
          title="Questions Completed" 
          value={stats.totalQuestions}
        />
        <MetricCard 
          title="Success Rate" 
          value={`${Math.round(stats.successRate * 100)}%`}
          trend={stats.successTrend}
        />
      </div>

      {/* Adaptive Recommendation */}
      {recommendation.action !== 'continue' && (
        <RecommendationBanner recommendation={recommendation} />
      )}

      {/* Recent History */}
      <PerformanceChart data={childProfile.performanceHistory} />
    </div>
  );
}
```

---

## 🎮 In-Game Adaptation

### Automatic Difficulty Adjustment

```typescript
// After each question completion
async function onQuestionComplete(answer: Answer) {
  // Track performance
  const performanceData: PerformanceData = {
    userId: currentProfile.id,
    sessionId: currentSession.id,
    gameMode: 'think-feel',
    difficulty: currentDifficulty,
    questionId: currentQuestion.id,
    attempts: attemptCount,
    timeToComplete: Date.now() - questionStartTime,
    efficiency: calculateEfficiency(attemptCount, hintsUsed),
    planningTime: firstActionTime - questionStartTime,
    hintsUsed: hintsUsed,
    optionsExamined: optionsClicked.length,
    totalOptions: currentQuestion.choices.length,
    correct: answer.correct,
    timestamp: Date.now(),
    ageAtPlay: currentProfile.age
  };

  // Save to Firebase
  await engine.trackPerformance(performanceData);

  // Get all performance history
  const history = await getPerformanceHistory(currentProfile.id);

  // Check if adaptation needed (every 5 questions)
  if (history.length % 5 === 0) {
    const recommendation = engine.getAdaptiveRecommendation(
      currentProfile.age,
      history
    );

    if (recommendation.action !== 'continue') {
      showAdaptationDialog(recommendation);
    }
  }

  // Load next question
  loadNextQuestion();
}
```

---

## 🔐 Firebase Data Structure

### Profile Storage

```typescript
// Firestore: /profiles/{profileId}
{
  id: 'emma-123',
  name: 'Emma',
  age: 10,
  dateOfBirth: '2016-03-15',
  avatar: '🦁',
  
  // Current learning level
  currentAgeBand: '5-7', // Adjusted from 8-10
  currentDifficulty: 'hard',
  
  // Metadata
  createdAt: timestamp,
  parentId: 'parent-456',
  teacherId: null,
  
  // Settings
  scaffoldingEnabled: false,
  hintsEnabled: true,
  audioReadAloudEnabled: false
}

// Firestore: /performance/{performanceId}
{
  id: 'perf-789',
  userId: 'emma-123',
  sessionId: 'session-abc',
  gameMode: 'think-feel',
  difficulty: 'easy',
  questionId: 'easy-sharing-crayons-1',
  
  // Metrics
  attempts: 4,
  timeToComplete: 45000,
  efficiency: 0.35,
  planningTime: 8000,
  hintsUsed: 2,
  optionsExamined: 3,
  totalOptions: 3,
  correct: false,
  
  // Context
  timestamp: timestamp,
  ageAtPlay: 10,
  ageBand: '8-10'
}
```

---

## 🎯 Key Benefits

### For Children
✅ **No Frustration**: Content adjusts automatically when too hard
✅ **Build Confidence**: Success at appropriate level before advancing
✅ **Maintain Challenge**: Younger content at harder difficulty stays engaging
✅ **Individual Pace**: Each child progresses at their own speed

### For Parents
✅ **Transparency**: See exactly what level child is at
✅ **Insights**: Understand why recommendations are made
✅ **Control**: Can override recommendations if desired
✅ **Peace of Mind**: System prevents child from getting stuck

### For Teachers
✅ **Class Overview**: See all students' adaptive recommendations
✅ **Early Intervention**: Identify struggling students quickly
✅ **Data-Driven**: Decisions based on performance metrics
✅ **Personalization**: Different students at different levels in same class

---

## 📊 Success Metrics

### What We Track

1. **Efficiency**: % of questions answered correctly (target: 70-85%)
2. **Attempts**: Average tries per question (target: 1.5-2.5)
3. **Engagement**: Time spent thinking before answering (target: 10-30s)
4. **Progression**: Movement between levels over time
5. **Confidence**: Success rate trend (should increase)

### Optimal Learning Zone

```
┌──────────────────────────────────────┐
│  TOO HARD ZONE                       │
│  Efficiency < 40%                    │
│  → Move to younger age band          │
├──────────────────────────────────────┤
│  OPTIMAL LEARNING ZONE ✅            │
│  Efficiency 70-85%                   │
│  Attempts 1.5-2.5                    │
│  → Continue at current level         │
├──────────────────────────────────────┤
│  TOO EASY ZONE                       │
│  Efficiency > 90%                    │
│  Attempts < 1.5                      │
│  → Level up difficulty               │
└──────────────────────────────────────┘
```

---

## 🔮 Future Enhancements

### Phase 2 (Coming Soon)
- [ ] AI-powered question generation for struggling students
- [ ] **Self-comparison graphs**: Compare child with their own past performance (NOT with other children)
  - "You're 25% faster than last week!" 
  - "Your success rate improved from 60% to 75%!"
  - "You've mastered 5 new skills this month!"
- [ ] Gamification: Unlock badges when mastering age band
- [ ] Parent notifications when child needs support

### Phase 3 (Future)
- [ ] Video tutorials for struggling concepts
- [ ] One-on-one tutor matching for severe struggling
- [ ] Predictive analytics: Identify potential struggles before they happen
- [ ] Multi-modal learning: Audio, video, interactive for different learning styles

---

## ❓ FAQ

### Q: Will my 10-year-old be embarrassed to do content for 5-7 year-olds?
**A**: No! The system shows it as "Level 5-7 Hard" which is appropriately challenging. The content is simpler (smaller numbers, shorter text) but the difficulty is harder. Many 10-year-olds struggle with younger content at hard level.

### Q: How often does the system check for adaptation?
**A**: After every 5 questions. This gives enough data for accurate recommendations without constantly interrupting.

### Q: Can I override the recommendation?
**A**: Yes! Parents/teachers can choose to:
- Apply the recommendation
- Continue at current level
- Manually select a different level

### Q: What if my child alternates between profiles?
**A**: Each profile tracks performance independently. If a 7-year-old and 12-year-old share a device, each has their own level and progression.

### Q: How do I know if the adaptation is working?
**A**: Look for:
- Increasing efficiency over time
- Decreasing attempts per question
- Child voluntarily playing more often
- Positive comments from child about the games

---

**Implementation Status**: ✅ **COMPLETE**
**Build Status**: ✅ **SUCCESS (0 errors)**
**Testing Status**: ⏳ Manual testing needed
**Documentation**: ✅ Complete

🎉 **The Multi-Profile Adaptive Learning System is Ready!** 🎉
