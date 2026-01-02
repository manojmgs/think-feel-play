import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type SupportedLanguage = 'en' | 'es' | 'hi';

export interface LanguageConfig {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

export const supportedLanguages: LanguageConfig[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
];

// UI strings for the app interface
export const uiStrings: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    // Welcome & Navigation
    welcome: 'Welcome!',
    selectLanguage: 'Choose Your Language',
    letsGo: "Let's Go!",
    back: 'Back',
    next: 'Next',
    resume: 'Resume',
    home: 'Home',
    playAgain: 'Play Again',
    quit: 'Quit',
    
    // Profile
    createProfile: 'Create Profile',
    selectProfile: 'Select Profile',
    guestPlayer: 'Play as Guest',
    enterName: 'Enter your name',
    chooseAvatar: 'Choose your avatar',
    
    // Game modes
    thinkAndFeel: 'Think & Feel',
    spanishSudoku: 'Spanish Sudoku',
    legoBuilder: 'LEGO Builder',
    selectMode: 'Choose a Game',
    
    // Difficulty
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    expert: 'Expert',
    selectDifficulty: 'Choose Difficulty',
    
    // Game play
    question: 'Question',
    timeLeft: 'Time Left',
    score: 'Score',
    round: 'Round',
    player1Turn: "Player 1's Turn",
    player2Turn: "Player 2's Turn",
    correct: 'Correct!',
    tryAgain: 'Try Again!',
    greatJob: 'Great Job!',
    
    // Results
    gameOver: 'Game Over!',
    yourScore: 'Your Score',
    winner: 'Winner!',
    
    // Learning
    leaderboard: 'Leaderboard',
    skillAnalysis: 'Skill Analysis',
    learningHistory: 'Learning History',
    practiceAreas: 'Practice Areas',
    keepPracticing: 'Keep Practicing!',
    
    // Voice
    tapToHear: 'Tap to hear',
    readQuestion: 'Read question',
    readAnswers: 'Read answers',
    
    // Sound
    soundOn: 'Sound On',
    soundOff: 'Sound Off',
    
