# Admin & Developer Content Guide: Think & Feel / Logic Detectives

This document provides a comprehensive guide on how to manage, add, and structure questions for the **Think & Feel** and **Logic Detectives** games. It is designed for Administrators and Developers.

## 1. Content Architecture

The application uses a modular content system supporting multiple languages (English, Spanish, Hindi) and difficulty levels.

### Data Models

#### Multi-Language Question Structure
All permanent game content follows the `MultiLangQuestion` interface:

```typescript
interface MultiLangQuestion {
  id: string;           // Unique identifier (e.g., 'tf-easy-1')
  story: {              // The scenario or context
    en: string;
    es: string;
    hi: string;
  };
  question: {           // The actual question asked
    en: string;
    es: string;
    hi: string;
  };
  options: {            // Array of 4 possible answers
    text: { en: string; es: string; hi: string };
    emoji: string;      // Visual cue
    isCorrect: boolean; // True for the right answer
    feedback: {         // Shown when selected
      en: string;
      es: string;
      hi: string;
    };
    wrongReason?: {     // Optional explanation for wrong answers
      en: string;
      es: string;
      hi: string;
    };
  }[];
  skill: 'emotion' | 'logic' | 'empathy' | 'problem-solving';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  ageGroup: '5-8' | '9-12' | 'college';
}
```

#### Competition Data Structure (New)
Competitions allow teachers to host events.
```typescript
interface Competition {
    name: string;
    startDate: string; // ISO Date
    endDate: string;
    description: string;
    organizerId: string; // Teacher/College Admin ID
    participants: string[]; // List of Student IDs
    status: 'scheduled' | 'active' | 'completed';
}
```

#### Student Profile Structure (New in Classroom Mode)
```typescript
interface Student {
  id: string;
  name: string;
  ageGroup: string;
  assignedTeacher: string; // Linking to Teacher ID
  progress: {
    completedLevels: number;
    totalScore: number;
  };
  premiumAttempts: number; // For soft-gating logic
}
```

---

## 2. Adding Questions via Code (Permanent Content)

For permanent content that ships with the application, questions are stored in specific TypeScript files within `src/data/games/`.

### File Locations
*   **Think & Feel**: `src/data/games/thinkFeelQuestions.ts`
*   **Logic Detectives**: `src/data/games/logicQuestions.ts`

### Step-by-Step Guide

1.  **Open the relevant file** (e.g., `thinkFeelQuestions.ts`).
2.  **Locate the Difficulty Section**. Questions are grouped by comments (e.g., `// === EASY ===`).
3.  **Create a new object** in the array following the schema.
4.  **Assign a unique ID**. Use the format: `[game]-[difficulty]-[number]` (e.g., `tf-hard-11`).
5.  **Provide translations** for English (`en`), Spanish (`es`), and Hindi (`hi`).
6.  **Define 4 options**. Ensure exactly one has `isCorrect: true`.
7.  **Add Feedback**. Constructive feedback is crucial for the learning process.

### Example: Adding a Logic Question

```typescript
{
  id: 'logic-medium-11',
  story: {
    en: 'Pattern recognition.',
    es: 'Reconocimiento de patrones.',
    hi: 'पैटर्न की पहचान।',
  },
  question: {
    en: 'Which shape comes next? ⬛ ⬤ ⬛ ⬤ ...',
    es: '¿Qué forma sigue? ⬛ ⬤ ⬛ ⬤ ...',
    hi: 'अगला आकार कौन सा है? ⬛ ⬤ ⬛ ⬤ ...',
  },
  options: [
    {
      text: { en: 'Square', es: 'Cuadrado', hi: 'वर्ग' },
      emoji: '⬛',
      isCorrect: true,
      feedback: {
        en: 'Correct! The pattern alternates.',
        es: '¡Correcto! El patrón se alterna.',
        hi: 'सही! पैटर्न बदलता रहता है।',
      },
    },
    // ... add 3 wrong options
  ],
  skill: 'logic',
  difficulty: 'medium',
  ageGroup: '9-12',
},
```

---

## 3. Managing Questions via Admin Panel (Dynamic Content)

The Admin Panel allows for adding questions without touching the code. These questions are stored in the browser's local storage.

### Accessing the Panel
1.  Navigate to the **Admin Login** page (usually via a hidden or footer link, or `/admin`).
2.  Login with credentials (default: `admin` / `admin123`).
3.  Select **Question Manager** tab.

### Adding a Question
1.  Click **"Add New Question"**.
2.  **Fill in the details**:
    *   **Story/Context**: The scenario description.
    *   **Question**: The specific question to ask.
    *   **Difficulty**: Select Easy, Medium, or Hard.
    *   **Skill**: Select the primary skill (Emotion, Logic, etc.).
3.  **Configure Options**:
    *   Enter text for 4 options.
    *   Select an Emoji for each.
    *   **Mark the Correct Answer** using the radio button.
    *   Add **Feedback** for why an answer is right or wrong.
4.  Click **Save Question**.

> **Note**: Currently, the Admin Panel UI primarily supports adding questions in the active language. For full multi-language support, adding via Code (Section 2) is recommended.

---

## 4. Difficulty & Age Guidelines

When creating content, adhere to these guidelines to ensure appropriateness.

### Easy (Ages 5-8)
*   **Focus**: Basic emotion recognition, simple patterns, counting, kindness.
*   **Language**: Simple words, short sentences.
*   **Logic**: Visual patterns, simple addition, categorization.

### Medium (Ages 9-12)
*   **Focus**: Social dynamics, empathy, complex patterns, basic riddles.
*   **Language**: Moderate complexity, compound sentences.
*   **Logic**: Analogies, direction puzzles, simple codes.

### Hard / Expert (College/Adult)
*   **Focus**: Professional ethics, complex social scenarios, advanced logic, lateral thinking.
*   **Language**: Professional and nuanced.
*   **Logic**: Syllogisms, probability, multi-step deduction, abstract reasoning.

---

## 5. Best Practices for Content Creators

1.  **Positive Reinforcement**: Even wrong answers should have gentle, educational feedback (e.g., "Not quite, because...").
2.  **Cultural Neutrality**: Ensure stories are relatable across different cultures or provide specific translations that make sense culturally.
3.  **Visual Cues**: Always select emojis that strongly correlate with the option text to aid visual learners.
4.  **Distinct Options**: Wrong answers (distractors) should be plausible but clearly incorrect to avoid confusion.
