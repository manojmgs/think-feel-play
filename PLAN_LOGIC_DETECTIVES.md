# Plan: "Logic Detectives" & Platform Expansion

## Overview
Introduce a dedicated "Logic Detectives" game mode for 5-8 year olds, supporting multiple languages and admin management. This plan also lays the groundwork for premium features, age scaling, and institutional competitions.

## 1. Enhance Data Models
Update the core data structures to support new features.

### `src/data/questions.ts` & `src/data/multiLangQuestions.ts`
Update `Question` and `MultiLangQuestion` interfaces with:
- `ageGroup`: string (e.g., '5-8', '9-12', 'college') - To filter content by age.
- `isPremium`: boolean - To mark content for paid subscribers.
- `imageUrl`: string (optional) - For visual puzzles (patterns, shapes).
- `competitionId`: string (optional) - To group content for specific events/institutions.

## 2. Register Game Mode
Add the new mode to the game selection screen.

### `src/data/contentTemplates.ts`
Add `logic-detectives` to `gameModes` array:
- **ID**: `logic-detectives`
- **Title**: "Logic Detectives"
- **Theme**: Detective/Mystery
- **Emoji**: 🕵️‍♂️🔍
- **Description**: "Solve puzzles and find clues!"
- **Color**: `bg-gradient-to-br from-purple-500 to-indigo-600`

## 3. Implement Logic Content
Create the initial content library for the new mode.

### `src/data/multiLangQuestions.ts`
Add new questions tagged with `skill: 'logic'`:
- **Pattern Recognition**: "What comes next? 🔴 🔵 🔴 ❓"
- **Sequencing**: "First we put on socks, then shoes. What is first?"
- **Categorization**: "Which one is NOT a fruit? 🍎 🍌 🥦 🍇"
- **Visual Puzzles**: Use `imageUrl` for shape matching.

## 4. Scoring & Streaks
Enhance the gameplay loop to reward consistent performance.

### `src/components/game/ThinkFeelGame.tsx`
- Track consecutive correct answers.
- Award "Streak Bonuses" (extra points, special animations).
- Display streak counter in the UI.

## 5. Subscription System
Implement a basic gating mechanism for premium content.

### New Hook: `src/hooks/useSubscription.ts`
- Create a hook to manage user subscription status (mocked initially).
- `isPremium`: boolean
- `checkAccess(content)`: boolean

### UI Updates
- **`GameModeSelect.tsx`**: Show lock icon on premium modes if user is free.
- **`QuestionCard.tsx`**: Prevent access to premium questions if user is free (or skip them).

## 6. Admin & Competitions
Empower admins and teachers to manage the platform.

### `src/components/admin/QuestionManager.tsx`
- Add form fields for:
    - `Age Group` (Dropdown)
    - `Premium` (Checkbox)
    - `Competition ID` (Input)
    - `Image URL` (Input)
- Add filtering to the question list (e.g., "Show only Competition X questions").

## Future Considerations
- **Competition Lobby**: A screen where users enter a code to join a specific competition.
- **Teacher Role**: A restricted admin role that can only manage their own competitions.
- **Asset Management**: A file upload system for visual puzzle images.

