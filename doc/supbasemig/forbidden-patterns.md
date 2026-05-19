# Forbidden Patterns
**These patterns are banned. Any PR containing them is rejected.**

---

## 🔴 P0 — Will Break Production

### 1. Mutating `meta.role` for view tracking
```typescript
// ❌ THIS IS THE P0 BUG ROOT CAUSE — NEVER DO THIS
const meta = JSON.parse(raw);
meta.role = 'parent';
localStorage.setItem('pequemente_demo_metadata', JSON.stringify(meta));

// ✅ Track view separately
meta.currentView = 'parent'; // safe — does not affect routing
```

### 2. Navigating to `/parent` without checking demo context
```typescript
// ❌ Causes wrong redirect for demo users
navigate('/parent');

// ✅ Always check context
if (isDemoSession()) {
  navigate('/ftue?reentry=demo');
} else {
  navigate('/parent');
}
```

### 3. Using `service_role` key in browser code
```typescript
// ❌ Exposes admin key — catastrophic security breach
const supabase = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY);
// In a React component or any browser-side code

// ✅ service_role only in Express/Edge Functions
// Browser always uses anon key + RLS
```

### 4. Duplicate function implementations
```typescript
// ❌ Two copies of getDemoSessionRoute exist — only one gets patched
// In FTUE.tsx (local copy — DELETED in Sprint 0):
function getDemoSessionRoute() { ... }

// ✅ Always import from the single source
import { getDemoSessionRoute } from '../components/ftue/ftueState';
```

### 5. Bypassing SessionEngine in demo mode
```typescript
// ❌ Serves static questions — clinically incorrect demo
const question = DEMO_QUESTIONS[Math.floor(Math.random() * DEMO_QUESTIONS.length)];

// ✅ Always use real engine
const demoSession = SessionEngine.create({ ... });
const delivery = await demoSession.nextQuestion();
```

---

## 🟠 P1 — Will Cause Data Loss or Security Issues

### 6. Writing demo data only to React state
```typescript
// ❌ Evaporates on refresh — user loses their demo history
const [demoSession, setDemoSession] = useState({ answers: [] });

// ✅ Write to localStorage immediately on every answer
localStorage.setItem('demo:kid', JSON.stringify(updatedSession));
await demoStore.save(updatedSession); // IndexedDB backup
```

### 7. Blocking completion when consent IndexedDB write fails silently
```typescript
// ❌ Child can play without durable consent record
try {
  await consentStore.save(consent);
} catch {
  // ignore — continue anyway
}
onComplete(state);

// ✅ Block if consent cannot be persisted
try {
  await consentStore.save(consent);
} catch (err) {
  toast({ title: 'Storage unavailable', variant: 'destructive' });
  return; // BLOCK — do not proceed
}
onComplete(state);
```

### 8. Cloud sync before analytics consent (EU users)
```typescript
// ❌ GDPR violation for EU users
await supabase.from('session_answers').insert(answer);

// ✅ Check consent before any cloud write
if (await hasConsent('analytics')) {
  syncQueue.enqueue({ type: 'SESSION_ANSWER', payload: answer });
} else {
  // Store locally only — do not enqueue cloud write
  await localSessionStore.save(answer);
}
```

### 9. Teacher reading free_play data without consent check
```typescript
// ❌ Bypasses parent consent
const { data } = await supabase
  .from('session_answers')
  .select('*')
  .eq('child_profile_id', studentId);
// Returns ALL contexts including free_play

// ✅ Let RLS handle it (class context only unless consent)
// RLS policy on session_answers enforces share_full_history
// No application-level filter needed — DB enforces it
```

---

## 🟡 P2 — Will Cause Bugs or GDPR Issues

### 10. Using `role` for feature gating
```typescript
// ❌ Role is behavioural — not a plan gate
if (user.role === 'premiumPlayer') { showAIInsights(); }
// premiumPlayer was deleted anyway

// ✅ subscriptionStatus is the plan gate
if (user.subscriptionStatus === 'active' && user.aiInsightsEnabled) {
  showAIInsights();
}
```

