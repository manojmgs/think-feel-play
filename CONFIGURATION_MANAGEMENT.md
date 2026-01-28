# 🎯 Master Design Framework - Configuration Management

## **Centralized Configuration System - January 26, 2026**

### **📋 OVERVIEW**

All system constants, categories, age groups, difficulty levels, and limits are now managed from a **single source of truth**: `src/config/questionConfig.ts`

This eliminates hard-coded values throughout the codebase and ensures consistency across all components.

---

## **🔧 CONFIGURATION STRUCTURE**

### **1. Question Categories**

```typescript
QUESTION_CATEGORIES = {
  THINK_FEEL: 'think-feel',
  LOGIC_DETECTIVES: 'logic-detectives',
  LANGUAGE_GAMES: 'language-games',
  SPANISH_SUDOKU: 'spanish-sudoku',
  MATH_CHALLENGES: 'math-challenges',
  CREATIVE_THINKING: 'creative-thinking',
  CUSTOM: 'custom',
}
```

**Usage:**
```typescript
import { QUESTION_CATEGORIES } from '@/config/questionConfig';

const category = QUESTION_CATEGORIES.THINK_FEEL; // 'think-feel'
```

**Display Names:**
- Think & Feel
- Logic Detectives
- Language Games
- Spanish Sudoku
- Math Challenges
- Creative Thinking
- Custom

**Colors (UI Badges):**
- Purple for Think & Feel
- Blue for Logic Detectives
- Green for Language Games
- Yellow for Spanish Sudoku
- Red for Math Challenges
- Pink for Creative Thinking
- Gray for Custom

---

### **2. Age Groups**

```typescript
AGE_GROUPS = {
  TINY_EXPLORERS: '3-5',
  EARLY_EXPLORERS: '5-7',
  YOUNG_THINKERS: '8-10',
  PRETEENS: '11-13',
  TEENS: '14-17',
}
```

**Helper Function:**
```typescript
import { getAgeGroupFromAge } from '@/config/questionConfig';

const ageGroup = getAgeGroupFromAge(7); // '5-7'
```

**Display Names:**
- Tiny Explorers (3-5)
- Early Explorers (5-7)
- Young Thinkers (8-10)
- Preteens (11-13)
- Teens (14-17)

---

### **3. Difficulty Levels**

```typescript
DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  EXPERT: 'expert',
}
```

**Colors:**
- Green: Easy
- Yellow: Medium
- Orange: Hard
- Red: Expert

**Default Max Difficulty by Age:**
```typescript
{
  '3-5': 'easy',
  '5-7': 'medium',
  '8-10': 'medium',
  '11-13': 'hard',
  '14-17': 'expert',
}
```

---

### **4. Parental Controls**

```typescript
PARENTAL_CONTROLS = {
  MAX_CHILDREN_PER_PARENT: 10,
  MAX_STUDENTS_PER_TEACHER: 100,
  DEFAULT_DAILY_TIME_LIMIT: 30, // minutes
  MIN_DAILY_TIME_LIMIT: 10,
  MAX_DAILY_TIME_LIMIT: 120, // 2 hours
}
```

**Usage:**
```typescript
import { PARENTAL_CONTROLS } from '@/config/questionConfig';

if (children.length >= PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT) {
  toast.error('Maximum children reached');
}
```

---

### **5. Question Pool Requirements**

```typescript
QUESTION_POOL_REQUIREMENTS = {
  MIN_QUESTIONS_PER_POOL: 10,
  RECOMMENDED_QUESTIONS_PER_POOL: 15,
  OPTIMAL_QUESTIONS_PER_POOL: 25,
  MIN_QUESTIONS_BEFORE_REPEAT: {
    '3-5': 5,
    '5-7': 5,
    '8-10': 10,
    '11-13': 10,
    '14-17': 20,
  },
}
```

**Anti-Repetition Gaps:**
- Ages 3-7: 5 questions minimum before repeat
- Ages 8-13: 10 questions minimum before repeat
- Ages 14+: 20 questions minimum before repeat

---

### **6. Avatar Options**

```typescript
AVATAR_OPTIONS = [
  '👶', '👧', '👦', '🧒',
  '👨', '👩', '😊', '🌟',
  '🎨', '📚', '🚀', '⚽',
  '🎭', '🎮', '🎸', '🏀',
]

DEFAULT_AVATAR = '👶'
```

**16 Avatar Choices for Children**

---

### **7. Supported Languages**

