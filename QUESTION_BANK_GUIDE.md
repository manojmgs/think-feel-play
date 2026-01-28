# 📚 Question Bank Structure & Translation System
**Version**: 2.0
**Date**: January 24, 2026
**Status**: Production Ready

---

## 🎯 Overview

This document explains how our question bank is structured, how to add new questions, and how translations work.

---

## 📁 Question File Structure

### Consequence Questions (Think & Feel)
**Location**: `src/data/`

| File | Age Range | Difficulty | Count | Purpose |
|------|-----------|------------|-------|---------|
| `consequenceQuestionsAges3to7Easy.ts` | 3-7 | Easy | 10 | Introduction to empathy |
| `consequenceQuestionsAge3to5.ts` | 3-5 | Easy-Medium | ~15 | Early social skills |
| `consequenceQuestions.ts` | 5-7 | Easy-Medium | ~10 | Core questions |
| `consequenceQuestionsExtended.ts` | 8-10 | Medium | ~20 | Extended scenarios |
| `consequenceQuestionsAge11to13.ts` | 11-13 | Medium-Hard | ~15 | Complex social dynamics |
| `consequenceQuestionsAge14to17.ts` | 14-17 | Hard-Expert | ~15 | Ethical dilemmas |

### Scenario Questions (Logic Detectives)
**Location**: `src/data/scenarioQuestions/`

| File | Age Range | Difficulty | Count | Purpose |
|------|-----------|------------|-------|---------|
| `scenarioQuestionsAges3to7Easy.ts` | 3-7 | Easy | 3 | Basic reasoning |
| `logicDetectives.ts` | 8-12 | Easy-Hard | ~20 | Planning & logic |
| *(Future)* `logicDetectivesAdvanced.ts` | 12-15 | Hard-Expert | TBD | Advanced reasoning |

---

## 🔧 How to Add New Questions

### Step 1: Choose the Right File

**For Consequence Questions (Think & Feel):**
- Ages 3-7 Easy → `consequenceQuestionsAges3to7Easy.ts`
- Ages 3-5 → `consequenceQuestionsAge3to5.ts`
- Ages 5-7 → `consequenceQuestions.ts`
- Ages 8-10 → `consequenceQuestionsExtended.ts`
- Ages 11-13 → `consequenceQuestionsAge11to13.ts`
- Ages 14-17 → `consequenceQuestionsAge14to17.ts`

**For Scenario Questions (Logic Detectives):**
- Ages 3-7 Easy → `scenarioQuestionsAges3to7Easy.ts`
- Ages 8-12 → `logicDetectives.ts`

### Step 2: Follow the Template

#### Consequence Question Template
```typescript
{
  id: 'unique-id-descriptive-name',
  scenario: {
    setup: "Character-based story (1-2 sentences)",
    character: "CharacterName",
    emotion: "happy" | "sad" | "worried" | "angry" | "calm" | etc,
    otherCharacters: ["Friend", "Parent"],
  },
  challenge: "What does [Character] do?",
  choices: [
    {
      id: 'a',
      action: "Helpful/optimal action",
      consequence: {
        immediate: "What happens right away",
        characterReaction: "happy" | "sad" | etc,
        situationChange: "improves" | "worsens" | "stays-same",
        longTermHint: "Long-term lesson learned",
      },
      thinkingPattern: "Descriptive pattern name",
      helpfulness: 5, // 1-5 scale
      emoji: "🎨",
    },
    // Add 2-3 choices for easy, 3-4 for medium, 4-5 for hard
  ],
  reflection: {
    prompt: "Question to think about",
    insightToReveal: "Key lesson/insight",
  },
  skill: "empathy" | "problem-solving" | "emotion",
  ageGroup: "3-5" | "5-7" | "8-10" | "11-13" | "14-17",
  difficulty: "easy" | "medium" | "hard" | "expert",
  tags: ["tag1", "tag2", "tag3"],
}
```

#### Scenario Question Template
```typescript
{
  id: 'unique-id-descriptive-name',
  ageBand: '8-12', // NOTE: Currently limited to '8-12' or '12-15' by type system
  difficulty: 'easy' | 'medium' | 'hard' | 'expert',
  domain: {
    primary: 'critical-thinking' | 'math' | 'science' | 'language' | 'creativity',
    secondary: [], // Optional additional domains
    curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },
    skills: {
      cognitive: ['skill1', 'skill2'],
      emotional: [],
      logical: ['logic1'],
      mathematical: [],
      scientific: [],
      linguistic: [],
    },
  },
  tokenConfig: {
    earnPotential: { thoughtfulPlanning: 0, efficientSolution: 0, novelStrategy: 0 },
    domainMultiplier: 1,
  },
  scenario: {
    text: "Scenario description (1-2 sentences)",
    visualAssets: {
      background: 'bg/indoor/room',
      characters: { main: 'char/humans/emotions/child_happy' },
      objects: ['obj/item1', 'obj/item2'],
    },
  },
  challenge: "Question to answer?",
  choices: [
    {
      id: 'a',
      action: "Action text",
      emoji: '🎯',
      outcome: 'optimal' | 'suboptimal' | 'risky',
      attemptResult: {
        step1: { text: "First consequence", visual: 'path', sound: 'sfx/sound' },
        step2: { text: "Second consequence", visual: 'path', sound: 'sfx/sound' },
        step3: { text: "Third consequence", visual: 'path', sound: 'sfx/sound' },
        tryAgainPrompt?: 'Hint for next try',
      },
    },
    // Add 2-3 choices
  ],
}
```

