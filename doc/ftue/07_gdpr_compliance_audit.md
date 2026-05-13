# GDPR & COPPA Compliance Audit
**Source:** `05_COMPLIANCE_AUDIT.md` | **Date:** 2026-05-07

---

## COPPA Requirements vs Implementation

| Requirement | Status | Evidence |
|---|---|---|
| Verifiable parental consent BEFORE child data collected | ✅ Partial | `parent-verification` step precedes `age`/`avatar` |
| No child data collection without parental consent | ⚠️ Gap | Language selection happens BEFORE parent verification |
| Clear, plain-language privacy policy | ✅ | `PrivacyPolicy` component shown after parent verification |
| Ability to review and delete child data | ✅ | Parent dashboard has data management |
| Cannot condition participation on data collection | ✅ | Demo mode works without any data collection |
| No child email collected under 13 | ✅ | Demo uses synthetic email. Real child profiles have no email field. |

---

## GDPR Requirements vs Implementation

| Requirement | Status | Evidence |
|---|---|---|
| Consent must be freely given | ✅ | `ConsentCheckboxes` has individual checkboxes |
| Right to withdraw | ✅ | Parent dashboard |
| Privacy by design | ✅ | Demo mode collects zero PII |
| Age-appropriate privacy info | ✅ | Privacy policy component |
| Granular consent | ✅ | `ConsentSettings` has individual flags |
| Consent version tracked | ❌ | No `consentVersion` field captured |
| Locale recorded at consent | ❌ | Language of consent not stored |
| Cloud sync blocked until analytics consent | ❌ | Not implemented |

---

## Layered Consent Model (Required)

```
Layer 1 — Essential (required — cannot proceed without)
  "We store your child's thinking progress to personalise their sessions."
  → FTUE blocked if not given

Layer 2 — Analytics (optional toggle — OFF by default)
  "Help us improve — share anonymous session patterns."
  → Cloud sync blocked if not given

Layer 3 — AI Insights (explicit opt-in — OFF by default)
  "Enable AI-generated insights in your parent dashboard."
  → AI features hidden until enabled
  → Never enabled for children under 8 without explicit parent flag
```

---

## Critical Finding: Consent Not Durably Persisted Before Play

In `FTUEFlow.handleTutorialComplete`, consent is saved via `ApiClient.parent.saveConsent()`. If this API call fails:
1. A toast appears: "We couldn't save your consent right now"
2. The child can still access the game

**This means a child can play the game with no durable proof that consent was received.**

For EU/COPPA audit purposes this is a significant risk.

### Fix

```typescript
// BEFORE calling onComplete(), always write consent to IndexedDB:
try {
  await consentStore.save({
    ...finalState.consentSettings,
    consentAcceptedAt: new Date().toISOString(),
    consentVersion: CURRENT_CONSENT_VERSION,
    locale: finalState.language,
  });
} catch (err) {
  // If local write fails, block completion — storage is unavailable
  toast({ title: 'Storage unavailable', description: 'Check browser settings.', variant: 'destructive' });
  return; // BLOCK
}
// Only after durable write:
onComplete(finalState);
```

---

## Language Selection Before Consent — Tension

**Current FTUE order:** `splash → language → role → parent-verification → consent`

Language is collected before consent. Strictly, under COPPA, any data collection (even functional preferences) from a child should follow parental consent.

**Counter-argument (GDPR Article 12):** Showing a privacy policy before the user selects their language means they cannot understand it. Current order is arguably more GDPR-compliant.

**Recommended resolution:** Collect language selection as device-preference inference (from `navigator.language`) rather than explicit user input, avoiding the data collection question entirely. Explicit language choice shown after consent.

---

## Demo Mode — Data Safety

| Data | Stored Where | PII? | COPPA Risk |
|---|---|---|---|
| Role selection (kid/parent/teacher) | `demo:kid` localStorage | No | Safe |
| Age (numeric) | `demo:kid` localStorage | No | Safe |
| Session answers | `demo:kid` localStorage | No | Safe |
| Name (entered by user) | `demo:kid` localStorage | Pseudonym only | Low — device-local only |

✅ Demo mode collects zero cloud PII. All identity data is either synthetic or device-local with 7-day TTL.

⚠️ `pequemente_demo_verified` flag is misleading — implies email verification. Rename to `pequemente_demo_consent_bypassed`.

---

## Duplicate Consent Storage Problem

Consent is stored in two places:
1. `FTUEState.consentSettings` (FTUE draft — temporary, cleared after completion)
2. `localStorage('pequemente_parent_consent')` (written directly by `ConsentCheckboxes`)

These can drift if a user goes back and changes consent after `ConsentCheckboxes` has already written to localStorage.

**Fix:** Remove direct localStorage write from `ConsentCheckboxes`. Single authority: `FTUEState.consentSettings` → `FTUEPage.handleComplete` → `consentStore`.

---

## Parent PIN Storage

Parent PIN is stored in localStorage by `parentPinService.setParentPin(pin)`. This means it is visible in browser DevTools.

- Demo users bypass PIN check entirely (by design — demo has no real data to protect)
- Add explicit comment in `PlayerProfile.tsx` documenting the bypass as intentional

**Verify:** PIN is hashed before localStorage write. If not, hash it (bcrypt or SHA-256 minimum).

---

## Action Items

| Priority | Action | File | LOC |
|---|---|---|---|
| P1 | Block FTUE completion if consent not persisted to IndexedDB | `FTUEFlow.tsx`, `FTUEPage.tsx` | ~15 |
| P1 | Add `consentVersion` and `locale` to consent record | `FTUEFlow.tsx`, `consentStore` | ~5 |
| P2 | Rename `demo_verified` → `demo_consent_bypassed` | `GuestDemoFlow.tsx`, `AuthContext.tsx` | ~5 |
| P2 | Remove duplicate consent write from `ConsentCheckboxes` | `ConsentCheckboxes.tsx` | ~5 |
| P2 | Block cloud sync until analytics consent given | `SyncQueue`, `FTUEPage` | ~15 |
| P3 | Verify PIN is hashed before localStorage write | `parentPinService.ts` | Audit |
| P3 | Add comment documenting demo PIN bypass as intentional | `PlayerProfile.tsx` | ~2 |
