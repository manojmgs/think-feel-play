# Think-Feel-Play: Administrator & Developer Documentation

## System Overview
Think-Feel-Play is a React-based educational platform utilizing Firebase for backend services. This document guides administrators and developers through the system's management features, including the new **Phase 7: Payment & Monetization** modules.

## Role-Based Access Control (RBAC) & Monetization

The system defines distinct user roles with cascading permissions. 

**Access Hierarchy:** `Active Subscription` > `Role Capabilities`.

| Role | Access Level | Capabilities | Subscription |
| :--- | :--- | :--- | :--- |
| **Free Player** | `freePlayer` | Play Easy/Medium with Daily Limits (5 plays). Soft-gated Hard/Expert. | Inactive/None |
| **Premium Player** | `premiumPlayer` | **Unlimited Access** to all Levels. No ads. | **Active** |
| **Parent Admin** | `parentAdmin` | Dashboard access. Child profile management. | **Active required for full features** |
| **Teacher Admin** | `teacherAdmin` | Create Content, Host Competitions, Manage Class. | Included (Institutional) |
| **College Admin** | `collegeAdmin` | Institutional Management, Research Tools. | Included (Institutional) |
| **Admin (Generic)** | `admin` | **New Default Role**. Basic Panel Access. Can view questions but restricted from advanced creations/hosting. | **Inactive/Trial** |

### Note on "Premium Admin"
To be a fully capable "Premium Admin" (unlocking unlimited creation and advanced question types), a Parent Admin must have an **Active Subscription**. This inherently grants them "Premium Player" status as well. 

**Update (Phase 7):** All users logging in via the Admin Login page are now assigned the generic `admin` role by default. They must complete the "Upgrade Admin" flow to select a persona (`parentAdmin`, `teacherAdmin`, `collegeAdmin`) and unlock capabilities.

## Admin Access & Testing Credentials

For development and testing purposes, the following credentials are pre-configured in `AdminLogin.tsx`. 
**Note:** Logging in with any of these will grant access, but the *role elevation* system now defaults everyone to `admin`. The username/password simply authenticates identity; role selection happens inside the app via the Upgrade flow.

| Login Alias | Username | Password | Intended Role (Post-Upgrade) |
| :--- | :--- | :--- | :--- |
| **Teacher** | `teacher` | `teacher` | Teacher Admin |
| **College** | `college` | `college` | College Admin |
| **Parent** | `parent` | `parent` | Parent Admin |
| **Default** | `admin` | `admin123` | Generic Admin |
| **Super** | `manoj` | `manoj` | Super User |

To access the admin panel:
1.  Navigate to `?admin=true` or click the hidden link.
2.  Enter the corresponding credentials for the persona you wish to test.

## Usage Limits & Access Control

Usage is controlled by two mechanisms:
1.  `accessControl.ts`: Determines if a user can *enter* a difficulty level or admin area.
    *   **Logic**: `Subscription === 'active'` OR `Difficulty <= Medium`.
2.  `usageLimits.ts`: Enforces numerical limits (e.g., 5 plays/day).
    *   **Logic**: `Subscription === 'active' -> Infinity`. Else `5`.

## Feature Modules

### 1. Parenting Dashboard (`ParentDashboard.tsx`)
- **Access:** Parent Admins.
- **Functionality:** Real-time stats, Premium Upgrade Flow.
- **Payment Integration:** Smart IP/Locale detection for methods (UPI, Bizum, PayPal).

### 2. Competition Module (`CompetitionModule.tsx`)
- **Access:** Teacher/College Admins ONLY.
- **Workflow:** Create Competition -> Distribute Code -> Leaderboard.

### 3. Localization
- **Data:** `src/data/multiLangQuestions.ts`
- **Supported Languages:** English, Spanish, French, German, Hindi.

## Deployment & Configuration

### Environment Variables
Ensure `.env` contains:
```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
```

### Feature Flags (`src/config/featureFlags.ts`)
Control feature rollout safely:
```typescript
export const featureFlags = {
  payments: true,       // Toggle payment gateway
  competitions: true,   // Toggle competition module
  premiumUpsell: true,  // Toggle monetization soft-gates
};
```

## Troubleshooting

- **Admin Upgrade Issue:** If a Parent Admin cannot access "Hard" levels, verify `subscriptionStatus` in Firestore is `'active'`.
- **Payment Methods:** Logic is in `PaymentService.ts`. Check browser console local if methods don't appear.
- **Build:** `npm run build` to verify type safety.