### Step 3: Add to Main Array

After creating your question, add it to the main array in the same file.

### Step 4: Import in Master File

If you created a NEW file, import it in the master file:

**For ConsequenceQuestions:**
```typescript
// In src/data/consequenceQuestions.ts
import { yourNewQuestions } from './yourNewFile';

const allConsequenceQuestions = [
  ...consequenceQuestions,
  ...yourNewQuestions, // Add here
  ...otherQuestions,
];
```

**For ScenarioQuestions:**
```typescript
// In src/data/scenarioQuestions/logicDetectives.ts
import { yourNewQuestions } from './yourNewFile';

export const allLogicDetectiveQuestions: ScenarioQuestion[] = [
  ...existingQuestions,
  ...yourNewQuestions, // Add here
];
```

---

## 🌍 Translation System

### Current Status
✅ **Implemented**: Language switcher UI component
✅ **Ready**: Translation file structure
⏳ **Needed**: Actual translations for 5 languages

### Supported Languages
1. 🇺🇸 English (EN) - Default
2. 🇪🇸 Spanish (ES) - Español
3. 🇮🇳 Hindi (HI) - हिंदी
4. 🇸🇦 Arabic (AR) - العربية
5. 🇩🇪 German (DE) - Deutsch

### Translation Files Location
`src/locales/[language].json`

- `en.json` - English
- `es.json` - Spanish
- `hi.json` - Hindi
- `ar.json` - Arabic
- `de.json` - German

### Translation Key Structure

```json
{
  "games": {
    "thinkFeel": {
      "easy": {
        "sharing-crayons": {
          "setup": "Mia has 3 crayons. Her friend asks, 'Can I use one?'",
          "challenge": "What does Mia do?",
          "choices": {
            "a": "Mia shares a crayon and smiles",
            "b": "Mia says 'No, they're all mine!'",
            "c": "Mia says 'Let's take turns!'"
          },
          "consequences": {
            "a": {
              "immediate": "Friend is happy! They color together and have fun.",
              "longTerm": "Sharing makes friends happy and everyone has more fun"
            }
          }
        }
      }
    }
  }
}
```

### How to Use Translations in Code

```typescript
import { useTranslation } from 'react-i18next';

function QuestionCard({ question }) {
  const { t } = useTranslation();
  
  return (
    <div>
      <p>{t(`games.thinkFeel.easy.${question.id}.setup`)}</p>
      <h3>{t(`games.thinkFeel.easy.${question.id}.challenge`)}</h3>
    </div>
  );
}
```

### Adding Translations for New Questions

#### Step 1: Extract Text to Translation Keys
When you add a new question, extract all user-facing text:
- Scenario setup
- Challenge question
- Choice actions
- Consequence text
- Reflection prompts

#### Step 2: Create Translation Keys
Add keys to `en.json`:
```json
{
  "games": {
    "thinkFeel": {
      "easy": {
        "your-question-id": {
          "setup": "English text here",
          "challenge": "English question here",
          "choices": {
            "a": "First choice",
            "b": "Second choice"
          }
        }
      }
    }
  }
}
```

#### Step 3: Get Professional Translation
Send the English file to translators for:
- Spanish (ES)
- Hindi (HI)
- Arabic (AR)
- German (DE)

**Translation Services**:
- Professional: Gengo, Rev, Lionbridge
- Community: Lokalise, Crowdin
- Cost estimate: $0.10-0.25 per word

#### Step 4: Update Translation Files
Copy translated text into respective language files:
- `es.json` - Spanish translation
- `hi.json` - Hindi translation
- `ar.json` - Arabic translation
- `de.json` - German translation

---

## 🔍 Question ID Naming Convention

Use descriptive, hierarchical IDs:

### Format
`[difficulty]-[topic]-[specific-scenario]-[number]`

### Examples
**Consequence Questions:**
- `easy-sharing-crayons-1`
- `easy-turns-swing-1`
- `medium-conflict-playground-1`
- `hard-bullying-bystander-1`

**Scenario Questions:**
- `easy-logic-size-1`
- `easy-logic-pattern-1`
- `medium-planning-route-1`
- `hard-resource-optimization-1`

