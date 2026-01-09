# Product Progress Audit

## 1. Gameplay Entry Points (User Flow)
- **Primary Entry**: `src/pages/Index.tsx` -> `src/components/game/ThinkFeelGame.tsx`.
- **Game Mode Selection**: `src/components/game/GameModeSelect.tsx` handles navigation to 4 main modes:
  - Think & Feel (`QuestionCard.tsx`)
  - Spanish Sudoku (`SpanishSudokuGame.tsx`)
  - LEGO Builder (`LegoCategorySelect.tsx` -> `LegoGameList.tsx` -> `LegoBuilder.tsx`)
  - Logic Detectives (Stubs/placeholders in `ThinkFeelGame.tsx`)
- **Direct Link Support**:
  - `?admin=true`: Triggers `AdminLogin` screen directly.

## 2. Admin Routes and Components
- **Entry**: `src/app.tsx` does NOT have a separate `/admin` route; it is handled conditionally within `ThinkFeelGame.tsx` via `gamePhase` state.
- **Login**: `src/components/admin/AdminLogin.tsx` (simple credential check).
- **Panel**: `src/components/admin/AdminPanel.tsx` (manages questions/settings).
- **Security**: Basic client-side check (`src/components/admin/AdminLogin.tsx`). No real backend auth for admin in current scan (hardcoded/local).

## 3. Auth & User Context
- **Provider**: `src/contexts/AuthContext.tsx` handles `user` state (`anonymous`, `free`, `premium`).
- **Persistence**: `localStorage` (key: `userProfile`).
- **Integration**:
  - `ThinkFeelGame.tsx` checks `useAuth`.
  - `ContactWall.tsx` acts as a soft gate for user data collection (email/phone).
  - `AnalyticsService.ts` tracks login events.

## 4. Business Logic Control
- **Game Access**:
  - `src/data/contentTemplates.ts`: Defines available game modes (`available: boolean`).
  - `src/components/game/GameModeSelect.tsx`: Enforces availability.
- **Difficulty Levels**:
  - `src/lib/accessControl.ts`: Logic for `canAccessDifficulty` based on user role (`anonymous` vs `free` vs `premium`).
  - `src/data/contentTemplates.ts`: Configuration for difficulty levels (time limits, descriptions).
- **Admin Permissions**:
  - `ThinkFeelGame.tsx`: Manually toggles `gamePhase` to `'admin'` upon successful login component callback.

## 5. Data Persistence
- **Primary**: `localStorage`
  - User profiles (`userProfile`)
  - Unlocked levels (`thinkfeel_unlocked`)
  - LEGO progress (`lego_progress_...`)
  - Settings (`gameSettings`)
- **Backend (Phase 7)**:
  - **Firestore**: Used for critical shared data: `students`, `teachers`, `competitions`, `subscriptions`.
  - **Rules**: Secured via `firestore.rules` enforcing RBAC (only Teachers access their Students).

## 6. Financial & Monetization (Phase 7)
- **PaymentService**:
  - Client-side locale detection approximates user location.
  - Dynamically returns relevant payment methods (UPI for India, Bizum for Spain, etc.).
- **Soft-Gating**:
  - `UnifiedDifficultySelect.tsx`: Allows free users to preview "Advanced" levels but shows a Toast upsell.
  - **Subscription**: Managed in `AuthContext` via `upgradeToPremium`.

## Critical Files (MUST NOT BREAK)
1. `src/components/game/ThinkFeelGame.tsx`: The "Main Loop" / State Machine for the entire app.
2. `src/contexts/AuthContext.tsx`: source of truth for user roles.
3. `src/lib/accessControl.ts`: Central logic for monetization gating (difficulty access).
4. `src/data/contentTemplates.ts`: Registry for all Game Modes and configurations.
5. `src/services/TeacherService.ts`: Core logic for classroom management.

## Extension Points & Recommendations
- **New Games**: Add entry to `gameModes` in `contentTemplates.ts` and handle new `gamePhase` in `ThinkFeelGame.tsx`.
- **Backend Auth**: Replace `AuthContext.tsx` internals; the `useAuth` hook signature is already good.
- **Admin**: Move Admin out of `ThinkFeelGame.tsx` state into a dedicated `/admin` React Router route in `App.tsx` for better code splitting and security isolation.
