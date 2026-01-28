# 🎮 Quick Start Guide - New Features

## Overview

You now have 4 major new features implemented and ready to use:

1. **Anti-Repetition System** - Prevents students from seeing the same questions
2. **Enhanced TTS (iPhone)** - Better voice quality on iOS devices
3. **Custom Translations** - Parents/teachers can add translations
4. **Admin Translation Panel** - Review and approve translations

---

## 1️⃣ Testing Anti-Repetition

### As a Student:
1. Start a game (Think & Feel or Logic Detectives)
2. Play 5 questions
3. Start the same difficulty level again
4. **Expected:** You should see different questions (no immediate repeats)

### Check It Works (Browser Console):
```javascript
// Open browser console (F12)
import { questionHistoryService } from './src/services/QuestionHistoryService';

// Get your student profile ID (check localStorage)
const studentId = 'your-profile-id-here';

// Check history
const history = questionHistoryService.getHistory(studentId);
console.log('Questions seen:', history.attempts.length);
console.log('Recent questions:', history.attempts.slice(-10).map(a => a.questionId));

// Check pool health
const stats = questionHistoryService.getPoolStats(
  studentId,
  allQuestions, // your question array
  9, // age
  'think-feel',
  'medium'
);
console.log('Pool Stats:', stats);
// Output: { totalQuestions: 25, unseenQuestions: 20, recentlySeen: 5, ... }
```

### Check localStorage:
```javascript
// See what's stored
Object.keys(localStorage).filter(k => k.startsWith('question_history_'));
// Output: ['question_history_profile123', 'question_history_profile456']
```

---

## 2️⃣ Testing TTS on iPhone

### Test Steps:
1. Open app on iPhone or iPad
2. Go to Think & Feel game
3. Select easy difficulty
4. Listen to the scenario narration
5. **Expected:** Voice should be clearer, more natural

### Voice Quality Check:
```javascript
// In browser console on iPhone
window.speechSynthesis.getVoices().forEach(v => {
  if (v.lang.startsWith('en')) {
    console.log(v.name, v.lang, v.localService ? '✓ Local' : '✗ Remote');
  }
});

// Look for:
// ✓ Samantha en-US ✓ Local  <- This is the premium iOS voice!
// ✓ Karen en-US ✓ Local
// ✓ Daniel en-US ✓ Local
```

### Enable TTS Debug Mode:
Create `.env.local`:
```bash
VITE_TTS_DEBUG=true
```

Restart dev server, then check console when TTS plays:
```
TTS request: {
  requested: "en",
  normalizedLocale: "en-US",
  isiOS: true,
  voicesCount: 47
}
TTS selected voice: {
  name: "Samantha",
  lang: "en-US",
  localService: true
}
```

---

## 3️⃣ Custom Translation Workflow

### As a Parent (Submitting Translation):
```typescript
import { customTranslationService } from '@/services/CustomTranslationService';

// When parent encounters untranslated content
const translation = customTranslationService.saveTranslation({
  questionId: 'empathy-001',
  language: 'es',
  field: 'scenario.setup',
  originalText: 'Max is playing with his favorite toy car.',
  translatedText: 'Max está jugando con su coche de juguete favorito.',
  providedBy: {
    role: 'parent',
    userId: currentUser.id,
    userName: currentUser.name
  },
  status: 'pending'
});

console.log('Translation submitted!', translation.id);
// Admin will be notified
```

### Check Pending Translations:
```javascript
import { customTranslationService } from '@/services/CustomTranslationService';

// Get pending count
const pending = customTranslationService.getPendingCount();
console.log(`${pending} translations awaiting review`);

// Get all translations for a question
const translations = customTranslationService.getTranslationsForQuestion(
  'empathy-001',
  'es',
  'pending'
);
console.log('Pending translations:', translations);
```

---

## 4️⃣ Admin Translation Panel

### Add to Admin Dashboard:
```tsx
// src/pages/AdminDashboard.tsx (or wherever your admin routes are)
import { AdminTranslationPanel } from '@/components/admin/AdminTranslationPanel';

function AdminDashboard() {
  const { user } = useAuth();
  
  return (
    <div>
      <h1>Admin Dashboard</h1>
      
      {/* Add this */}
      <AdminTranslationPanel 
        adminId={user.id}
        adminName={user.displayName || 'Admin'}
      />
    </div>
  );
}
```

### Using the Panel:
1. Navigate to admin dashboard
2. See pending translations count
3. Click "Pending" filter to see submissions
4. Review translation quality
5. Click "Approve" or "Reject"
6. Approved translations apply automatically

### Admin Actions (Programmatically):
```typescript
import { customTranslationService } from '@/services/CustomTranslationService';

// Approve translation
customTranslationService.approveTranslation(
  'trans_abc123',
  'admin-user-id',
  'Admin Name'
);

// Reject with reason
customTranslationService.rejectTranslation(
  'trans_xyz789',
  'Translation is grammatically incorrect'
);

// Get statistics
const stats = customTranslationService.getStats();
console.log(stats);
// {
//   totalTranslations: 45,
//   pending: 12,
//   approved: 30,
//   rejected: 3,
//   byLanguage: { en: 10, es: 20, hi: 15 },
//   byRole: { parent: 25, teacher: 15, admin: 5 }
// }
```

---

## 📊 Question Pool Validator

