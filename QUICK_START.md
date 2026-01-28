# 🚀 Quick Start Guide - Next Implementation Steps

**For**: Development Team
**Date**: January 24, 2026
**Priority**: P0 Critical

---

## ⚡ DO THIS FIRST (Next 30 minutes)

### 1. Clear Browser Cache & Test
```bash
# In browser
Press: Ctrl + Shift + R (Windows) or Cmd + Shift + R (Mac)

# Or clear cache completely
Ctrl + Shift + Delete
Select "Cached images and files"
Click "Clear data"
```

**Verify**:
- ✅ ConsequenceCard now shows "📖 Story Time" header
- ✅ Character name displays (not "You" for young ages)
- ✅ "🤔 Decision Time!" header appears
- ✅ Full scenario text visible

### 2. Restart TypeScript Server
```bash
# In VS Code
Ctrl + Shift + P (Windows) or Cmd + Shift + P (Mac)
Type: "TypeScript: Restart TS Server"
Press Enter
```

This will fix the EmotionType errors you're seeing.

### 3. Run Build to Verify
```bash
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm run build
```

Expected: Should build successfully (warnings OK, no errors)

---

## 📋 TODAY'S PRIORITY TASKS

### Task 1: Create More Questions (2-3 hours)

**Focus**: Ages 11-13 (CRITICAL - only 3 questions!)

**File**: `src/data/consequenceQuestionsExtended.ts`

**Add 5-7 questions on**:
1. Group project where one person isn't doing their part
2. Seeing someone cheat on a test
3. Friend asks to copy homework
4. Social media post that could hurt someone
5. Balancing sports/activities with homework
6. Friend group excluding someone
7. Standing up to peer pressure

**Template**:
```typescript
{
  id: 'preteens-###',
  scenario: {
    setup: "2-3 sentences with social/academic context",
    character: "Alex", // Or "You" for 11-13
    emotion: "worried" | "conflicted" | "nervous",
    otherCharacters: ["Friend", "Teacher"],
  },
  challenge: "What does [character] do?",
  choices: [
    // 4-5 choices with trade-offs
    {
      id: 'a',
      action: "Specific action",
      consequence: {
        immediate: "Right away outcome",
        characterReaction: EmotionType,
        situationChange: "improves" | "worsens" | "stays-same",
        longTermHint: "A week later...",
      },
      thinkingPattern: "Label it",
      helpfulness: 1-5,
      emoji: "🎯",
    },
  ],
  reflection: {
    prompt: "Why did this outcome happen?",
    insightToReveal: "Key learning",
  },
  skill: "empathy",
  ageGroup: "11-13",
  difficulty: "hard",
  tags: ["peer-pressure", "school"],
}
```

### Task 2: Implement Language Switcher (1-2 hours)

**Create**: `src/components/game/LanguageSwitcherFloat.tsx`

**Code**:
```typescript
import { useState } from 'react';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage, type SupportedLanguage } from '@/contexts/LanguageContext';

const LANGUAGES = [
  { code: 'en' as SupportedLanguage, label: 'English', flag: '🇺🇸' },
  { code: 'es' as SupportedLanguage, label: 'Español', flag: '🇪🇸' },
  { code: 'hi' as SupportedLanguage, label: 'हिंदी', flag: '🇮🇳' },
  { code: 'ar' as SupportedLanguage, label: 'العربية', flag: '🇸🇦' },
  { code: 'de' as SupportedLanguage, label: 'Deutsch', flag: '🇩🇪' },
];

export function LanguageSwitcherFloat() {
  const { language, changeLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const currentLanguage = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 rounded-full shadow-lg bg-white border-2 border-primary/20"
            title="Change Language"
          >
            <div className="flex flex-col items-center">
              <Globe className="h-5 w-5 text-primary" />
              <span className="text-xs">{currentLanguage.flag}</span>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top" className="w-48">
          {LANGUAGES.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => {
                changeLanguage(lang.code);
                setIsOpen(false);
              }}
              className={`flex items-center gap-3 px-4 py-3 ${
                language === lang.code ? 'bg-primary/10 font-bold' : ''
              }`}
            >
              <span className="text-2xl">{lang.flag}</span>
              <span>{lang.label}</span>
              {language === lang.code && <span className="ml-auto text-primary">✓</span>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
```

**Then Add to Game Components**:

