# Per-Child Settings Sync - Findings & Implementation Plan

**Date:** January 28, 2026  
**Status:** 🔴 NOT IMPLEMENTED  
**Priority:** HIGH (COPPA/GDPR Compliance)

---

## 📋 Current State Analysis

### What Settings Are Captured During FTUE

| Setting | Captured? | Stored Where | Per-Child? | Synced to Backend? |
|---------|-----------|--------------|------------|-------------------|
| Parent Email | ✅ Yes | FTUE State / localStorage | ❌ No (per-parent) | ❌ No |
| Screen Time Limit | ✅ Yes | FTUE State / localStorage | ❌ No | ❌ No |
| Age-Appropriate Only | ✅ Yes | FTUE State / localStorage | ❌ No | ❌ No |
| Allow Competitive | ✅ Yes | FTUE State / localStorage | ❌ No | ❌ No |
| Allow Social | ✅ Yes | FTUE State / localStorage | ❌ No | ❌ No |
| Parent Age | ✅ Yes | FTUE State / localStorage | ❌ No | ❌ No |
| Consent Settings | ✅ Yes | localStorage | ❌ No | ⚠️ Partially |
| Child Name | ✅ Yes | Avatar config | ✅ Yes | ❌ No |
| Child Age | ✅ Yes | FTUE State | ✅ Yes | ❌ No |

### Key Issues

1. **Settings are NOT per-child** - Currently stored globally, not associated with specific child profile
2. **No backend sync** - All settings live only in localStorage (lost on device change/clear)
3. **Multiple children unsupported** - Same parent can't have different settings per child
4. **No audit trail** - COPPA requires tracking when consent was given

---

## 🎯 Required Implementation

### 1. Database Schema Changes

#### MariaDB: `child_settings` table
```sql
CREATE TABLE child_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    profile_id INT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    screen_time_limit INT DEFAULT 60, -- minutes per day, 0 = unlimited
    age_appropriate_only BOOLEAN DEFAULT TRUE,
    allow_competitive BOOLEAN DEFAULT FALSE,
    allow_social BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_profile_settings (profile_id)
);
```

#### MariaDB: `parent_settings` table
```sql
CREATE TABLE parent_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id VARCHAR(255) NOT NULL, -- Firebase UID
    email VARCHAR(255),
    parent_age INT,
    notifications_enabled BOOLEAN DEFAULT TRUE,
    weekly_reports_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_settings (user_id)
);
```

### 2. API Endpoints Required

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/profiles/:id/settings` | Get settings for a specific child |
| `PUT` | `/api/v1/profiles/:id/settings` | Update settings for a specific child |
| `GET` | `/api/v1/users/me/settings` | Get parent's global settings |
| `PUT` | `/api/v1/users/me/settings` | Update parent's global settings |

### 3. Frontend Changes Required

#### A. ParentSetup.tsx
- Accept `profileId` as prop
- Save settings to backend via API on complete
- Load existing settings when editing existing child

#### B. usePlayerProfile.ts
- Add `childSettings` to profile data structure
- Sync settings when profile is synced

#### C. ParentDashboard.tsx
- Add "Edit Settings" button per child
- Show current settings summary per child
- Allow editing settings for each child independently

---

## 🔒 COPPA/GDPR Compliance Requirements

### Consent Tracking
Every setting change must be logged with:
- Timestamp
- User ID (parent)
- Profile ID (child)
- Previous value
- New value
- IP address (for audit)

### Data Portability
Parents must be able to:
- View all settings for all children
- Export settings as JSON
- Delete settings (right to erasure)

---

## 📝 Implementation Steps

### Phase 1: Backend (Priority: HIGH)
- [ ] Create `child_settings` table migration
- [ ] Create `parent_settings` table migration  
- [ ] Add API endpoints for settings CRUD
- [ ] Add settings audit log table
- [ ] Update profile creation to include default settings

### Phase 2: Frontend - FTUE (Priority: HIGH)
- [ ] Update `ParentSetup.tsx` to accept profileId
- [ ] Call settings API on "Save Settings"
- [ ] Store settings with profile, not globally

### Phase 3: Frontend - Dashboard (Priority: MEDIUM)
- [ ] Add per-child settings view in ParentDashboard
- [ ] Add "Edit Settings" modal per child
- [ ] Show settings comparison across children

### Phase 4: Enforcement (Priority: HIGH)
- [ ] Apply screen time limits in game components
- [ ] Filter competitive content based on setting
- [ ] Filter social features based on setting
- [ ] Age-gate content based on child's age + setting

---

## 🧪 Test Cases

### Unit Tests
- [ ] Settings created when profile is created
- [ ] Settings updated correctly via API
- [ ] Settings deleted when profile is deleted (cascade)
- [ ] Default settings applied correctly

### Integration Tests
- [ ] FTUE saves settings to backend per-child
- [ ] Multiple children have independent settings
- [ ] Settings persist across device changes
- [ ] Settings sync correctly on login

### E2E Tests
- [ ] Complete FTUE → settings saved correctly
- [ ] Edit child settings from dashboard
- [ ] Screen time limit enforced during gameplay
- [ ] Content filters applied correctly

---

## 📊 Color Psychology Applied (UI Enhancement Done ✅)

| Section | Color | Psychology |
|---------|-------|------------|
| Email/Reports | 🔵 Blue | Trust, communication, reliability |
| Screen Time | 🟡 Amber | Mindfulness, balance, attention |
| Content Filters | 🟢 Green | Safety, protection, go/approved |
| Age-Appropriate | 🟢 Green | Safety, recommended default |
| Competitive | 🟡 Amber | Caution, optional |
| Social | 🟣 Purple | Creativity, but needs oversight |
| Parent Age | ⚫ Gray | Optional, less important |
| Save Button | 🟢 Green | Positive action, trust |

---

## 🚀 Quick Wins (Can Do Now)

1. ✅ Enhanced UI with color psychology
2. ✅ Added note about per-child settings
3. ✅ **NEW: ChildSettingsModal** - Access settings from Parent Dashboard
4. ✅ Store settings in localStorage per-child (profileId key)
5. ⏳ Sync settings to backend when API is ready

---

## 📅 Timeline Estimate

| Phase | Effort | Time |
|-------|--------|------|
| Phase 1: Backend | Medium | 2-3 days |
| Phase 2: FTUE | Low | 1 day |
| Phase 3: Dashboard | Medium | 2 days |
| Phase 4: Enforcement | High | 3-4 days |

**Total:** ~8-10 days for full implementation

---

## 🔗 Related Files

- `src/components/ftue/ParentSetup.tsx` - Settings UI during FTUE ✅ Enhanced
- `src/components/dashboard/ChildSettingsModal.tsx` - Settings UI in Dashboard ✅ **NEW**
- `src/components/ftue/FTUEFlow.tsx` - State management
- `src/hooks/usePlayerProfile.ts` - Profile management
- `src/components/dashboard/ParentDashboard.tsx` - Settings access ✅ Clock button added
- `backend/src/routes/profiles.ts` - API routes (to be updated)

---

## ⚠️ Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Settings lost on device clear | HIGH | Backend sync required |
| Same settings for all children | MEDIUM | Per-profile storage |
| No audit trail | HIGH (COPPA) | Implement consent logging |
| Settings not enforced | HIGH | Apply in game logic |

---

**Document Owner:** Development Team  
**Last Updated:** January 28, 2026
