# 🧪 Testing Plan - PequeMente Implementation
**Date**: January 24, 2026
**Version**: 1.0
**Status**: Ready for Testing

---

## 📋 Pre-Testing Checklist

### Environment Setup
- [ ] Node.js version: 18+ installed
- [ ] All dependencies installed (`npm install`)
- [ ] TypeScript compiles without errors (`npx tsc --noEmit`)
- [ ] Build succeeds (`npm run build`)
- [ ] Browser cache cleared (Ctrl+Shift+R)

### Test Environment
- **Development Server**: `npm run dev`
- **Port**: Usually http://localhost:5173
- **Browsers to Test**:
  - Chrome (latest)
  - Firefox (latest)
  - Safari (if Mac available)
  - Edge (latest)

---

## 🎯 Test Cases

### Test Suite 1: Language Switcher Component

#### TC1.1: Language Switcher Visibility
**Priority**: P0
**Steps**:
1. Start the app (`npm run dev`)
2. Create a profile (any age)
3. Start any game mode (Think & Feel, Logic Detectives, etc.)
4. Look for floating 🌐 button in bottom-right corner

**Expected Result**:
- ✅ Floating button visible
- ✅ Button shows globe icon
- ✅ Button shows current language flag emoji
- ✅ Button has rounded design with shadow

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

#### TC1.2: Language Dropdown Menu
**Priority**: P0
**Steps**:
1. Click the language switcher button
2. Observe the dropdown menu

**Expected Result**:
- ✅ Dropdown appears above button
- ✅ Shows 5 languages:
  - 🇺🇸 English
  - 🇪🇸 Español
  - 🇮🇳 हिंदी
  - 🇸🇦 العربية
  - 🇩🇪 Deutsch
- ✅ Current language is highlighted
- ✅ Current language has checkmark (✓)

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

#### TC1.3: Language Switching - English to Spanish
**Priority**: P0
**Steps**:
1. Click language switcher
2. Select "🇪🇸 Español"
3. Observe UI changes

**Expected Result**:
- ✅ Dropdown closes
- ✅ UI text changes to Spanish
- ✅ Button now shows 🇪🇸
- ✅ Game state preserved (same question)
- ✅ No console errors

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

#### TC1.4: Language Switching - All Languages
**Priority**: P1
**Steps**:
1. Switch to each language in sequence:
   - English → Spanish
   - Spanish → Hindi
   - Hindi → Arabic
   - Arabic → German
   - German → English
2. Check UI updates each time

**Expected Result**:
- ✅ All languages load correctly
- ✅ Flag emoji updates
- ✅ UI text translates (if translations exist)
- ✅ No crashes or errors
- ✅ RTL support for Arabic

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

### Test Suite 2: ConsequenceCard Updates

#### TC2.1: New Layout - Story Time Section
**Priority**: P0
**Steps**:
1. Create profile with age 7
2. Start "Think & Feel" game
3. Select "Easy" difficulty
4. Observe the question card

**Expected Result**:
- ✅ "📖 Story Time" header appears
- ✅ Character emoji displayed (e.g., 😿 for Kitten)
- ✅ Character name shown (e.g., "Kitten")
- ✅ Full scenario text visible:
  "Kitten dropped all her crayons on the floor. Crayons are everywhere!"

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Screenshot**: ___________

---

#### TC2.2: Decision Time Header
**Priority**: P0
**Steps**:
1. Continue from TC2.1
2. After story phase, observe next screen

**Expected Result**:
- ✅ "🤔 Decision Time!" header appears
- ✅ Question text shown: "What do you do?"
- ✅ Choice buttons visible below
- ✅ Proper spacing and layout

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Screenshot**: ___________

---

#### TC2.3: Choice Selection Flow
**Priority**: P0
**Steps**:
1. Select any choice
2. Observe consequence phase
3. Observe reflection phase

**Expected Result**:
- ✅ Choice animates when clicked
- ✅ Consequence text displays
- ✅ Character emotion emoji changes
- ✅ Situation indicator appears (arrow up/down/same)
- ✅ Reflection prompt appears
- ✅ Continue button works

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