### Run Validation:
```typescript
import { questionPoolValidator } from '@/services/QuestionPoolValidator';

// Full report
questionPoolValidator.printReport('en');

// Get pools needing attention
const needsWork = questionPoolValidator.getPoolsNeedingAttention('en');
console.log('Pools that need more questions:', needsWork);

// Check specific pool
const result = questionPoolValidator.validateConsequenceQuestions(
  '11-13',
  'medium',
  'en'
);
console.log(result);
// {
//   gameMode: 'think-feel',
//   ageGroup: '11-13',
//   difficulty: 'medium',
//   currentCount: 18,
//   requirements: { minimum: 15, recommended: 25, optimal: 50 },
//   status: 'low',
//   message: 'LOW: 18/25 questions. Add 7 more for better experience.'
// }
```

---

## 🔍 Debugging Tips

### Question History Not Working?
```javascript
// Check if service is loaded
import { questionHistoryService } from '@/services/QuestionHistoryService';
console.log(questionHistoryService); // Should not be undefined

// Check if history is being saved
const history = questionHistoryService.getHistory('your-student-id');
console.log('History length:', history.attempts.length);

// Manual test
questionHistoryService.recordAttempt(
  'test-student',
  'test-question-1',
  'think-feel',
  'easy',
  '5-7',
  true,
  1
);
console.log('Recorded!');
```

### TTS Not Using Better Voices?
```javascript
// Check available voices
const voices = window.speechSynthesis.getVoices();
console.log('Total voices:', voices.length);
console.log('Local voices:', voices.filter(v => v.localService).length);
console.log('English voices:', voices.filter(v => v.lang.startsWith('en')));

// Test specific voice
const samantha = voices.find(v => v.name.includes('Samantha'));
if (samantha) {
  const utterance = new SpeechSynthesisUtterance('Hello from Samantha!');
  utterance.voice = samantha;
  window.speechSynthesis.speak(utterance);
} else {
  console.warn('Samantha not found! Using default voice.');
}
```

### Translations Not Applying?
```javascript
import { customTranslationService } from '@/services/CustomTranslationService';

// Check if translation exists
const approved = customTranslationService.getTranslationsForQuestion(
  'empathy-001',
  'es',
  'approved'
);
console.log('Approved ES translations:', approved);

// Apply to question object
const question = { /* your question */ };
const translated = customTranslationService.applyCustomTranslations(
  'empathy-001',
  'es',
  question
);
console.log('Translated:', translated);
```

---

## 🚀 Production Deployment

### Pre-Deployment Checklist:
```bash
# 1. Run question pool validator
npm run dev
# In browser console:
import { questionPoolValidator } from './src/services/QuestionPoolValidator';
questionPoolValidator.printReport('en');

# 2. Build production
npm run build

# 3. Test on iPhone (if possible)
# Use a real device or simulator

# 4. Check localStorage size
# In browser console:
const totalSize = Object.keys(localStorage).reduce((total, key) => {
  return total + localStorage[key].length + key.length;
}, 0);
console.log('localStorage size:', (totalSize / 1024).toFixed(2), 'KB');
# Should be < 5MB

# 5. Export all translations for backup
import { customTranslationService } from './src/services/CustomTranslationService';
const backup = customTranslationService.exportTranslations();
console.log(backup); // Copy this and save as backup.json
```

### Monitoring After Deploy:
```javascript
// Add to your analytics
import { questionHistoryService } from '@/services/QuestionHistoryService';
import { customTranslationService } from '@/services/CustomTranslationService';

// Track metrics
setInterval(() => {
  const students = questionHistoryService.getAllStudentsWithHistory();
  const pendingTranslations = customTranslationService.getPendingCount();
  
  console.log('Active students:', students.length);
  console.log('Pending translations:', pendingTranslations);
  
  // Send to analytics service
  analytics.track('system_health', {
    active_students: students.length,
    pending_translations: pendingTranslations
  });
}, 60000); // Every minute
```

---

## 📱 Testing on Mobile

### iPhone/iPad Testing:
1. Connect device to Mac
2. Open Safari on device
3. Go to your dev URL
4. Enable Web Inspector (Settings > Safari > Advanced > Web Inspector)
5. On Mac: Safari > Develop > [Your Device] > [Your Page]
6. Test TTS quality
7. Check console for errors

### Android Testing:
1. Connect device via USB
2. Enable USB Debugging
3. Chrome on desktop: chrome://inspect
4. Find your device and inspect
5. Test TTS
6. Check console

---

## 🎯 Success Criteria

### Anti-Repetition Working:
- ✅ Same question doesn't appear twice in a row
- ✅ Minimum gap enforced (5/10/20 based on age)
- ✅ Warning shows when pool < 15 questions
- ✅ localStorage shows `question_history_*` keys

### TTS Working Well:
- ✅ Voice sounds natural on iPhone
- ✅ No robotic/choppy audio
- ✅ Language matches selected language
- ✅ No crashes or stuck states

### Translations Working:
- ✅ Parent can submit translation
- ✅ Admin sees pending count
- ✅ Admin can approve/reject
- ✅ Approved translations apply automatically
- ✅ Export/import works

### Overall System Health:
- ✅ No console errors
- ✅ Build succeeds
- ✅ All features accessible
- ✅ Mobile performance good

---

**Ready to test! All systems go! 🚀**

**Last Updated:** January 26, 2026  
**Status:** Production Ready ✅