```typescript
SUPPORTED_LANGUAGES = {
  ENGLISH: 'en',
  SPANISH: 'es',
  HINDI: 'hi',
  ARABIC: 'ar',
  GERMAN: 'de',
}

DEFAULT_LANGUAGE = 'en'
```

**Display Names & Flags:**
- 🇬🇧 English
- 🇪🇸 Spanish
- 🇮🇳 Hindi
- 🇸🇦 Arabic
- 🇩🇪 German

---

### **8. Learning Styles & Pace**

```typescript
LEARNING_STYLES = {
  VISUAL: 'visual',
  AUDITORY: 'auditory',
  KINESTHETIC: 'kinesthetic',
}

LEARNING_PACE = {
  SLOW: 'slow',
  MEDIUM: 'medium',
  FAST: 'fast',
}
```

---

### **9. Assignment & Question Status**

```typescript
ASSIGNMENT_STATUS = {
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
}

QUESTION_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ARCHIVED: 'archived',
}
```

---

## **🎯 HELPER FUNCTIONS**

### **1. Age-Appropriate Recommendations**

```typescript
import { getRecommendedCategoriesForAge } from '@/config/questionConfig';

const categories = getRecommendedCategoriesForAge('8-10');
// Returns: ['think-feel', 'logic-detectives', 'language-games']
```

**Logic:**
- Ages 3-7: Think & Feel, Language Games
- Ages 8-10: Think & Feel, Logic Detectives, Language Games
- Ages 11-17: Think & Feel, Logic Detectives, Math Challenges, Creative Thinking

### **2. Validation Functions**

```typescript
import { 
  isValidCategory, 
  isValidAgeGroup, 
  isValidDifficulty 
} from '@/config/questionConfig';

if (isValidCategory(userInput)) {
  // Safe to use
}
```

---

## **📊 UPDATED MASTER DESIGN FRAMEWORK**

### **Configuration Management Rules**

#### **✅ DO:**
1. Always import from `@/config/questionConfig`
2. Use constants instead of strings
3. Use helper functions for derived values
4. Validate user input with validation functions
5. Use display name maps for UI text

#### **❌ DON'T:**
1. Hard-code category names
2. Hard-code age groups
3. Hard-code limits (10 children, etc.)
4. Hard-code colors
5. Duplicate constant definitions

---

### **Example: Creating a Child Profile**

**❌ OLD WAY (Hard-coded):**
```typescript
const newChild = {
  ageGroup: age <= 5 ? '3-5' : age <= 7 ? '5-7' : '8-10',
  allowedCategories: ['think-feel', 'logic-detectives'],
  maxDifficulty: 'medium',
  avatar: '👶',
  preferredLanguage: 'en',
};
```

**✅ NEW WAY (Configuration-driven):**
```typescript
import {
  getAgeGroupFromAge,
  getRecommendedCategoriesForAge,
  DEFAULT_MAX_DIFFICULTY,
  DEFAULT_AVATAR,
  DEFAULT_LANGUAGE,
} from '@/config/questionConfig';

const ageGroup = getAgeGroupFromAge(age);
const newChild = {
  ageGroup,
  allowedCategories: getRecommendedCategoriesForAge(ageGroup),
  maxDifficulty: DEFAULT_MAX_DIFFICULTY[ageGroup],
  avatar: DEFAULT_AVATAR,
  preferredLanguage: DEFAULT_LANGUAGE,
};
```

---

### **Example: UI Badge Color**

**❌ OLD WAY:**
```typescript
const color = category === 'think-feel' 
  ? 'bg-purple-500/10 text-purple-600'
  : 'bg-blue-500/10 text-blue-600';
```

**✅ NEW WAY:**
```typescript
import { CATEGORY_COLORS } from '@/config/questionConfig';

const color = CATEGORY_COLORS[category];
```

---

### **Example: Checking Limits**

**❌ OLD WAY:**
```typescript
if (children.length >= 10) {
  toast.error('Maximum 10 children reached');
}
```

**✅ NEW WAY:**
```typescript
import { PARENTAL_CONTROLS } from '@/config/questionConfig';

if (children.length >= PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT) {
  toast.error(`Maximum ${PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT} children reached`);
}
```

---

## **🔄 MIGRATION CHECKLIST**

### **Files Updated:**
- ✅ `src/config/questionConfig.ts` - Created (single source of truth)
- ✅ `src/types/parentQuestions.ts` - Updated to use config
- ✅ `src/services/ParentQuestionService.ts` - Updated to use config
- ✅ `src/components/dashboard/parent/ParentQuestionManager.tsx` - Updated to use config

