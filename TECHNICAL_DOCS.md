# Technical Documentation: Think-Feel-Play Game Platform

## 1. Overview
Think-Feel-Play is an educational game platform designed for children to develop emotional intelligence, logical reasoning, and language skills. The application is built using React, TypeScript, and Tailwind CSS.

## 2. Architecture
The project follows a modular component-based architecture.

### 2.1 Directory Structure
```
src/
├── components/       # UI components and game-specific components
│   ├── admin/        # Admin panel components
│   ├── game/         # Game logic and UI components
│   └── ui/           # Reusable UI components (buttons, inputs, etc.)
│   └── admin/        # Admin components
│       └── dashboard/ # Teacher dashboard & student management
├── config/           # Game configuration (thresholds, ID prefixes)
├── contexts/         # React Contexts (Language, etc.)
├── data/             # Static data and content definitions
│   ├── games/        # Modularized game content
│   │   ├── logicQuestions.ts      # Logic Detectives questions
│   │   └── thinkFeelQuestions.ts  # Think & Feel questions
│   ├── contentTemplates.ts        # Game modes and difficulty configs
│   ├── multiLangQuestions.ts      # Multi-language support types and utilities
│   └── questions.ts               # Legacy single-language question types
├── hooks/            # Custom React hooks
├── lib/              # Utility functions
├── services/         # Business logic and storage services
│   ├── game/         # Game logic (QuestionSelector, etc.)
│   └── storage/      # Storage repositories and migrations
│   ├── PaymentService.ts  # Payment routing & method detection
│   └── TeacherService.ts  # Classroom & student management logic
└── pages/            # Top-level page components
```

## 3. Data Models

### 3.1 Question Model (`MultiLangQuestion`)
The core data structure for questions supports multiple languages.

```typescript
interface MultiLangQuestion {
  id: string;
  story: Record<SupportedLanguage, string>;
  question: Record<SupportedLanguage, string>;
  options: MultiLangQuestionOption[];
  skill: 'emotion' | 'logic' | 'empathy' | 'problem-solving';
  difficulty: 'easy' | 'medium' | 'hard';
  ageGroup?: '5-8' | '9-12' | 'college';
  isPremium?: boolean;
  imageUrl?: string;
  competitionId?: string;
}
```

### 3.2 Firestore Collections (Phase 7)
Phase 7 introduces Firestore data collections for robust backend management:
*   **users**: Stores user profiles and roles.
*   **students**: Links students to teachers.
    *   `assignedTeacher`: ID of the teacher admin.
    *   `progress`: Gamified stats.
*   **teachers**: Stores teacher-specific metadata.
*   **competitions**: Event entities with start/end times and participants.
*   **subscriptions**: Premium status tracking linked to user IDs.

## 4. Adding New Content

### 4.1 Adding a New Game Mode
1.  Open `src/data/contentTemplates.ts`.
2.  Add the new mode ID to `GameModeId` type.
3.  Add a new object to the `gameModes` array with the mode details.

### 4.2 Adding Questions
1.  Create a new file in `src/data/games/` (e.g., `newGameQuestions.ts`).
2.  Define the questions using the `MultiLangQuestion` interface.
3.  Export the questions array.
4.  Import and use the questions in the game component (e.g., `ThinkFeelGame.tsx`).

## 5. Localization
The app uses a custom `LanguageContext` to manage the selected language.
-   `SupportedLanguage`: 'en' | 'es' | 'hi'
-   `getLocalizedQuestion`: Helper function to convert `MultiLangQuestion` to a single-language `Question` object based on the current language.

## 6. Authentication & User Persistence (Phase 2 & 7)
The application implements a hybrid authentication system:
*   **Local Simulation**: `localStorage` (key: `userProfile`) for quick demos.
*   **Firestore Auth**: `AuthContext.tsx` integrates with Firebase for robust Role-Based Access Control (RBAC).
    *   **Roles**: `freePlayer`, `premiumPlayer`, `admin`, `parentAdmin`, `teacherAdmin`, `collegeAdmin`.
    *   **Subscription**: `active`, `inactive`.

### 6.1 User Profile (Updated)
Users are identified by a `UserProfile` object:
```typescript
interface UserProfile {
  id: string; 
  emailOrPhone?: string; 
  role: 'anonymous' | 'freePlayer' | 'premiumPlayer' | 'admin' | 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin';
  userType: 'player' | 'parent-admin' | 'teacher-admin' | 'college-admin';
  subscriptionStatus?: 'active' | 'trial' | 'inactive';
}
```

### 6.2 Contact Wall
-   A strict "Gate" component (`ContactWall.tsx`) intercepts the user flow immediately after language selection.
-   It mandates the collection of an Email or WhatsApp number before game access is granted.
-   Data is persisted to `localStorage` key `userProfile`.

