# Phase 2: Authentication & Contact Collection Implementation

## Overview
This document outlines the implementation of the "Contact Wall" and persistent authentication system. The goal is to enforce the collection of Email or WhatsApp numbers for all users immediately after language selection, ensuring we can track user progress and specific demographics (India, Europe, USA, Dubai) for future marketing and functionality (payments).

## Architecture Changes

### 1. AuthContext (`src/contexts/AuthContext.tsx`)
*   **New Identity Logic**: Shifted from simple "role-based" auth to a full `UserProfile` object.
*   **Data Structure**:
    ```typescript
    interface UserProfile {
      id: string; // generated UUID
      emailOrPhone?: string; // core identifier
      role: 'anonymous' | 'free' | 'premium';
    }
    ```
*   **Persistence**: 
    *   Uses `localStorage` key `userProfile`.
    *   Auto-loads profile on app initialization (mimicking `onAuthStateChanged`).
*   **Methods**:
    *   `loginWithEmailOrPhone(input)`: Validates regex for email or phone (8-15 digits).
    *   `logout()`: Clears local storage.
    *   `upgradeToPremium()`: Persists role change.

### 2. Contact Wall Component (`src/components/game/ContactWall.tsx`)
*   **Purpose**: A mandatory gate component that blocks access until valid contact info is provided.
*   **Features**:
    *   Clean, kid-friendly UI ("Almost There!").
    *   Real-time functional validation via AuthContext.
    *   "No Spam" assurance.

### 3. Game Flow Modification (`src/components/game/ThinkFeelGame.tsx`)
The application flow has been intercepted to strictly enforce the following sequence:

1.  **Language Selection** (`LanguageSelector`)
    *   *User selects language.*
2.  **Contact Gate** (`ContactWall`)
    *   *Checks:* Is user logged in? If NO -> Show Wall.
    *   *Action:* User must enter Email/Phone to proceed.
    *   *Persistence:* Once passed, this step is skipped on future visits.
3.  **Main Game**
    *   Profile Creation / Selection
    *   Game Mode Selection
    *   Gameplay

## Implementation Status

| Component | Status | Description |
| :--- | :--- | :--- |
| **AuthContext** | ✅ Complete | Supports persistent email/phone login. Ready for Firebase swap. |
| **ContactWall** | ✅ Complete | UI built, integrated with AuthContext, validation active. |
| **Integration** | ✅ Complete | Injected into `ThinkFeelGame.tsx` correctly. Admin bypass preserved. |
| **WelcomeScreen** | ✅ Updated | Fallback email input updated to support phone numbers as well. |

## Future Integration (Firebase/Supabase)

The system is designed for a "Drop-in" replacement of the backend service.

1.  **AuthContext**:
    *   Replace `generateId()` and `localStorage` sets with `firebase.auth().signInWithCustomToken` or similar.
    *   Replace `useEffect` initialization with `firebase.auth().onAuthStateChanged`.
2.  **ContactWall**:
    *   No UI changes needed. The `loginWithEmailOrPhone` promise will just wait for the real network request instead of the mock.
3.  **Data Tracking**:
    *   Currently, we simply log the login. In Phase 3, trigger an analytics event (e.g., `logEvent('login', { method: 'phone' })`) inside the `loginWithEmailOrPhone` function.

## verification Steps
1.  Clear Local Storage / Open Incognito.
2.  Select Language.
3.  Verify **Contact Wall** appears.
4.  Enter valid Email or Phone.
5.  Refresh Page -> Should auto-skip Wall and go to Game.
6.  Check Local Storage -> `userProfile` should contain the input data.

