# Role System
**Status:** ✅ Sprint 1 Implemented — 2026-05-10 | **Owner:** Co-Founder Team

> **AuthRole enum updated in `apps/web/src/contexts/AuthCore.ts`.**
> New roles: DemoKid, DemoParent, DemoTeacher, Child, SchoolAdmin, OrgAdmin, SystemAdmin.
> Old roles deprecated (kept as aliases). `UserProfile.roles[]` added. `AuthUserType` deprecated.

---

## Role Registry

| Role | Layer | Auth Model | Description |
|---|---|---|---|
| `DemoKid` | Demo | localStorage only | Local session. 3 real questions. No Firebase. 7-day TTL. |
| `DemoParent` | Demo | localStorage only | Synthetic dashboard + real DemoKid data if run. No Firebase. |
| `DemoTeacher` | Demo | localStorage only | Synthetic class heatmap. No Firebase. Converts to Teacher. |
| `Child` | Learner | Sub-profile (Parent owns) | Always owned by Parent or Teacher. Never standalone Firebase auth. |
| `Parent` | Family | Firebase Auth | Manages own children. Full family rights. Billing owner for family plan. |
| `Teacher` | Education | Firebase Auth | Manages classes. Can add Parent role at +€10/yr for own children. |
| `SchoolAdmin` | School | Firebase Auth | Manages teachers + classes in one school. Can grant staff parent benefit. |
| `OrgAdmin` | Organisation | Firebase Auth | Manages multiple schools. Org billing. No impersonation. |
| `SystemAdmin` | Platform | Firebase Auth + MFA required | Co-founders + trusted team only. Full access. Impersonation. Audit logged. |

---

## TypeScript Implementation

> **BREAKING CHANGE:** Replace the existing `AuthRole` enum. Remove `AuthUserType` entirely — it duplicated role data. Use `subscriptionStatus` for plan gating, never a role.

```typescript
export enum AuthRole {
  // ── Demo layer — localStorage only, no Firebase ──────────────────
  DemoKid     = 'demoKid',
  DemoParent  = 'demoParent',
  DemoTeacher = 'demoTeacher',

  // ── Learner layer ─────────────────────────────────────────────────
  /** Always a sub-profile. Never has its own Firebase Auth account. */
  Child       = 'child',

  // ── Consumer layer ────────────────────────────────────────────────
  /** Manages own family. Billing owner. Can hold Teacher role simultaneously. */
  Parent      = 'parent',

  // ── Education layer ───────────────────────────────────────────────
  /** Manages classes. No billing. Can hold Parent role simultaneously. */
  Teacher     = 'teacher',
  /** Manages teachers + classes in one school. */
  SchoolAdmin = 'schoolAdmin',

  // ── Organisation layer ────────────────────────────────────────────
  /** Manages multiple schools. Org-level billing. */
  OrgAdmin    = 'orgAdmin',

  // ── Platform layer — INTERNAL ONLY ───────────────────────────────
  /** Co-founders + trusted team. MFA required. Every action audit-logged. */
  SystemAdmin = 'systemAdmin',
}

// ── Removed roles (DO NOT RECREATE) ─────────────────────────────────
// ❌ Anonymous    → replaced by DemoKid / DemoParent / DemoTeacher
// ❌ FreePlayer   → replaced by subscriptionStatus: 'free'
// ❌ PremiumPlayer → replaced by subscriptionStatus: 'active'
// ❌ Admin        → merged into SystemAdmin
// ❌ ParentAdmin  → merged into Parent (all parents have full family rights)
// ❌ TeacherAdmin → merged into Teacher + SchoolAdmin separation
// ❌ CollegeAdmin → renamed to OrgAdmin

export enum AuthSubscriptionStatus {
  Active   = 'active',
  Trial    = 'trial',
  Free     = 'free',
  Expired  = 'expired',
}

export enum AuthSubscriptionPlan {
  Free        = 'free',
  Parent      = 'parent',         // €25/year
  FamilyPlus  = 'familyPlus',     // €40/year
  Teacher     = 'teacher',        // €60/year
  EducatorPlus = 'educatorPlus',  // €70/year (teacher + parent bundle)
  School      = 'school',         // €5/student/year
  Org         = 'org',            // custom
}

export type UserRole = `${AuthRole}`;
export type SubscriptionStatus = `${AuthSubscriptionStatus}`;
export type SubscriptionPlan = `${AuthSubscriptionPlan}`;

export interface UserProfile {
  id: string;
  firebaseUid?: string;

  // Identity
  email?: string;
  emailOrPhone?: string;
  displayName?: string | null;
  photoURL?: string | null;

  // Role — role array supports Teacher + Parent on one account
  roles: UserRole[];
  /** Active mode when multiple roles present. UI switches dashboard accordingly. */
  activeRole?: UserRole;

  // Subscription — separate from role, never use role for plan gating
  subscriptionStatus: SubscriptionStatus;
  subscriptionPlan: SubscriptionPlan;
  billingInterval?: 'month' | 'year';
  trialStartedAt?: string | null;
  trialEndsAt?: string | null;
  subscriptionExpiresAt?: string | null;

  // Relationships
  /** Set if role includes 'child'. Points to owning Parent or Teacher workspace. */
  ownedByProfileId?: string;
  /** Set if role includes 'teacher' or 'schoolAdmin'. */
  workspaceId?: string;
  /** Set if role includes 'schoolAdmin' or 'orgAdmin'. */
  orgId?: string;

  // Locale / Region
  countryCode?: string;
  preferredLanguage?: 'en' | 'es' | 'hi' | 'ar' | 'de';

  // Platform flags
  /** Derived: age < 18 anywhere, or jurisdiction-specific minor definition. Governs COPPA rules. */
  isMinor: boolean;
  /** Parent must explicitly opt in. False by default for all child-related accounts. */
  aiInsightsEnabled: boolean;

  createdAt: string;
  updatedAt: string;
}
```

---

## Multi-Role Support (Teacher + Parent)

A user who is both a Teacher and a Parent holds `roles: ['teacher', 'parent']`.

On login, a **mode switcher** is presented. The active mode governs which dashboard renders. The upsell for Parent add-on surfaces **only in parent mode**, never during teacher FTUE.

| Scenario | roles[] | Billing |
|---|---|---|
| Independent teacher, no children | `['teacher']` | €60/year teacher plan |
| Independent teacher + own children | `['teacher', 'parent']` | €60 teacher + €10 parent add-on = **€70/year** |
| School-employed teacher, no children | `['teacher']` | School pays. Teacher pays €0. |
| School-employed teacher + own children (school covers) | `['teacher', 'parent']` | School covers teacher. +€10/teacher on school invoice. |
| School-employed teacher + own children (school doesn't cover) | `['teacher', 'parent']` | School covers teacher. €20/year personal (loyalty rate). |
| Parent only | `['parent']` | €25/year Premium or free tier |

---

## SystemAdmin Rules

- **MFA required** on every login. No exceptions.
- Every action written to `AuditLog` with `{ adminId, action, targetId, timestamp }`.
- SystemAdmin accounts must **never be shared**. One account per person.
- Impersonation creates a separate session. Impersonation banner always visible.
- No SystemAdmin account for customers — ever.

---

## Removed Enums

```typescript
// ❌ DELETE THIS — AuthUserType is removed
// export enum AuthUserType { ... }
// It duplicated AuthRole. Role is the single source of truth.
```
