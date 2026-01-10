# Universal Word Sudoku & Global Language Platform Plan
5.  **Clean Up**: Remove `SpanishSudokuGame.tsx`.
4.  **Add Global Toggle**: Insert the Language Toggle in the top navigation of `ThinkFeelGame`.
3.  **Update Integration**: Modify `ThinkFeelGame.tsx` to route to `SudokuGame` instead of `SpanishSudokuGame`.
2.  **Create Game Component**: Build `SudokuGame.tsx` with RTL and TTS support.
1.  **Refactor Schema**: Update `src/data/contentTemplates.ts` with new interfaces and vocabulary.
## 4. Implementation Steps

    - Dynamic difficulty adjustment based on language scripts.
    - "Listen & Learn": Tap a cell to hear the word using `lib/tts.ts`.
    - Right-to-Left (RTL) support for the grid and controls.
- **Features**:
- **New Component**: Create `SudokuGame.tsx` replacing `SpanishSudokuGame.tsx`.
## 3. Sudoku Game Component (`src/components/game/SudokuGame.tsx`)

- **Persistent Toggle**: Add a Globe (🌐) icon in `ThinkFeelGame.tsx` (Main Menu) for instant language switching.
- **Context**: `LanguageContext.tsx` handles `ltr` vs `rtl` direction and font classes (Already exists).
- **Entry**: `LanguageSelector.tsx` (Already exists).
## 2. Language Selection Flow

- **Fonts**: Dynamic font switching (`Tajawal` for Arabic, `Hind` for Hindi).
- **Grid Sizing**: Enforce 4x4 grids for Arabic and Hindi in early levels due to visual complexity.
### Cognitive Load Management

- **Themes**: Convert `spanishThemes` to `sudokuThemes` and add Hindi/Arabic vocabulary.
- **Structure**: Change single language fields to `Record<SupportedLanguage, string>`.
- **Rename**: `SpanishWord` -> `SudokuWord`.
### Data Schema Update (`src/data/contentTemplates.ts`)
## 1. Universal Word Sudoku (Architectural Shift)

Transform the existing localized "Spanish Word Sudoku" into a **Universal Multilingual Platform** that supports English, Spanish, Hindi, and Arabic, with specific adaptations for cognitive load and cultural context.
## Goal


