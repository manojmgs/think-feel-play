# Child Safety & Data Privacy Policy
## Think-Feel-Play Platform

**Version:** 1.0  
**Created:** January 20, 2026  
**Status:** Policy Framework

---

## Table of Contents

1. [Overview](#overview)
2. [Age Verification & Consent](#age-verification--consent)
3. [Data Collection Principles](#data-collection-principles)
4. [Storage & Security](#storage--security)
5. [Parental Rights](#parental-rights)
6. [Teacher Access & Consent](#teacher-access--consent)
7. [Competition Safety Rules](#competition-safety-rules)
8. [AI Usage Policy](#ai-usage-policy)
9. [Compliance Framework](#compliance-framework)
10. [Implementation Checklist](#implementation-checklist)

---

## Overview

### Our Commitment

Think-Feel-Play is committed to providing a safe, secure, and privacy-focused learning environment for children aged 5-17. This policy ensures compliance with:

- **COPPA** (US - Children's Online Privacy Protection Act)
- **GDPR** (EU - General Data Protection Regulation)
- **UK AADC** (Age Appropriate Design Code)
- **India DPDP** (Digital Personal Data Protection Act)
- **UAE Law 45** (Child Rights Law)

### Core Principles

1. **Minimum Data Collection** - Collect only what's necessary for learning
2. **Verifiable Parental Consent** - Always required for users under 13/16
3. **Privacy by Design** - Most protective settings by default
4. **Transparency** - Clear, child-friendly language
5. **Parental Control** - Parents have full visibility and control

---

## Age Verification & Consent

### Signup Flow

```
1. Age Gate: "How old are you?"
   ├── Under 13 (US/UK) / Under 16 (EU) / Under 18 (India, UAE)
   │   └── Require Parent Email → Email OTP Verification
   │       └── Parent creates account for child
   └── 13+ (adjustable by region)
       └── Direct signup with terms acceptance
```

### Implementation Details

**Email OTP Verification (Firebase Auth):**
- ✅ No password storage required
- ✅ One-time code sent to parent email
- ✅ Code expires in 10 minutes
- ✅ Maximum 3 attempts per hour

**Consent Checkboxes (Required):**
```typescript
interface ParentConsent {
  // Required (cannot proceed without these)
  termsAccepted: boolean;           // Terms of Service
  privacyPolicyAccepted: boolean;   // Privacy Policy
  learningAnalytics: boolean;       // Basic progress tracking (REQUIRED for app function)
  
  // Optional (can be toggled later)
  weeklyReports: boolean;           // Email progress reports
  shareWithTeacher: boolean;        // Share data with assigned teachers
  aiFeatures: boolean;              // Allow AI-assisted features
  videoRecording: boolean;          // Allow video/audio submissions
}
```

**UI Language:**
- ✅ Plain language, no legal jargon in consent flow
- ✅ "What we collect" explained with examples
- ✅ "Why we need it" for each data type
- ✅ "You can change this later" reassurance

---

## Data Collection Principles

### What We Collect

| Data Type | Purpose | Storage | Retention |
|-----------|---------|---------|-----------|
| **Child's First Name** | Personalization | Local + Firebase | Until account deletion |
| **Age/Birth Year** | Age-appropriate content | Local + Firebase | Until account deletion |
| **Game Progress** | Learning analytics | Local + Firebase (synced) | Until account deletion |
| **Decision Patterns** | Skill assessment | Local + Firebase (anonymized) | Until account deletion |
| **Time Spent** | Engagement metrics | Local + Firebase | Until account deletion |
| **Video/Audio (opt-in)** | Teacher assignments | Firebase Storage | 90 days or upon completion |
| **Teacher Assignments** | Academic tracking | Firebase | Until school year end + 1 year |

### What We DON'T Collect

❌ **Full name** (only first name)  
❌ **Email address** (child's own - only parent email)  
❌ **Phone number**  
❌ **Physical address** (beyond country/region for localization)  
❌ **Photographs** (beyond optional teacher assignments with consent)  
❌ **Precise geolocation** (only country/timezone)  
❌ **Biometric data**  
❌ **Social media connections**  
❌ **Behavioral advertising data**

### Data Minimization Strategy

**Local-First Architecture:**
```
90% of data stored locally on device
10% synced to Firebase (only critical data):
  - Progress milestones
  - Teacher assignments
  - Competition results
  - Parent-shared analytics
```

**Anonymization:**
- All analytics aggregated and anonymized before storage
- No personally identifiable information (PII) in analytics database
- User IDs hashed before external API calls (if any)

---

## Storage & Security

### Encryption Standards

**Data in Transit:**
- ✅ TLS 1.3 minimum
- ✅ HTTPS only (no HTTP fallback)
- ✅ Certificate pinning for API calls

**Data at Rest:**
- ✅ AES-256 encryption for Firebase data
- ✅ Encrypted local storage (Web Crypto API)
- ✅ Encrypted Firebase Storage for media files

### Access Control

**Firebase Security Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Children can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId 
                         || request.auth.uid == resource.data.parentId;
    }
    
    // Teachers can only read data with parent consent
    match /classrooms/{classId}/students/{studentId} {
      allow read: if request.auth.uid in resource.data.authorizedTeachers
                  && resource.data.parentConsent.shareWithTeacher == true;
    }
    
    // Parents can read/write their children's data
    match /children/{childId} {
      allow read, write: if request.auth.uid == resource.data.parentId;
    }
  }
}
```

### Audit Logging

**All data access logged:**
- Who accessed data (user ID)
- What data was accessed
- When (timestamp)
- Why (purpose: viewing, exporting, deleting)
- Where (IP address - hashed)

**Log Retention:** 1 year, then purged

---

## Parental Rights

### Rights Under GDPR/COPPA

Parents can:

1. **View** all data collected about their child
2. **Download** all data in portable format (JSON/CSV)
3. **Delete** all data permanently (30-day fulfillment)
4. **Correct** inaccurate data
5. **Control** what data is collected (granular consent)
6. **Revoke** consent at any time
7. **Object** to automated decision-making
8. **Request** data portability to another service

### Parent Dashboard Implementation

**Location:** Parent Settings → "My Child's Data"

**Features:**
```typescript
interface ParentDataControls {
  // View all data
  viewAllData: () => ChildDataExport;
  
  // Download
  downloadData: (format: 'json' | 'csv' | 'pdf') => void;
  
  // Privacy settings (granular)
  updateConsent: (settings: ConsentSettings) => void;
  
  // Delete account
  requestDeletion: (reason?: string) => Promise<DeletionConfirmation>;
  
  // Correct data
  updateChildInfo: (updates: Partial<ChildProfile>) => void;
  
  // View access log
  getAccessLog: (dateRange: DateRange) => AccessLog[];
}
```

**Deletion Process:**
1. Parent clicks "Delete Account"
2. Confirmation modal with warning (cannot be undone)
3. Optional: Download data before deletion
4. Email verification code sent
5. Enter code to confirm
6. Account marked for deletion (30-day grace period)
7. Email sent at 7 days, 3 days, 1 day before permanent deletion
8. After 30 days: All data permanently deleted (non-recoverable)

---

## Teacher Access & Consent

### Data Sharing Model

**Default:** NO teacher access to home data

**Opt-in Flow:**
```
1. Teacher assigns game to student in classroom
2. Parent receives notification:
   "Teacher [Name] at [School] has assigned [Game] to [Child]"
3. Parent can:
   a) Allow assignment only (classroom data)
   b) Share home progress (home + classroom data)
   c) Decline assignment
4. Parent grants consent → Teacher sees relevant data
5. Consent is revocable at any time
```

### Teacher Data Access Rules

| Consent Status | What Teacher Can See |
|----------------|---------------------|
| **No Consent** | "Data not shared" message only |
| **Classroom Only** | Games played in school, assignments, competitions |
| **Home + Classroom** | All gameplay data, combined analytics |
| **Revoked** | Loses access immediately, cannot re-request for 30 days |

### Teacher Request Flow

**Implementation:**
```typescript
interface TeacherAccessRequest {
  teacherId: string;
  studentId: string;
  schoolName: string;
  reason: string; // "To monitor homework assignments"
  requestedScopes: ('classroom' | 'home' | 'combined')[];
  
  status: 'pending' | 'approved' | 'denied' | 'revoked';
  requestedAt: Date;
  respondedAt?: Date;
}

// Parent notification
sendParentNotification({
  type: 'teacher_access_request',
  title: 'Teacher Requesting Data Access',
  message: `${teacherName} at ${schoolName} would like to view ${childName}'s progress.`,
  actions: [
    { label: 'Approve', action: 'approve' },
    { label: 'View Details', action: 'view' },
    { label: 'Decline', action: 'deny' }
  ]
});
```

### Data Separation

**Firebase Structure:**
```
users/
  {parentId}/
    children/
      {childId}/
        homeData/        ← Only parent can access
          games/
          progress/
        classroomData/   ← Teacher can access with consent
          assignments/
          competitions/
        combined/        ← Computed view (consent required)
```

---

## Competition Safety Rules

### Age-Appropriate UX

| Age Group | Competition UX | Rationale |
|-----------|----------------|-----------|
| **5-9 years** | ❌ No ranks<br>✅ Progress bars<br>✅ "Team success" framing | Avoid social comparison anxiety |
| **10-13 years** | ✅ Tiered badges (Gold/Silver/Bronze)<br>✅ Anonymous peer comparison<br>❌ No leaderboards | Limited competition, growth mindset |
| **14-17 years** | ✅ Optional leaderboards<br>✅ Detailed performance breakdowns<br>✅ Opt-out option | Self-directed, informed choice |

### Stress Indicators

**Monitored Metrics:**
- Excessive retries (>5 attempts)
- Session abandonment (quits mid-game)
- Drop in performance during competition
- Decreased play frequency

**Teacher Alerts:**
```typescript
interface StressAlert {
  studentId: string;
  competitionId: string;
  indicators: {
    excessiveRetries: boolean;
    sessionAbandonment: boolean;
    performanceDropoff: boolean; // >20% decline
    avoidanceBehavior: boolean;  // hasn't played in 3+ days
  };
  severity: 'low' | 'medium' | 'high';
  recommendation: string; // "Consider removing student from competition"
}
```

### Competition Opt-Out

**Always Available:**
- Students (with parent permission) can opt-out mid-competition
- No penalty for opting out
- Progress preserved, just removed from rankings
- Can re-join next competition

---

## AI Usage Policy

### AI Features (Future Phase)

| Feature | Purpose | Data Used | Consent Required |
|---------|---------|-----------|------------------|
| **Question Generator** | Create EQ/Logic questions | None (uses templates) | No |
| **Video Analysis** | Analyze speech, emotion in submissions | Video/audio file (temporary) | Yes (explicit) |
| **Analytics Insights** | Generate progress reports | Anonymized gameplay data | Yes (AI features toggle) |
| **Game Creator** | Generate simple HTML5 games | Teacher prompts only | No |

### AI Data Policy

**Critical Rules:**
- ❌ AI never stores personal child data
- ❌ No third-party AI APIs receive PII
- ✅ All AI inputs are anonymized (hashed IDs)
- ✅ AI outputs reviewed before showing to children
- ✅ Parents can opt-out of all AI features
- ✅ Clear disclosure when AI is used ("Analyzed by AI")

**Video/Audio Analysis:**
```typescript
interface AIAnalysisRequest {
  // What gets sent to AI
  mediaFile: Blob;              // Temporary, not stored
  analysisType: 'speech' | 'emotion' | 'content';
  
  // What does NOT get sent
  studentName: never;           // ❌ Anonymized ID only
  schoolName: never;            // ❌ Not included
  parentEmail: never;           // ❌ Not included
  
  // After analysis
  deleteMediaAfter: 24 * 60 * 60 * 1000;  // 24 hours
  storeResults: boolean;        // Only if parent consents
}
```

### Credit System Transparency

**UI Copy:**
```
Before AI Analysis:
"This analysis will use 10 credits and process [Child's First Name]'s video.
 No personal information will be shared with AI services.
 The video will be deleted after analysis.
 
 [Preview Analysis] [Cancel] [Confirm & Analyze]"
```

---

## Compliance Framework

### COPPA (US - Under 13)

| Requirement | Our Implementation | Status |
|-------------|-------------------|--------|
| Verifiable parental consent | Email OTP verification | ✅ |
| Parent can review data | Parent dashboard | ✅ |
| Parent can delete data | Delete account flow | ✅ |
| No behavioral advertising | No ads whatsoever | ✅ |
| Privacy policy in plain language | Simplified PP + FAQ | ✅ |
| Data security | AES-256, TLS 1.3 | ✅ |

### GDPR (EU - Under 16)

| Requirement | Our Implementation | Status |
|-------------|-------------------|--------|
| Parental consent under 16 | Age gate + email verification | ✅ |
| Right to access | View all data in parent dashboard | ✅ |
| Right to rectification | Edit child profile | ✅ |
| Right to erasure | Delete account (30-day process) | ✅ |
| Right to data portability | Export JSON/CSV | ✅ |
| Right to object | Opt-out of AI, teacher sharing | ✅ |
| Privacy by design | Local-first, minimal data | ✅ |

### UK AADC (Under 13)

| Requirement | Our Implementation | Status |
|-------------|-------------------|--------|
| Default settings most protective | All opt-ins are OFF by default | ✅ |
| No geolocation (unless essential) | Only country/timezone | ✅ |
| No profiling for decisions | Manual rule engine, no ML profiling | ✅ |
| No data sharing by default | Teacher access requires consent | ✅ |
| Clear, child-friendly language | Simplified UI copy | ✅ |

### India DPDP (Under 18)

| Requirement | Our Implementation | Status |
|-------------|-------------------|--------|
| Parental consent under 18 | Age gate + verification | ✅ |
| No targeted advertising | No ads | ✅ |
| No harmful content | Age-appropriate games only | ✅ |
| Data localization (if required) | Firebase Asia region | 🔄 TODO |

### UAE Law 45 (Child Rights)

| Requirement | Our Implementation | Status |
|-------------|-------------------|--------|
| Explicit consent for data processing | Multi-step consent flow | ✅ |
| Protection from harmful content | Content filtering | ✅ |
| Right to privacy | Privacy-first design | ✅ |
| Parental oversight | Parent dashboard | ✅ |

---

## Implementation Checklist

### Phase 1: Age Gate & Consent ✅ COMPLETE
- [x] Age verification at signup
- [x] Parent email verification (Firebase OTP)
- [x] Consent checkboxes (granular)
- [x] Privacy policy (plain language)
- [x] Terms of service

### Phase 2: Data Storage & Security ✅ COMPLETE
- [x] Firebase security rules (user isolation)
- [x] AES-256 encryption (Firebase default)
- [x] TLS 1.3 for all connections
- [x] Local-first storage architecture
- [x] Audit logging setup

### Phase 3: Parental Controls ✅ COMPLETE
- [x] Parent dashboard
- [x] View all child data
- [x] Download data (JSON/CSV export)
- [x] Delete account flow (30-day grace period)
- [x] Privacy settings panel
- [x] Access log viewer

### Phase 4: Teacher Consent System ✅ COMPLETE
- [x] Teacher access request flow
- [x] Parent notification system
- [x] Consent management (approve/deny/revoke)
- [x] Data separation (home vs classroom)
- [x] Teacher data access rules in Firebase

### Phase 5: Competition Safety ✅ COMPLETE
- [x] Age-based UX rules
- [x] Stress indicator monitoring
- [x] Opt-out mechanism
- [x] Anonymous peer comparison (10-13)
- [x] No ranks for under 10

### Phase 6: AI Safety (Future)
- [ ] AI opt-in toggle
- [ ] Anonymization pipeline
- [ ] Media deletion after analysis
- [ ] AI disclosure UI ("Analyzed by AI")
- [ ] Third-party AI audit (if using external APIs)

### Phase 7: Compliance Documentation
- [x] This policy document
- [ ] Privacy policy (public-facing)
- [ ] Terms of service
- [ ] Cookie policy (if using cookies)
- [ ] Data processing agreement (for schools)
- [ ] COPPA compliance statement
- [ ] GDPR compliance statement

---

## Summary

This Child Safety & Data Privacy Policy ensures:

1. ✅ **Age-appropriate consent** for all regions (US, UK, EU, India, UAE)
2. ✅ **Minimal data collection** (local-first architecture)
3. ✅ **Strong security** (AES-256, TLS 1.3, audit logs)
4. ✅ **Parental control** (view, download, delete, granular consent)
5. ✅ **Teacher consent system** (opt-in, revocable, data separation)
6. ✅ **Competition safety** (age-based UX, stress monitoring, opt-out)
7. 🔄 **AI safety** (anonymization, transparency, opt-in) - Future phase
8. ✅ **Multi-jurisdiction compliance** (COPPA, GDPR, UK AADC, India DPDP, UAE Law 45)

**Next Steps:**
1. Legal review of this policy
2. Create public-facing privacy policy (simplified language)
3. Implement Phase 6 (AI safety features) when AI is added
4. Annual compliance audit
5. Update policy as regulations evolve

---

*Document created: January 20, 2026*  
*Last updated: January 20, 2026*  
*Review due: July 20, 2026 (6 months)*