### 11. Direct localStorage access for demo metadata
```typescript
// ❌ 8+ locations doing this creates maintenance debt
const raw = localStorage.getItem('pequemente_demo_metadata');
const meta = JSON.parse(raw);

// ✅ Always use the centralised accessor
import { readDemoSessionMetadata } from '../components/ftue/ftueState';
const meta = readDemoSessionMetadata(); // includes validation
```

### 12. Silent catch blocks
```typescript
// ❌ Hides errors — impossible to debug
} catch { /* ignore */ }
} catch (e) {}

// ✅ Minimum: warn. Critical paths: error + toast + return
} catch (err) {
  console.warn('[FTUEFlow] localStorage write failed:', err);
}
```

### 13. Bloom level without age check
```typescript
// ❌ Serves CREATE to a 7-year-old
const question = getQuestionByBloom('CREATE');

// ✅ Always gate
if (!isBloomAllowedForAge(bloomLevel, child.ageGroup)) {
  throw new Error(`${bloomLevel} not allowed for ${child.ageGroup}`);
}
```

### 14. Collecting child email under 13
```typescript
// ❌ COPPA violation
<input type="email" name="childEmail" />

// ✅ Child profiles have no email field — ever
// Parent's email is on the parent UserProfile
// Child profile: nickname, age, avatar only
```

### 15. Shame language in UI
```typescript
// ❌ Banned — causes anxiety, kills engagement
"Wrong!"
"Try again!"
"You failed"
"Incorrect"
"That's not right"

// ✅ Consequence-based, identity-safe
"The bridge wasn't strong enough this time"
"Bear tried something different — want to see what happened?"
"Let's look at this another way"
```

### 16. Multiple choice for game questions
```typescript
// ❌ Violates Commandment 1
<RadioGroup>
  <RadioGroupItem value="a" label="Share the toy" />
  <RadioGroupItem value="b" label="Keep the toy" />
</RadioGroup>

// ✅ Consequence-based choice component
<ChoiceCard
  action="Share the toy"
  consequence={{ immediate: "Maya smiled", situationChange: 'improves' }}
  onSelect={handleChoice}
/>
```

### 17. Extrinsic rewards
```typescript
// ❌ Violates Commandment 3
score += 100;
<Badge text="EQ Master" />
xp += 50;
showConfetti("Great job! You got it right!");

// ✅ Identity and consequence language
"You're thinking like a Connector"
"That choice made things better for everyone"
```

### 18. Leaderboard for ages under 11
```typescript
// ❌ Violates Commandment 6
<Leaderboard data={classRankings} /> // for any child age group

// ✅ Self-comparison only
<GrowthChart data={childHistory} compareToSelf={true} />
```

---

## Dead Code — Do Not Recreate

These were deleted. Do not add them back.

```typescript
// ❌ Deleted enums — do not recreate
enum AuthUserType { ... }       // deleted — duplicated AuthRole
AuthRole.Anonymous              // deleted — use DemoKid/DemoParent/DemoTeacher
AuthRole.FreePlayer             // deleted — use subscriptionStatus: 'free'
AuthRole.PremiumPlayer          // deleted — use subscriptionStatus: 'active'
AuthRole.Admin                  // deleted — merged into SystemAdmin
AuthRole.ParentAdmin            // deleted — merged into Parent
AuthRole.CollegeAdmin           // deleted — renamed to OrgAdmin

// ❌ Dead localStorage keys — do not write to these
'pequemente_demo_continue_to_modes'   // no reader exists
'pequemente_demo_local_only'          // no reader exists (sessionStorage)
'pequemente_ftue_required'            // no writer exists
'pequemente_ftue_profile_created_v3'  // no writer exists

// ❌ Dead FTUE step types — do not add to FTUEStep union
'age-gate'       // removed from UI
'create-profile' // removed from UI

// ❌ Deleted files
FTUEGuard.tsx    // empty file, fully deleted
```