---

## 📊 Question Tracking Spreadsheet

### Recommended Structure
Use Google Sheets or Excel to track:

| ID | Age Range | Difficulty | Topic | Status | Translated (ES/HI/AR/DE) | Notes |
|----|-----------|------------|-------|--------|--------------------------|-------|
| easy-sharing-crayons-1 | 3-7 | Easy | Sharing | ✅ Done | ✅/✅/⏳/⏳ | Need AR/DE |
| easy-logic-size-1 | 3-7 | Easy | Size comparison | ✅ Done | ❌/❌/❌/❌ | Pending all |

**Status Codes:**
- ✅ Done
- 🔄 In Progress
- ⏳ Pending
- ❌ Not Started

---

## 🎯 Content Goals by Age

| Age Range | Total Questions Needed | Current Count | Status |
|-----------|------------------------|---------------|---------|
| 3-5 years | 30-40 | 25 | 🔄 63% |
| 5-7 years | 40-50 | 35 | 🔄 70% |
| 8-10 years | 50-60 | 40 | 🔄 67% |
| 11-13 years | 40-50 | 35 | 🔄 70% |
| 14-17 years | 30-40 | 30 | ✅ 75% |

**Priority**: Ages 3-7 (need 15-20 more easy questions)

---

## 🔧 Known Limitations & Workarounds

### AgeBand Type Limitation

**Problem**: The `AgeBand` type in `scenarioQuestions.ts` only allows `'8-12' | '12-15'`

**Current Workaround**: We use `'8-12'` for ages 3-7 questions
```typescript
ageBand: '8-12', // NOTE: For ages 3-7, type system limitation
```

**Proper Solution** (TODO):
Update `src/types/scenarioQuestions.ts`:
```typescript
export type AgeBand = '3-5' | '5-7' | '8-12' | '12-15';
```

Then update all files that import this type.

**Files to Update**:
1. `src/types/scenarioQuestions.ts` - Add new age bands
2. `src/data/scenarioQuestionsAges3to7Easy.ts` - Change ageBand
3. `src/hooks/useGameSetup.ts` - Update age band logic
4. `src/components/game/ScenarioCard.tsx` - Update display logic

---

## 📝 Quality Checklist

Before adding new questions, ensure:

### Content Quality
- [ ] Age-appropriate language (vocabulary level matches target age)
- [ ] Clear, simple sentences (1-2 sentences for easy, 2-3 for medium)
- [ ] Character-based (not "You" for young kids)
- [ ] Positive reinforcement focus
- [ ] Multiple valid choices (avoid obvious "right" answers)
- [ ] Educational value (teaches a skill or concept)

### Technical Quality
- [ ] Unique ID following naming convention
- [ ] Correct type structure (matches TypeScript interface)
- [ ] All required fields present
- [ ] Emoji added for visual appeal
- [ ] Translation keys created (if using i18n)
- [ ] No duplicate IDs in system

### Testing Quality
- [ ] Question displays correctly in UI
- [ ] All choices are clickable
- [ ] Consequences show properly
- [ ] Age-appropriate for target audience
- [ ] Tested in all 5 languages (when translated)

---

## 🚀 Quick Start Guide

### Adding 1 New Easy Question (5 minutes)

1. **Open file**: `consequenceQuestionsAges3to7Easy.ts`
2. **Copy template**: Use an existing question as template
3. **Modify content**:
   - Change ID
   - Change scenario
   - Change choices
   - Update consequences
4. **Save file**
5. **Test**: `npm run dev` and play the question

### Adding 10 New Questions (1 hour)

1. **Plan topics**: List 10 topics/scenarios
2. **Create spreadsheet**: Track progress
3. **Write questions**: Use templates
4. **Review**: Check age-appropriateness
5. **Test**: Play through each one
6. **Commit**: `git commit -m "Add 10 new easy questions for ages 3-7"`

### Full Translation Workflow (1-2 weeks)

1. **Extract all text** (1 day)
2. **Send to translators** (1 day)
3. **Wait for translations** (3-7 days)
4. **Review translations** (1-2 days)
5. **Update locale files** (1 day)
6. **Test all languages** (1-2 days)
7. **Deploy** (1 day)

---

## 📞 Support & Resources

### Need Help?
- Check existing questions for examples
- Review TypeScript types in `src/types/`
- Read design guidelines in `MASTER_DESIGN_FRAMEWORK.md`
- Check implementation notes in `IMPLEMENTATION_COMPLETE_ALL_TASKS.md`

### Content Resources
- Child psychology books for age-appropriate scenarios
- CASEL frameworks for social-emotional learning
- Common Core standards for educational alignment
- Parent forums for real-world scenarios

---

**Last Updated**: January 24, 2026
**Version**: 2.0
**Maintained By**: Development Team