### Test Suite 3: Ages 14-17 New Questions

#### TC3.1: Social Media & Authenticity Question
**Priority**: P0
**Steps**:
1. Create profile with age 15
2. Start "Think & Feel" game
3. Select "Expert" difficulty
4. Play through questions until "Social Media" scenario appears

**Expected Result**:
- ✅ Question loads: About curated vs authentic online presence
- ✅ 4 choice options displayed
- ✅ Choices have different emojis (💭, ⚖️, 📸, 🌱)
- ✅ Each choice shows distinct consequence
- ✅ Reflection prompt about authenticity appears

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

#### TC3.2: Mental Health Question
**Priority**: P0
**Steps**:
1. Continue playing until mental health question appears
2. Test "Ask for professional help" choice

**Expected Result**:
- ✅ Question about feeling overwhelmed loads
- ✅ Choice to tell parent and seek help available
- ✅ Consequence shows positive outcome
- ✅ Long-term hint about emotional literacy
- ✅ Reflection about asking for help

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

#### TC3.3: All 10 Questions Load
**Priority**: P1
**Steps**:
1. Play through multiple rounds
2. Count unique questions that appear
3. Verify variety

**Expected Result**:
- ✅ At least 10 unique questions available
- ✅ Topics include:
  - Social media
  - Environment
  - Mental health
  - Diversity
  - Relationships
  - Substance use
  - Academic integrity (from earlier)
  - Future planning (from earlier)

**Actual Result**: ___________
**Questions Seen**: ___________
**Status**: [ ] Pass [ ] Fail

---

### Test Suite 4: Ages 11-13 New Questions

#### TC4.1: Academic Integrity Question
**Priority**: P0
**Steps**:
1. Create profile with age 12
2. Start "Think & Feel" game
3. Select "Hard" difficulty
4. Play until cheating scenario appears

**Expected Result**:
- ✅ Question about witnessing friend cheat loads
- ✅ 4 nuanced choices available
- ✅ "Talk privately" option exists
- ✅ Consequences show relationship impact
- ✅ Reflection about friendship vs integrity

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

#### TC4.2: Social Media Responsibility
**Priority**: P0
**Steps**:
1. Continue until video sharing scenario appears
2. Test different choices

**Expected Result**:
- ✅ Question about embarrassing video loads
- ✅ Choices show different levels of empathy
- ✅ Posting has negative consequences
- ✅ Speaking up has positive consequences
- ✅ Digital citizenship themes clear

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail
**Notes**: ___________

---

#### TC4.3: All 8 Questions Variety
**Priority**: P1
**Steps**:
1. Play multiple rounds
2. Count unique 11-13 questions

**Expected Result**:
- ✅ At least 8 unique questions
- ✅ Topics include:
  - Academic integrity
  - Social media
  - Peer pressure
  - Time management
  - Exclusion/allyship
  - Group projects
  - Others from extended file

**Actual Result**: ___________
**Questions Seen**: ___________
**Status**: [ ] Pass [ ] Fail

---

### Test Suite 5: Emotion Display

#### TC5.1: New Emotion Types Display
**Priority**: P1
**Steps**:
1. Play through various questions
2. Note emotion emojis that appear

**Expected Result**:
- ✅ All 18 emotion types render correctly:
  - 😊 happy
  - 😢 sad
  - 😠 angry
  - 😮 surprised
  - 😌 calm
  - 😤 frustrated
  - 😅 relieved
  - 😟 worried
  - 🥹 proud
  - 😕 confused
  - 😔 conflicted
  - 😰 nervous
  - 😞 guilty
  - 😨 anxious
  - 😤 determined
  - 😔 regretful
  - 💔 hurt
  - 😵 overwhelmed

**Emotions Seen**: ___________
**Status**: [ ] Pass [ ] Fail

---

### Test Suite 6: Cross-Browser Compatibility