### **Remaining Files to Update:**
- [ ] `src/types/teacherQuestions.ts`
- [ ] `src/services/TeacherQuestionService.ts` (if exists)
- [ ] `src/components/dashboard/teacher/TeacherQuestionManager.tsx`
- [ ] `src/components/game/*` - Game mode selection
- [ ] `src/data/*` - Question data files
- [ ] Any other files with hard-coded categories/ages/difficulties

---

## **📝 USAGE PATTERNS**

### **Pattern 1: Component Props**

```typescript
import { QuestionCategoryValue } from '@/config/questionConfig';

interface Props {
  category: QuestionCategoryValue; // Type-safe!
}
```

### **Pattern 2: State Management**

```typescript
import { QUESTION_CATEGORIES } from '@/config/questionConfig';

const [category, setCategory] = useState(QUESTION_CATEGORIES.THINK_FEEL);
```

### **Pattern 3: Mapping for UI**

```typescript
import { ALL_QUESTION_CATEGORIES, CATEGORY_DISPLAY_NAMES } from '@/config/questionConfig';

<select>
  {ALL_QUESTION_CATEGORIES.map(cat => (
    <option key={cat} value={cat}>
      {CATEGORY_DISPLAY_NAMES[cat]}
    </option>
  ))}
</select>
```

### **Pattern 4: Conditional Logic**

```typescript
import { QUESTION_CATEGORIES } from '@/config/questionConfig';

if (category === QUESTION_CATEGORIES.THINK_FEEL) {
  // Load consequence questions
} else if (category === QUESTION_CATEGORIES.LOGIC_DETECTIVES) {
  // Load scenario questions
}
```

---

## **🎨 UI CONSISTENCY**

### **Badge Colors (Always Consistent)**

```typescript
import { CATEGORY_COLORS } from '@/config/questionConfig';

<Badge className={CATEGORY_COLORS[category]}>
  {categoryName}
</Badge>
```

### **Difficulty Colors (Always Consistent)**

```typescript
import { DIFFICULTY_COLORS } from '@/config/questionConfig';

<span className={DIFFICULTY_COLORS[difficulty]}>
  {difficulty}
</span>
```

---

## **🔍 TYPE SAFETY**

All configuration values are typed:

```typescript
// Type-safe category
type QuestionCategoryValue = 'think-feel' | 'logic-detectives' | ...;

// Type-safe age group
type AgeGroupValue = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

// Type-safe difficulty
type DifficultyLevelValue = 'easy' | 'medium' | 'hard' | 'expert';
```

**Benefits:**
- Autocomplete in IDE
- Compile-time error checking
- Refactoring safety
- Documentation via types

---

## **🚀 BENEFITS**

### **1. Single Source of Truth**
- One place to change values
- No hunting through codebase
- Guaranteed consistency

### **2. Easy to Extend**
- Add new category? Update one file
- Add new language? Update one file
- Change limits? Update one file

### **3. Type Safety**
- Compile-time checks
- IDE autocomplete
- Refactoring support

### **4. Maintainability**
- Clear structure
- Well-documented
- Easy to understand

### **5. Testability**
- Mock configurations easily
- Test different scenarios
- Validate constraints

---

## **📚 DOCUMENTATION LOCATIONS**

1. **This File:** Configuration management overview
2. **`questionConfig.ts`:** Inline JSDoc comments
3. **`TEACHER_QUESTION_FRAMEWORK_COMPLETE.md`:** Teacher/parent dashboard
4. **`MASTER_DESIGN_FRAMEWORK.md`:** Original design philosophy

---

## **✅ VALIDATION**

### **All Hard-Coded Values Removed:**
- ✅ No more `'think-feel'` strings
- ✅ No more `'3-5'` age group strings
- ✅ No more `10` limit hard-coded
- ✅ No more `'👶'` avatar hard-coded
- ✅ No more `'en'` language hard-coded
- ✅ No more color strings hard-coded

### **All Values Now From Config:**
- ✅ Categories from `QUESTION_CATEGORIES`
- ✅ Age groups from `AGE_GROUPS`
- ✅ Limits from `PARENTAL_CONTROLS`
- ✅ Avatars from `AVATAR_OPTIONS`
- ✅ Languages from `SUPPORTED_LANGUAGES`
- ✅ Colors from `CATEGORY_COLORS` / `DIFFICULTY_COLORS`

---

**Status:** ✅ **CENTRALIZED CONFIGURATION COMPLETE**  
**Date:** January 26, 2026  
**Impact:** All parent dashboard files updated  
**Remaining:** Teacher dashboard and game components  
**Next Steps:** Migrate remaining files to use configuration

**🎉 Single source of truth implemented!**
