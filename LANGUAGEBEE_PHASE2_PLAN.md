# 🚀 LanguageBee Phase 2 - Implementation Plan

**Start Date:** February 3, 2026  
**Status:** 🟡 In Progress  

---

## 📋 Phase 2 Overview

**Goal:** Move LanguageBee persistence and dashboards to the existing backend (MariaDB) using REST endpoints.

**Key Objectives:**
1. Replace localStorage persistence with backend persistence (MariaDB)
2. Add parent progress dashboard + parent custom word flow
3. Add teacher assignments + class progress

---

## ✅ Phase 2 Progress (Live)

### ✅ Already Implemented (This Phase)
- ✅ Frontend service layer: `src/services/languagebee/languageBeeService.ts`
  - Uses `ApiClient` (auth-safe) instead of any DB SDK
  - Includes DTO mappers (Date ⇄ ISO string)
- ✅ API client wiring: `src/services/api/ApiClient.ts`
  - Added `ApiClient.languagebee.*` methods and typed DTOs
- ✅ Core types extended: `src/types/languagebee.ts`
  - Added `WordSchedule` + `WordStage`
- ✅ App compile verified
  - `npm run build` PASS

---

## 🗄️ Milestone 2.1: Database Integration (MariaDB + REST)

### Task 2.1.1: Backend DB Schema (MariaDB)
**Priority:** CRITICAL  
**Status:** ⏳ Pending (backend)  

**Requirements:**
- [ ] Create MariaDB tables:
  - `languagebee_word_schedules`
  - `languagebee_sessions`
  - `languagebee_word_mastery`
  - `languagebee_parent_custom_words`
  - `languagebee_teacher_assignments`
- [ ] Add indexes for due-word queries and recent sessions
- [ ] Add foreign keys to profiles/users

**Notes:**
- This repo’s frontend is now ready to call these endpoints.

---

### Task 2.1.2: Backend REST Endpoints
**Priority:** CRITICAL  
**Status:** ⏳ Pending (backend)  

**Endpoint Contract (frontend already wired):**
- GET `/api/v1/languagebee/ping`
- GET `/api/v1/languagebee/profiles/:profileId/schedules`
- GET `/api/v1/languagebee/profiles/:profileId/words-due`
- POST `/api/v1/languagebee/schedules`
- POST `/api/v1/languagebee/schedules/batch`
- POST `/api/v1/languagebee/sessions`
- GET `/api/v1/languagebee/profiles/:profileId/sessions?limit=10`
- GET `/api/v1/languagebee/profiles/:profileId/session-stats?start=...&end=...`
- GET `/api/v1/languagebee/profiles/:profileId/mastery`
- GET `/api/v1/languagebee/profiles/:profileId/progress`
- GET `/api/v1/languagebee/profiles/:profileId/mastered-words`
- GET `/api/v1/languagebee/parent/custom-words?parentUserId=...&profileId=...`
- POST `/api/v1/languagebee/parent/custom-words`
- PUT `/api/v1/languagebee/parent/custom-words/:id`
- DELETE `/api/v1/languagebee/parent/custom-words/:id`
- GET `/api/v1/languagebee/teacher/assignments?teacherUserId=...`
- POST `/api/v1/languagebee/teacher/assignments`
- PATCH `/api/v1/languagebee/teacher/assignments/:id/progress`

---

## 👨‍👩‍👦 Milestone 2.2: Parent Features

**Status:** ⏳ Next up

Planned:
- Parent progress view (mastery, streaks, sessions)
- Parent custom word UI with validation

---

## 👩‍🏫 Milestone 2.3: Teacher Features

**Status:** ⏳ Later

---

## 🧪 Milestone 2.6: Testing & Polish

**Status:** ⏳ Later

---

## 📊 Progress Tracker

| Milestone | Status | Progress |
|-----------|--------|----------|
| **2.1 DB + API** | 🟡 Frontend ready / Backend pending | 40% |
| **2.2 Parent Features** | ⏳ Pending | 0% |
| **2.3 Teacher Features** | ⏳ Pending | 0% |
| **2.4 Advanced Features** | ⏳ Pending | 0% |
| **2.5 Analytics** | ⏳ Pending | 0% |
| **2.6 Testing** | ⏳ Pending | 0% |

---

## ✅ Success Criteria - Phase 2

- [ ] Backend tables + endpoints live (MariaDB)
- [ ] LanguageBee sessions, mastery, schedules persist via API
- [ ] Parent can view progress and add/curate custom words
- [ ] Teacher can assign words + see completion
