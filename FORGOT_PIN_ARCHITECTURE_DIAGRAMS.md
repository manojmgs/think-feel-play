# Forgot PIN - Architecture & Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (React)                     │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────────┐                                    │
│  │  FTUE Component  │                                    │
│  │                  │                                    │
│  │ ParentPinSetup   │                                    │
│  │ ├─ PIN Input     │                                    │
│  │ └─ Security QA   │                                    │
│  └────────┬─────────┘                                    │
│           │                                               │
│           │ calls                                         │
│           ▼                                               │
│  ┌──────────────────────────────┐                        │
│  │ parentPinService.ts          │                        │
│  │ ──────────────────────────── │                        │
│  │ • setParentPin()             │                        │
│  │ • setSecurityQuestions()     │                        │
│  │ • verifySecurityAnswers()    │                        │
│  │ • recordRecoveryAttempt()    │                        │
│  │ • resetParentPin()           │                        │
│  │ • canAttemptRecovery()       │                        │
│  └──────────┬───────────────────┘                        │
│             │                                             │
│             │ reads/writes                                │
│             ▼                                             │
│  ┌──────────────────────────────┐                        │
│  │   localStorage               │                        │
│  │ ──────────────────────────── │                        │
│  │ pequemente_parent_pin_v1      │                        │
│  │ pequemente_parent_security_qa │                        │
│  │ pequemente_pin_recovery_..    │                        │
│  └──────────────────────────────┘                        │
│                                                           │
│  ┌──────────────────┐                                    │
│  │  Access Component│                                    │
│  │                  │                                    │
│  │ ParentPinPrompt  │                                    │
│  │ ├─ PIN Input     │                                    │
│  │ └─ Forgot Link   │                                    │
│  │    └─ Recovery   │                                    │
│  │      Dialog      │                                    │
│  └────────────────────────────┘                          │
│                                                           │
└─────────────────────────────────────────────────────────┘

Future: Cloud Sync
┌─────────────────────────────────────────────────────────┐
│              Backend (Node.js/Firebase)                  │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  POST /api/v1/users/forgot-pin-email                    │
│  POST /api/v1/users/verify-recovery-link                │
│  POST /api/v1/users/reset-pin                           │
│                                                           │
│  Firestore: users/{uid}                                  │
│  └─ parentPinHashV1 (future cloud sync)                 │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## User Flow: FTUE Setup

```
┌──────────────────────────────────────────────────────┐
│              Parent Completes FTUE                   │
└───────────────────┬──────────────────────────────────┘
                    │
                    ▼
        ┌───────────────────────────┐
        │  Select Role: Parent?     │
        └───────────┬───────────────┘
                    │
                    ▼
        ┌───────────────────────────┐
        │  ParentPinSetup Loaded    │
        └───────────┬───────────────┘
                    │
      ┌─────────────┴──────────────┐
      │                             │
      ▼                             ▼
  ┌─────────────┐         ┌──────────────────┐
  │ Step 1:     │         │ Current State:   │
  │ Enter PIN   │         │ step = 'pin'     │
  │ Confirm PIN │         │                  │
  │             │         │ UI shows:        │
  │ [4 digits]  │         │ • PIN field      │
  │ [4 digits]  │         │ • Confirm field  │
  │             │         │ • Next button    │
  │ Validate:   │         │ • Tips           │
  │ ✓ 4 digits  │         └──────────────────┘
  │ ✓ Match     │
  │ ✓ Not weak  │
  │             │
  │ [Next]      │
  └─────┬───────┘
        │
        │ onClick="submitPin()"
        │
        ▼
  localStorage updated:
  pequemente_parent_pin_v1 = {
    version: 1,
    pin: "1234",
    updatedAtIso: "2026-02-09T...",
    createdAtIso: "2026-02-09T..."
  }
        │
        ▼
  ┌──────────────────────────────────┐
  │ Step 2:                          │
  │ Security Questions               │
  │                                  │
  │ current State:                   │
  │ step = 'security-questions'      │
  │                                  │
  │ UI shows:                        │
  │ • Question 1: [Your Pet's Name?] │
  │   [Text Input]                   │
  │                                  │
  │ • Question 2: [City Born?]       │
  │   [Text Input]                   │
  │                                  │
  │ • [Back] [Complete Setup]        │
  │                                  │
  │ onClick="submitSecurityQA()"     │
  └───────────┬──────────────────────┘
              │
              │ Hash answers with SHA-256
              │
              ▼
  localStorage updated:
  pequemente_parent_security_qa_v1 = {
    version: 1,
    questions: [
      {
        question: "What is your pet's name?",
        answerHash: "sha256(fluffy)"
      },
      {
        question: "What city were you born in?",
        answerHash: "sha256(new york)"
      }
    ],
    createdAtIso: "2026-02-09T..."
  }
              │
              ▼
        ┌──────────────────┐
        │  ✅ Setup       │
        │   Complete!     │
        │                 │
        │ onComplete(pin) │
        │ → Next FTUE     │
        └──────────────────┘
```