In `src/components/game/ConsequenceCard.tsx`:
```typescript
import LanguageSwitcherFloat from './LanguageSwitcherFloat';

// Inside return statement, before closing </div>
return (
    <div className="w-full max-w-2xl mx-auto px-4">
      {/* ...existing AnimatePresence... */}
      
      {/* Language Switcher */}
      <LanguageSwitcherFloat />
    </div>
);
```

Repeat for:
- `src/components/game/ScenarioCard.tsx`
- `src/components/game/QuestionCard.tsx`

---

## 🔍 VERIFY IT WORKS

### Test Language Switcher
1. Start game (any age group)
2. See floating 🌐 button bottom-right
3. Click it → see 5 languages
4. Select different language
5. Verify UI updates immediately
6. Play through question → verify text changes

### Test New Age 14-17 Questions
1. Create profile with age 15
2. Select "Think & Feel" game
3. Select difficulty "Hard" or "Expert"
4. Should see new questions about:
   - Social media authenticity
   - Environmental ethics
   - Mental health
   - Diversity/inclusion
   - Relationships/boundaries
   - Substance use decisions

### Test Emotion Display
1. Play any age 14-17 question
2. Select a choice
3. Verify emotion emoji appears correctly
4. Check: 😔 (conflicted), 😰 (nervous), 😞 (guilty), etc.

---

## 📊 CHECK PROGRESS

### Current Question Count
Run this in Node console or create a script:
```typescript
import { getConsequenceQuestionCountByAgeGroup } from '@/data/consequenceQuestions';

console.log(getConsequenceQuestionCountByAgeGroup());
// Should show:
// { "5-7": 5, "8-10": 5, "11-13": 3, "14-17": 10 }
```

### Goal
- Ages 5-7: 5 → 15-20
- Ages 8-10: 5 → 15-20
- Ages 11-13: 3 → 15-20 (PRIORITY!)
- Ages 14-17: 10 → 20-30

---

## 🚨 TROUBLESHOOTING

### Issue: "EmotionType error"
**Solution**: Restart TypeScript server (Ctrl+Shift+P → "Restart TS Server")

### Issue: Old UI still showing
**Solution**: Hard refresh (Ctrl+Shift+R) or clear cache completely

### Issue: Questions not loading
**Check**:
1. File imported correctly in `consequenceQuestions.ts`?
2. Array exported correctly?
3. Age group spelled correctly ("14-17" not "14-17 ")?
4. Check browser console for errors (F12)

### Issue: Language switcher not appearing
**Check**:
1. Component imported?
2. Added inside return statement?
3. Z-index high enough (z-50)?
4. No CSS conflicts?

---

## 📝 COMMIT CHECKLIST

Before committing your changes:

- [ ] All TypeScript errors resolved
- [ ] npm run build succeeds
- [ ] npm test passes (unit tests)
- [ ] Manual testing done
- [ ] No console errors in browser
- [ ] Language switcher works
- [ ] New questions load correctly
- [ ] Emotion emojis display
- [ ] Reflection prompts appear

### Commit Message Template
```
feat: Add [number] questions for ages [age-group]

- Added [X] consequence questions covering [topics]
- Extended EmotionType to support teen emotions
- [Optional: Implemented language switcher]

Questions focus on:
- [Topic 1]
- [Topic 2]
- [Topic 3]

Closes #[issue-number]
```

---

## 🎯 END OF DAY GOAL

By end of today, we should have:

1. ✅ Ages 14-17: 10+ questions (DONE)
2. ✅ EmotionType extended (DONE)
3. ✅ Master Framework organized (DONE)
4. 🔄 Ages 11-13: 8-10 questions (IN PROGRESS - add 5-7)
5. 🔄 Language switcher implemented (NEXT)
6. 🔄 All tests passing (VERIFY)

---

## 📞 NEED HELP?

### Questions to Ask:
- "Which age group should I focus on next?"
- "Is this question age-appropriate for 11-13?"
- "How do I test the language switcher locally?"
- "Where should I add the language switcher component?"

### Resources:
- **Master Design Framework**: See Part II (Age-Specific Design Bible)
- **Example Questions**: Check `consequenceQuestionsAge14to17.ts`
- **Type Definitions**: See `src/types/consequence.ts`
- **Implementation Progress**: See `IMPLEMENTATION_PROGRESS.md`

---

**Remember**: 
- Quality > Quantity
- Age-appropriate is critical
- Test as you go
- Ask if unsure!

**Let's build something amazing! 🚀**
