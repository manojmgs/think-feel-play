# Storage & Sync Architecture

> **Date:** February 6, 2026  
> **Status:** Approved & Implemented  
> **Author:** Architecture Team

---

## Overview

This document outlines the storage strategy for pequeMente, a Progressive Web App (PWA) for child learning. The architecture follows a **local-first** approach with optional cloud sync.

---

## Storage Tiers

| Tier | Technology | Purpose | Cost |
|------|------------|---------|------|
| **Primary** | LocalStorage / IndexedDB | Offline-first, immediate writes | Free |
| **Secondary** | MariaDB (Backend) | Server-side persistence, cross-device sync | Self-hosted (free) |
| **Auth Only** | Firebase | Authentication, email/phone verification | Pay-per-use (minimal) |

---

## Data Flow

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   LocalStorage  │────▶│    MariaDB      │────▶│    Firebase     │
│   (Primary)     │     │   (Backend)     │     │   (Auth Only)   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
     ▲                        ▲                        ▲
     │                        │                        │
     │  Always write here     │  Sync on login         │  Auth tokens
     │  first (offline OK)    │  Auto-sync (premium)   │  Email verify
     │                        │  Manual sync (free)    │
```

---

## What Goes Where

### LocalStorage (Primary)
- Child profiles (`thinkfeel_profiles`)
- Game sessions (`thinkfeel_sessions`)
- FTUE state (`pequemente_ftue_state`)
- Parent PIN (`pequemente_parent_pin_v1`)
- Current profile ID (`pequemente_current_profile_id`)
- User preferences (language, theme)

### MariaDB (Backend)
- Users table (full profile with role, email, age)
- Profiles table (child profiles)
- Game Sessions (all game data)
- Skills/Progress (all learning data)
- Consent records (GDPR compliance)
- Payment logs (Stripe transactions)

### Firebase (Auth Only)
| Keep | Remove |
|------|--------|
| Auth tokens | User profiles |
| Email/Phone verification | Game sessions |
| User UID + email (minimal doc) | Skill progress |
| Login count (basic tracking) | Analytics events |
| | Payment logs |

---

## Sync Strategy

### Free Users
- **Primary storage:** LocalStorage only
- **Sync behavior:** Manual "Sync Now" button
- **Frequency:** On-demand
- **Risk:** Data loss if browser cleared
- **Mitigation:** Show "Last synced" warning, prompt to sync

### Premium Users
- **Primary storage:** LocalStorage (cache)
- **Sync behavior:** Auto-sync to MariaDB
- **Frequency:** Every 5 minutes + on significant events
- **Conflict resolution:** Server wins (with timestamp merge)
- **Cross-device:** Enabled

---

## User Roles & Redirects

### Role Definitions

| Role | Description | Auto-Redirect |
|------|-------------|---------------|
| `anonymous` | Not logged in | No |
| `freePlayer` | Free user | No |
| `premiumPlayer` | Paid player | No |
| `parent` | Regular parent (FTUE) | **No** |
| `parentAdmin` | Premium parent admin | **No** (changed 2026-02-06) |
| `teacher` | Regular teacher | No |
| `teacherAdmin` | Premium teacher admin | Yes → `/teacher` |
| `collegeAdmin` | College administrator | Yes → `/teacher` |

### TeacherEntryGuard Behavior

The `TeacherEntryGuard` component **only** auto-redirects:
- `teacherAdmin` → `/teacher`
- `collegeAdmin` → `/teacher`

**NOT auto-redirected:**
- `parent` → Can access both `/` (game) and `/parent` (dashboard)
- `parentAdmin` → Can access both (removed from auto-redirect)

---

## Firebase Cost Optimization

### Current Usage (Before)
```
Firestore Writes: ~1000/day (user profiles, sessions, analytics)
Firestore Reads: ~5000/day (profile lookups, session queries)
Auth Operations: ~500/day
```

### Optimized Usage (After)
```
Firestore Writes: ~100/day (minimal user doc only)
Firestore Reads: ~200/day (auth context only)
Auth Operations: ~500/day (unchanged - required)
```

### Estimated Cost Savings
- **Before:** ~$50-100/month at scale
- **After:** ~$5-10/month (auth tier)

---

## Implementation Status

### Phase 1: Fix Current Issues ✅ COMPLETED
- [x] Simplify `TeacherEntryGuard` (teachers only)
- [x] Fix `markUserAsParent()` - change `userType` to `'player'`
- [x] Fix duplicate profile creation
- [x] Sync parent email to backend

### Phase 2: Reduce Firebase Usage (TODO)
- [ ] Remove Firestore writes for sessions/progress
- [ ] Remove Firestore writes for analytics events
- [ ] Keep minimal user doc (UID, email, role, loginCount)
- [ ] Remove `saveUserToFirestore()` calls for non-auth data

### Phase 3: Add Sync UI (TODO)
- [ ] Add "Sync Now" button to ParentDashboard
- [ ] Add "Last synced" timestamp display
- [ ] Add sync status indicator (Synced ✓ / Pending ⏳ / Failed ⚠️)
- [ ] Add offline indicator

### Phase 4: Premium Auto-Sync (TODO)
- [ ] Implement background sync service
- [ ] Add sync queue for offline operations
- [ ] Implement conflict resolution (server wins)
- [ ] Add cross-device sync for premium users

---

## Files Modified (Phase 1)

| File | Change |
|------|--------|
| `src/components/auth/TeacherEntryGuard.tsx` | Removed parent redirect logic |
| `src/contexts/AuthContext.tsx` | Fixed `markUserAsParent()` userType + email |
| `src/contexts/AuthCore.ts` | Updated `markUserAsParent` signature |
| `src/pages/Index.tsx` | Pass email, prevent duplicate profiles |

---

## Risks & Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| LocalStorage cleared by user | Medium | High | Show "Last synced" warning, prompt sync on app load |
| LocalStorage quota exceeded | Low | Medium | Use IndexedDB for large data, compress old sessions |
| MariaDB offline | Low | Medium | Fallback to LocalStorage-only mode, show offline indicator |
| Data conflicts on sync | Medium | Medium | Server-wins strategy with timestamp comparison |
| Firebase auth down | Very Low | Critical | Graceful degradation to local-only mode |

---

## API Endpoints for Sync

### Existing (Keep)
```
GET  /api/v1/users/me          - Get current user
PUT  /api/v1/users/me          - Update user profile
GET  /api/v1/profiles          - List child profiles
POST /api/v1/profiles          - Create child profile
PUT  /api/v1/profiles/:id      - Update child profile
DELETE /api/v1/profiles/:id    - Delete child profile
```

### New (To Implement)
```
POST /api/v1/sync/sessions     - Bulk sync game sessions
POST /api/v1/sync/progress     - Bulk sync skill progress
GET  /api/v1/sync/status       - Get sync status + last synced timestamp
POST /api/v1/sync/pull         - Pull all data for device (premium)
```

---

## Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-02-06 | Remove `parentAdmin` from auto-redirect | Parents should play games with kids |
| 2026-02-06 | Keep Firebase for auth only | Cost optimization |
| 2026-02-06 | LocalStorage primary, MariaDB sync | PWA offline-first requirement |
| 2026-02-06 | Manual sync for free, auto for premium | Feature differentiation |
| 2026-02-06 | Change `userType` to `player` for parents | Prevent TeacherEntryGuard redirect |

---

## Related Documents

- [ARCHITECT.md](./ARCHITECT.md) - Overall system architecture
- [DEPLOYMENT_CHECKLIST.md](../DEPLOYMENT_CHECKLIST.md) - Deployment guide
- [CONFIGURATION_MANAGEMENT.md](../CONFIGURATION_MANAGEMENT.md) - Config guide