---

## User Flow: Access Gate

```
┌────────────────────────────────────────────────┐
│    Parent Opens Parent Portal                  │
│    Triggers: ParentPinPromptDialog opens       │
└────────────────┬───────────────────────────────┘
                 │
                 ▼
        ┌────────────────────────┐
        │  Lock Icon             │
        │  "Parent PIN"          │
        │  "Enter your PIN..."   │
        │                        │
        │  [PIN Input Field]     │
        │  [________]            │
        │                        │
        │ 👇 "Forgot PIN?"      │
        │                        │
        │  [Cancel] [Continue]   │
        └────────┬───────────────┘
                 │
        ┌────────┴──────────┐
        │                   │
  User enters PIN       User forgot PIN
        │                   │
        ▼                   ▼
  verifyParentPin()   setShowForgotPin(true)
        │                   │
    ┌───┴────┐              ▼
    │         │      ForgotPinDialog opens
   ✅ Match   ❌ No
    │        │
    ▼        ▼
 Grant   Error Toast
 Access  [Try Again]
```

---

## User Flow: Forgot PIN Recovery

```
┌───────────────────────────────────────┐
│  ForgotPinDialog Opens                │
│  Current Step: 'method-select'        │
│                                       │
│  🛡️ Forgot PIN?                      │
│  "Choose recovery method"             │
│                                       │
│  ┌──────────────────────────────┐   │
│  │ [🛡️ Security Questions]       │   │
│  │  "Answer your questions"      │   │
│  │                               │   │
│  │ [📧 Email Recovery]           │   │
│  │  "Verify via email"           │   │
│  └──────────────────────────────┘   │
│                                       │
│  Remaining attempts: 3/3              │
└───────────────┬───────────────────────┘
                │
      ┌─────────┴──────────┐
      │                    │
      ▼                    ▼
┌──────────────────┐  ┌────────────────────┐
│ SECURITY QUESTIONS│  │ EMAIL RECOVERY    │
│                  │  │                    │
│ Step:            │  │ Step: 'email'      │
│ 'security-qa'    │  │                    │
│                  │  │ 📧 Email Recovery  │
│ Question 1:      │  │ "Enter your email" │
│ [Your pet name?] │  │                    │
│ [____________]   │  │ [your@email.com]   │
│                  │  │                    │
│ Question 2:      │  │ ℹ️ We'll send a   │
│ [City born?]     │  │ verification link  │
│ [____________]   │  │                    │
│                  │  │ [← Back]           │
│ [← Back]         │  │ [Send Recovery]    │
│ [Verify Answers] │  │ [Link]             │
└────────┬─────────┘  └────────┬───────────┘
         │                     │
         │ onClick=            │ onClick=
         │ handleSecurityQA()  │ handleEmailSubmit()
         │                     │
         ▼                     ▼
   Verify answers         Send email
   with hash compare  (Backend endpoint)
         │                     │
    ┌────┴────┐           ┌────┴────┐
   ✅ Match  ❌ No        ✅ Sent   ❌ Failed
    │         │            │        │
    │         │            │        │
    └─────┬───┘            └─┬──────┘
          │                  │
          ▼                  ▼
    Step: 'reset-pin'   Error Toast
    User sets new PIN   Record attempt
          │             (count down)
          │
          ▼
┌──────────────────────┐
│  Step: 'reset-pin'   │
│                      │
│ 🔒 Set New PIN       │
│ "Choose 4-digit PIN" │
│                      │
│ New PIN:             │
│ [____]               │
│                      │
│ Confirm PIN:         │
│ [____]               │
│                      │
│ ⚠️ Don't use:        │
│ 0000, 1111, etc.     │
│                      │
│ [← Back]             │
│ [Confirm New PIN]    │
└────────┬─────────────┘
         │
         │ onClick=handleResetPin()
         │ resetParentPin(newPin)
         │
         ▼
    localStorage updated:
    pequemente_parent_pin_v1 = {
      ...
      pin: "5678",
      updatedAtIso: "2026-02-09T..."
    }
         │
         ▼
    Step: 'success'
    recordRecoveryAttempt('security_qa', true)
         │
         ▼
┌──────────────────────────┐
│  ✅ PIN Reset Success!   │
│  "Your PIN has been     │
│   updated. You can now  │
│   use your new PIN."    │
│                         │
│  ⏳ Redirecting...      │
└────────┬────────────────┘
         │
         │ setTimeout(2000)
         │ onRecovered(newPin)
         │ handleClose()
         │
         ▼
    Parent Portal
    Accessible with
    new PIN: 5678
```