### 6.3 Analytics & Monitoring
A local analytics system tracks user behavior:
-   **Service**: `AnalyticsService.ts` captures events (Login, Game Start, Game Complete).
-   **Mock Server**: A Node.js Express server (`mock-server/server.cjs`) receives logs at `http://localhost:4000/api/log`.
-   **Dashboard**: A live admin view is available at `http://localhost:4000/auth` to visualize registered users and activity streams.
-   **Data Captured**: Events include metadata like IP address (via ipify), device type, screen resolution, and timestamp.

## 7. State Management & Data Persistence
The application uses a repository pattern to manage data persistence.
*   **Local Storage**: For device-specific settings and offline capability.
*   **Firestore**: For data requiring synchronization (Classroom Mode, Competitions, Premium Status).
*   **Services**:
    *   `TeacherService`: Handles CRUD for students.
    *   `PaymentService`: Manages payment method detection by locale.
    *   `AnalyticsService`: Logs events to both local server and Firestore.

### 7.1 Storage Service
`src/services/storage/storageService.ts` provides a generic interface for storage operations.
-   `getItem<T>(key: string): T | null`
-   `setItem<T>(key: string, value: T): void`
-   `removeItem(key: string): void`

### 7.2 Repositories
Data access is organized into specific repositories in `src/services/storage/`:
-   **`playerRepository`**: Manages player profiles and game sessions.
-   **`contentRepository`**: Manages questions, game settings, and multi-language content. It handles the merging of system (preloaded) and user-created questions.
-   **`historyRepository`**: Manages learning history and struggle analysis.

### 7.3 Content Separation Strategy
To ensure data integrity and scalability, the system enforces a strict separation between System and User content:
-   **System Questions**: Hardcoded in `src/data/`. Read-only in the Admin Panel. Identified by specific ID prefixes (defined in `src/config/gameConfig.ts`).
-   **User Questions**: Stored in `localStorage`. Fully editable. Identified by the `custom-` ID prefix.
-   **Smart Selection**: The `QuestionSelector` service (`src/services/game/QuestionSelector.ts`) intelligently mixes content. If a user has created enough custom questions (threshold configurable), the game prioritizes them over system defaults.

### 7.4 Migrations
A migration system (`src/services/storage/migrations.ts`) ensures data consistency across updates.
-   **Automatic**: Runs on app startup to clean up any system questions that may have accidentally been persisted to local storage.
-   **Manual**: Admins can trigger a "Cleanup Data" action from the Admin Panel to force a re-scan and cleanup.

### 7.5 Hooks
React hooks (e.g., `usePlayerProfile`, `useLearningHistory`) consume these repositories to provide state to components.

## 8. Audio & Accessibility
-   **Text-to-Speech**: Integrated using the Web Speech API.
-   **Sound Effects**: Managed via `useSoundEffects` hook.
-   **Toggle**: Global sound toggle available in the game interface.

## 9. Deployment
The project is built using Vite.
-   Build command: `npm run build`
-   Preview command: `npm run preview`
-   **Mock Analytics**: `npm run mock-server` (Starts the local analytics dashboard on port 4000).

## 10. Future Extensibility
-   **Backend Integration**: The current `localStorage` implementation can be replaced with API calls to a backend service.
-   **New Question Types**: The `Question` interface can be extended to support different question formats (e.g., drag-and-drop).
-   **User Accounts**: Integration with an authentication provider (Firebase, Auth0) for cloud sync.

## 11. Admin Panel Features
The Admin Panel (`/admin`) provides a comprehensive interface for managing game content and settings.

### 11.1 Question Management
-   **Multi-Language Support**: Create and edit questions with support for English, Spanish, and Hindi.
-   **Filtering**: robust filtering options to manage content effectively:
    -   **Game Mode**: Filter by "Think & Feel" (Emotion/Empathy) or "Logic Detectives" (Logic).
    -   **Difficulty**: Easy, Medium, Hard.
    -   **Skill**: Emotion, Logic, Empathy, Problem Solving.
-   **Import/Export**:
    -   **Template Download**: Download a JSON template for bulk question creation.
    -   **JSON Import**: Bulk upload questions. Imported questions are automatically assigned unique user IDs (`custom-`) to prevent conflicts with system content.

### 11.2 System Maintenance
-   **Data Cleanup**: A manual trigger to run migration scripts that clean up system questions from local storage, ensuring data integrity.
-   **Read-Only System Content**: Visual indicators (🔒) distinguish system questions from user questions. System questions cannot be edited or deleted to preserve the core game experience.