    // Admin
    adminPanel: 'Admin Panel',
    questions: 'Questions',
    settings: 'Settings',
    addQuestion: 'Add Question',
    editQuestion: 'Edit Question',
    deleteQuestion: 'Delete Question',
    save: 'Save',
    cancel: 'Cancel',
  },
  es: {
    // Welcome & Navigation
    welcome: '¡Bienvenido!',
    selectLanguage: 'Elige Tu Idioma',
    letsGo: '¡Vamos!',
    back: 'Atrás',
    next: 'Siguiente',
    resume: 'Continuar',
    home: 'Inicio',
    playAgain: 'Jugar de Nuevo',
    quit: 'Salir',
    
    // Profile
    createProfile: 'Crear Perfil',
    selectProfile: 'Seleccionar Perfil',
    guestPlayer: 'Jugar como Invitado',
    enterName: 'Escribe tu nombre',
    chooseAvatar: 'Elige tu avatar',
    
    // Game modes
    thinkAndFeel: 'Piensa y Siente',
    spanishSudoku: 'Sudoku Español',
    legoBuilder: 'Constructor LEGO',
    selectMode: 'Elige un Juego',
    
    // Difficulty
    easy: 'Fácil',
    medium: 'Medio',
    hard: 'Difícil',
    expert: 'Experto',
    selectDifficulty: 'Elige Dificultad',
    
    // Game play
    question: 'Pregunta',
    timeLeft: 'Tiempo',
    score: 'Puntos',
    round: 'Ronda',
    player1Turn: 'Turno del Jugador 1',
    player2Turn: 'Turno del Jugador 2',
    correct: '¡Correcto!',
    tryAgain: '¡Inténtalo de nuevo!',
    greatJob: '¡Muy bien!',
    
    // Results
    gameOver: '¡Juego Terminado!',
    yourScore: 'Tu Puntuación',
    winner: '¡Ganador!',
    
    // Learning
    leaderboard: 'Clasificación',
    skillAnalysis: 'Análisis de Habilidades',
    learningHistory: 'Historial de Aprendizaje',
    practiceAreas: 'Áreas de Práctica',
    keepPracticing: '¡Sigue Practicando!',
    
    // Voice
    tapToHear: 'Toca para escuchar',
    readQuestion: 'Leer pregunta',
    readAnswers: 'Leer respuestas',
    
    // Sound
    soundOn: 'Sonido Activado',
    soundOff: 'Sonido Desactivado',
    
    // Admin
    adminPanel: 'Panel de Administración',
    questions: 'Preguntas',
    settings: 'Configuración',
    addQuestion: 'Agregar Pregunta',
    editQuestion: 'Editar Pregunta',
    deleteQuestion: 'Eliminar Pregunta',
    save: 'Guardar',
    cancel: 'Cancelar',
  },
  hi: {
    // Welcome & Navigation
    welcome: 'स्वागत है!',
    selectLanguage: 'अपनी भाषा चुनें',
    letsGo: 'चलो शुरू करें!',
    back: 'वापस',
    next: 'आगे',
    resume: 'जारी रखें',
    home: 'होम',
    playAgain: 'फिर से खेलें',
    quit: 'छोड़ें',
    
    // Profile
    createProfile: 'प्रोफ़ाइल बनाएं',
    selectProfile: 'प्रोफ़ाइल चुनें',
    guestPlayer: 'अतिथि के रूप में खेलें',
    enterName: 'अपना नाम लिखें',
    chooseAvatar: 'अपना अवतार चुनें',
    
    // Game modes
    thinkAndFeel: 'सोचो और महसूस करो',
    spanishSudoku: 'स्पैनिश सुडोकू',
    legoBuilder: 'लेगो बिल्डर',
    selectMode: 'खेल चुनें',
    
    // Difficulty
    easy: 'आसान',
    medium: 'मध्यम',
    hard: 'कठिन',
    expert: 'विशेषज्ञ',
    selectDifficulty: 'कठिनाई चुनें',
    
    // Game play
    question: 'प्रश्न',
    timeLeft: 'शेष समय',
    score: 'स्कोर',
    round: 'राउंड',
    player1Turn: 'खिलाड़ी 1 की बारी',
    player2Turn: 'खिलाड़ी 2 की बारी',
    correct: 'सही!',
    tryAgain: 'फिर से कोशिश करो!',
    greatJob: 'बहुत अच्छा!',
    
    // Results
    gameOver: 'खेल समाप्त!',
    yourScore: 'आपका स्कोर',
    winner: 'विजेता!',
    
    // Learning
    leaderboard: 'लीडरबोर्ड',
    skillAnalysis: 'कौशल विश्लेषण',
    learningHistory: 'सीखने का इतिहास',
    practiceAreas: 'अभ्यास क्षेत्र',
    keepPracticing: 'अभ्यास जारी रखें!',
    
    // Voice
    tapToHear: 'सुनने के लिए टैप करें',
    readQuestion: 'प्रश्न पढ़ें',
    readAnswers: 'उत्तर पढ़ें',
    
    // Sound
    soundOn: 'ध्वनि चालू',
    soundOff: 'ध्वनि बंद',
    
    // Admin
    adminPanel: 'एडमिन पैनल',
    questions: 'प्रश्न',
    settings: 'सेटिंग्स',
    addQuestion: 'प्रश्न जोड़ें',
    editQuestion: 'प्रश्न संपादित करें',
    deleteQuestion: 'प्रश्न हटाएं',
    save: 'सहेजें',
    cancel: 'रद्द करें',
  },
};

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
  isLanguageSelected: boolean;
}

const LANGUAGE_STORAGE_KEY = 'thinkfeel_language';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>('en');
  const [isLanguageSelected, setIsLanguageSelected] = useState(false);

  // Check for stored language on mount
  useEffect(() => {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored && ['en', 'es', 'hi'].includes(stored)) {
      setLanguageState(stored as SupportedLanguage);
      setIsLanguageSelected(true);
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    setIsLanguageSelected(true);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  };

  const t = (key: string): string => {
    return uiStrings[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isLanguageSelected }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