#### TC6.1: Chrome Testing
**Priority**: P0
**Browser**: Chrome (latest)
**Steps**:
1. Test all above test cases in Chrome

**Results**:
- Language Switcher: [ ] Pass [ ] Fail
- New Questions Load: [ ] Pass [ ] Fail
- Emotions Display: [ ] Pass [ ] Fail
- No Console Errors: [ ] Pass [ ] Fail

---

#### TC6.2: Firefox Testing
**Priority**: P1
**Browser**: Firefox (latest)
**Steps**:
1. Test core functionality in Firefox

**Results**:
- Language Switcher: [ ] Pass [ ] Fail
- New Questions Load: [ ] Pass [ ] Fail
- Emotions Display: [ ] Pass [ ] Fail
- No Console Errors: [ ] Pass [ ] Fail

---

#### TC6.3: Mobile Responsive
**Priority**: P1
**Device**: Mobile viewport (375x667)
**Steps**:
1. Test in Chrome DevTools mobile view
2. Check language switcher positioning
3. Check question card layout

**Expected Result**:
- ✅ Language button doesn't overlap content
- ✅ Questions readable on mobile
- ✅ Tap targets large enough (44x44px min)

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail

---

### Test Suite 7: Performance & Edge Cases

#### TC7.1: Rapid Language Switching
**Priority**: P2
**Steps**:
1. Quickly switch between languages 10 times
2. Monitor for memory leaks or crashes

**Expected Result**:
- ✅ No crashes
- ✅ No visual glitches
- ✅ No console errors
- ✅ Performance remains smooth

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail

---

#### TC7.2: Language Switch During Reflection
**Priority**: P2
**Steps**:
1. Get to reflection phase
2. Type reflection response
3. Switch language
4. Complete reflection

**Expected Result**:
- ✅ Typed text preserved
- ✅ UI updates around text input
- ✅ Can complete reflection
- ✅ Progress saved correctly

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail

---

#### TC7.3: Question Pool Exhaustion
**Priority**: P2
**Steps**:
1. Play through 20+ questions
2. Check if questions repeat

**Expected Result**:
- ✅ Questions don't repeat immediately
- ✅ Some variety maintained
- ✅ System handles reaching end of pool gracefully

**Actual Result**: ___________
**Status**: [ ] Pass [ ] Fail

---

## 🐛 Bug Report Template

### Bug Report Format
```
Bug ID: BUG-001
Date: YYYY-MM-DD
Severity: P0/P1/P2 (Critical/High/Medium)
Test Case: TC#.#
Component: [Language Switcher / Questions / Emotions / etc.]

Description:
[Clear description of the bug]

Steps to Reproduce:
1. Step 1
2. Step 2
3. Step 3

Expected Result:
[What should happen]

Actual Result:
[What actually happened]

Screenshots/Video:
[Attach evidence]

Browser/Device:
[Chrome 120, Windows 11, etc.]

Console Errors:
[Any JavaScript errors]

Workaround:
[If any exists]

Priority Justification:
[Why P0/P1/P2]
```

---

## ✅ Test Completion Summary

### Test Execution Date: ___________
### Tester Name: ___________

### Overall Results
- Total Test Cases: 23
- Passed: _____ / 23
- Failed: _____ / 23
- Blocked: _____ / 23
- Not Tested: _____ / 23

### Pass Rate: _____%

### Critical Issues Found (P0):
1. ___________
2. ___________
3. ___________

### High Priority Issues (P1):
1. ___________
2. ___________

### Recommendations:
1. ___________
2. ___________
3. ___________

### Sign-off:
- [ ] Ready for production
- [ ] Needs fixes before production
- [ ] Needs additional testing

**Tester Signature**: ___________
**Date**: ___________

---

## 📝 Notes & Observations

### Positive Findings
- ___________
- ___________

### Areas for Improvement
- ___________
- ___________

### Future Test Coverage Needed
- ___________
- ___________

---

**Test Plan Version**: 1.0
**Last Updated**: January 24, 2026
**Next Review**: After initial test execution