---

## Data Structure

### PIN Record (localStorage)
```
pequemente_parent_pin_v1: {
  version: 1,
  pin: "1234",
  updatedAtIso: "2026-02-09T10:30:00Z",
  createdAtIso: "2026-02-09T10:00:00Z"
}
```

### Security Questions (localStorage)
```
pequemente_parent_security_qa_v1: {
  version: 1,
  questions: [
    {
      question: "What is your pet's name?",
      answerHash: "a1b2c3d4e5f6..."  // SHA-256 of "fluffy"
    },
    {
      question: "What city were you born in?",
      answerHash: "f6e5d4c3b2a1..."  // SHA-256 of "new york"
    }
  ],
  createdAtIso: "2026-02-09T10:01:00Z"
}
```

### Recovery Attempts (localStorage)
```
pequemente_pin_recovery_attempts_v1: [
  {
    timestamp: 1707473400000,
    method: "security_qa",
    success: false
  },
  {
    timestamp: 1707473500000,
    method: "email",
    success: false
  },
  {
    timestamp: 1707473600000,
    method: "security_qa",
    success: true
  }
]
```

---

## Rate Limiting Logic

```
                    Now: 1707473600000
                           │
    ┌──────────────────────┴──────────────────────┐
    │                                              │
    │  24 hours ago: 1707387200000                │
    │                                              │
    ├─────────────────────────────────────────────┤
    │                                              │
    │  [Attempt 1] ──────── [Attempt 2]           │
    │  11:00 AM             12:30 PM              │
    │  security_qa ✅        email ❌             │
    │                                              │
    │ [Attempt 3] ─────── [New Attempt?]         │
    │  2:00 PM              Now (4:00 PM)         │
    │ email ❌              ✅ ALLOWED             │
    │                                              │
    │ Remaining: 1 attempt today                  │
    │ Max: 3 per 24 hours per method              │
    │                                              │
    └─────────────────────────────────────────────┘

Filter logic:
  recentAttempts = attempts.filter(a => 
    a.timestamp > now - 24h &&
    a.method === currentMethod
  )
  
  canRecover = recentAttempts.length < 3
```

---

## Component Tree

```
App
└── ParentPortal (or relevant page)
    └── ParentPinPromptDialog
        ├── Input: PIN
        ├── Link: "Forgot PIN?"
        ├── Button: Cancel
        ├── Button: Continue
        │
        └── ForgotPinDialog
            ├── Step 1: Method Selection
            │   ├── Button: Security Questions
            │   └── Button: Email Recovery
            │
            ├── Step 2a: Security Questions
            │   ├── Input: Answer 1
            │   ├── Input: Answer 2
            │   └── Button: Verify Answers
            │
            ├── Step 2b: Email Recovery
            │   ├── Input: Email
            │   └── Button: Send Recovery Link
            │
            ├── Step 3: Reset PIN
            │   ├── Input: New PIN
            │   ├── Input: Confirm PIN
            │   └── Button: Confirm New PIN
            │
            └── Step 4: Success
                ├── Icon: CheckCircle
                ├── Message: "PIN Reset Successfully"
                └── Auto-redirect (2s)

FTUE
└── ParentPinSetup
    ├── Step 1: PIN Setup
    │   ├── Input: PIN
    │   ├── Input: Confirm PIN
    │   └── Button: Next
    │
    └── Step 2: Security Questions
        ├── Input: Answer 1
        ├── Input: Answer 2
        └── Button: Complete Setup
```

---

## State Management

### ForgotPinDialog State
```typescript
step: 'method-select' | 'security-qa' | 'email' | 'reset-pin' | 'success'
selectedMethod: 'security_qa' | 'email' | null
answers: string[]
email: string
newPin: string
confirmPin: string
isLoading: boolean
```

### ParentPinPromptDialog State
```typescript
pin: string
showForgotPin: boolean
```

### ParentPinSetup State
```typescript
step: 'pin' | 'security-questions'
pin: string
confirm: string
securityQA: { question: string, answer: string }[]
isSaving: boolean
```

---

## Integration Points

```
├── FTUE Flow
│   └── ParentPinSetup
│       └── Calls: setParentPin(), setSecurityQuestions()
│       └── Stores: localStorage keys
│
├── Access Gate
│   └── ParentPinPromptDialog
│       ├── Calls: isParentPinSet(), verifyParentPin()
│       └── Integrates: ForgotPinDialog
│
└── Recovery Flow
    └── ForgotPinDialog
        ├── Calls: getSecurityQuestions(), verifySecurityAnswers()
        ├── Calls: canAttemptRecovery(), recordRecoveryAttempt()
        ├── Calls: resetParentPin()
        └── Stores: Updated localStorage PIN
```

---

**Diagram Complete - Ready for Implementation & Testing** ✅

