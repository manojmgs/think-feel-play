/**
 * Logic Detectives — UI String Localization
 *
 * MODULE_BIBLE §13.4 — NON-NEGOTIABLE:
 *   NEVER write `lang === 'hi' ? '...' : '...'` inline.
 *   ALWAYS use tUI('key', lang) from this file.
 *
 * Supported: en, hi, es, ar, de
 */

type SupportedLang = 'en' | 'hi' | 'es' | 'ar' | 'de';

type LogicDetectivesUiStrings = {
  gameTitle: string;
  gameSubtitle: string;
  startButton: string;
  nextButton: string;
  retryButton: string;
  reflectButton: string;
  continueButton: string;
  quitButton: string;
  scenarioLabel: string;
  challengeLabel: string;
  choiceLabel: string;
  reflectionLabel: string;
  tokenLabel: string;
  tokenRemaining: string;
  conceptIntroTitle: string;
  conceptIntroSkip: string;
  postSolutionSummary: string;
  postSolutionDeepDive: string;
  sessionComplete: string;
  detectorTitle: string;
  noQuestionsAvailable: string;
  /** TTS: hear scenario story */
  hearScenarioButton: string;
  /** TTS: hear the challenge question */
  hearQuestionButton: string;
  /** Go back button */
  goBackButton: string;
  /** Subtitle shown when no questions found */
  noQuestionsSubtitle: string;
  /** Age label — use {age} placeholder. MODULE_BIBLE: NEVER inline lang ternaries */
  ageLabelAge: string;
  /** Consequence step label (followed by the step number) */
  stepLabel: string;
  /** Reflection prompt fallback when none provided */
  reflectionFallbackPrompt: string;
  /** Aria label for the per-choice read-aloud button */
  hearChoiceLabel: string;
  /** Identity celebration when the best path is reached */
  caseCracked: string;
  /** Narrative progress label, e.g. "Clue" (followed by 2 of 5) */
  clueOf: string;
  /** Placeholder for the teen text-reflection box */
  reflectionPlaceholder: string;
};

const UI_STRINGS: Record<SupportedLang, LogicDetectivesUiStrings> = {
  en: {
    gameTitle: 'Logic Detectives',
    gameSubtitle: 'Think clearly. Reason boldly.',
    startButton: '🕵️ Start Investigating',
    nextButton: 'Next →',
    retryButton: 'Try Again',
    reflectButton: 'Reflect',
    continueButton: 'Continue',
    quitButton: 'Quit',
    scenarioLabel: 'Scenario',
    challengeLabel: 'What would you do?',
    choiceLabel: 'Your choice',
    reflectionLabel: 'Reflection',
    tokenLabel: 'Planning Tokens',
    tokenRemaining: 'remaining',
    conceptIntroTitle: 'Discover',
    conceptIntroSkip: 'Skip intro',
    postSolutionSummary: 'Case Summary',
    postSolutionDeepDive: 'See full breakdown',
    sessionComplete: 'Investigation complete!',
    detectorTitle: 'Detective Mode',
    noQuestionsAvailable: 'No questions available for this age band.',
    hearScenarioButton: '🔊 Hear story',
    hearQuestionButton: '🔊 Hear question',
    goBackButton: 'Go Back',
    noQuestionsSubtitle: 'Questions for this age group are coming soon.',
    ageLabelAge: 'Age {age}',
    stepLabel: 'Step',
    reflectionFallbackPrompt: 'What did you notice?',
    hearChoiceLabel: 'Hear this choice',
    caseCracked: 'Case cracked, detective! 🔍',
    clueOf: 'Clue',
    reflectionPlaceholder: 'Type your thinking… (optional)',
  },
  hi: {
    gameTitle: 'लॉजिक डिटेक्टिव्स',
    gameSubtitle: 'स्पष्ट सोचो। साहसपूर्वक तर्क करो।',
    startButton: '🕵️ जांच शुरू करें',
    nextButton: 'आगे →',
    retryButton: 'फिर कोशिश करें',
    reflectButton: 'विचार करें',
    continueButton: 'जारी रखें',
    quitButton: 'छोड़ें',
    scenarioLabel: 'परिदृश्य',
    challengeLabel: 'तुम क्या करोगे?',
    choiceLabel: 'तुम्हारा चुनाव',
    reflectionLabel: 'चिंतन',
    tokenLabel: 'योजना टोकन',
    tokenRemaining: 'शेष',
    conceptIntroTitle: 'खोज करो',
    conceptIntroSkip: 'परिचय छोड़ें',
    postSolutionSummary: 'मामले का सारांश',
    postSolutionDeepDive: 'पूरा विश्लेषण देखें',
    sessionComplete: 'जांच पूरी!',
    detectorTitle: 'डिटेक्टिव मोड',
    noQuestionsAvailable: 'इस आयु वर्ग के लिए कोई प्रश्न उपलब्ध नहीं।',
    hearScenarioButton: '🔊 कहानी सुनो',
    hearQuestionButton: '🔊 सवाल सुनो',
    goBackButton: 'वापस जाओ',
    noQuestionsSubtitle: 'इस आयु वर्ग के लिए प्रश्न जल्द आ रहे हैं।',
    ageLabelAge: 'आयु {age}',
    stepLabel: 'चरण',
    reflectionFallbackPrompt: 'क्या नोटिस किया?',
    hearChoiceLabel: 'यह विकल्प सुनो',
    caseCracked: 'केस सुलझा लिया, जासूस! 🔍',
    clueOf: 'सुराग',
    reflectionPlaceholder: 'अपनी सोच लिखो… (वैकल्पिक)',
  },
  es: {
    gameTitle: 'Detectives Lógicos',
    gameSubtitle: 'Piensa con claridad. Razona con valentía.',
    startButton: '🕵️ Comenzar investigación',
    nextButton: 'Siguiente →',
    retryButton: 'Intentar de nuevo',
    reflectButton: 'Reflexionar',
    continueButton: 'Continuar',
    quitButton: 'Salir',
    scenarioLabel: 'Escenario',
    challengeLabel: '¿Qué harías?',
    choiceLabel: 'Tu elección',
    reflectionLabel: 'Reflexión',
    tokenLabel: 'Fichas de planificación',
    tokenRemaining: 'restantes',
    conceptIntroTitle: 'Descubrir',
    conceptIntroSkip: 'Saltar intro',
    postSolutionSummary: 'Resumen del caso',
    postSolutionDeepDive: 'Ver análisis completo',
    sessionComplete: '¡Investigación completa!',
    detectorTitle: 'Modo detective',
    noQuestionsAvailable: 'No hay preguntas disponibles para este grupo de edad.',
    hearScenarioButton: '🔊 Escuchar historia',
    hearQuestionButton: '🔊 Escuchar pregunta',
    goBackButton: 'Volver',
    noQuestionsSubtitle: 'Las preguntas para este grupo de edad llegarán pronto.',
    ageLabelAge: 'Edad {age}',
    stepLabel: 'Paso',
    reflectionFallbackPrompt: '¿Qué notaste?',
    hearChoiceLabel: 'Escuchar esta opción',
    caseCracked: '¡Caso resuelto, detective! 🔍',
    clueOf: 'Pista',
    reflectionPlaceholder: 'Escribe tu pensamiento… (opcional)',
  },
  ar: {
    gameTitle: 'المحققون المنطقيون',
    gameSubtitle: 'فكر بوضوح. استدل بجرأة.',
    startButton: '🕵️ ابدأ التحقيق',
    nextButton: 'التالي →',
    retryButton: 'حاول مرة أخرى',
    reflectButton: 'تأمل',
    continueButton: 'استمر',
    quitButton: 'خروج',
    scenarioLabel: 'السيناريو',
    challengeLabel: 'ماذا ستفعل؟',
    choiceLabel: 'اختيارك',
    reflectionLabel: 'التأمل',
    tokenLabel: 'رموز التخطيط',
    tokenRemaining: 'متبقية',
    conceptIntroTitle: 'اكتشف',
    conceptIntroSkip: 'تخطى المقدمة',
    postSolutionSummary: 'ملخص القضية',
    postSolutionDeepDive: 'عرض التحليل الكامل',
    sessionComplete: 'اكتمل التحقيق!',
    detectorTitle: 'وضع المحقق',
    noQuestionsAvailable: 'لا توجد أسئلة متاحة لهذه الفئة العمرية.',
    hearScenarioButton: '🔊 استمع للقصة',
    hearQuestionButton: '🔊 استمع للسؤال',
    goBackButton: 'الرجوع',
    noQuestionsSubtitle: 'أسئلة هذه الفئة العمرية قادمة قريباً.',
    ageLabelAge: 'العمر {age}',
    stepLabel: 'خطوة',
    reflectionFallbackPrompt: 'ماذا لاحظت؟',
    hearChoiceLabel: 'استمع لهذا الخيار',
    caseCracked: 'حُلّت القضية أيها المحقق! 🔍',
    clueOf: 'دليل',
    reflectionPlaceholder: 'اكتب تفكيرك… (اختياري)',
  },
  de: {
    gameTitle: 'Logik-Detektive',
    gameSubtitle: 'Klar denken. Mutig schlussfolgern.',
    startButton: '🕵️ Ermittlung starten',
    nextButton: 'Weiter →',
    retryButton: 'Erneut versuchen',
    reflectButton: 'Reflektieren',
    continueButton: 'Weiter',
    quitButton: 'Beenden',
    scenarioLabel: 'Szenario',
    challengeLabel: 'Was würdest du tun?',
    choiceLabel: 'Deine Wahl',
    reflectionLabel: 'Reflexion',
    tokenLabel: 'Planungstoken',
    tokenRemaining: 'verbleibend',
    conceptIntroTitle: 'Entdecke',
    conceptIntroSkip: 'Einführung überspringen',
    postSolutionSummary: 'Fallzusammenfassung',
    postSolutionDeepDive: 'Vollständige Analyse anzeigen',
    sessionComplete: 'Ermittlung abgeschlossen!',
    detectorTitle: 'Detektivmodus',
    noQuestionsAvailable: 'Keine Fragen für diese Altersgruppe verfügbar.',
    hearScenarioButton: '🔊 Geschichte hören',
    hearQuestionButton: '🔊 Frage hören',
    goBackButton: 'Zurück',
    noQuestionsSubtitle: 'Fragen für diese Altersgruppe kommen bald.',
    ageLabelAge: 'Alter {age}',
    stepLabel: 'Schritt',
    reflectionFallbackPrompt: 'Was ist dir aufgefallen?',
    hearChoiceLabel: 'Diese Wahl anhören',
    caseCracked: 'Fall gelöst, Detektiv! 🔍',
    clueOf: 'Hinweis',
    reflectionPlaceholder: 'Schreib deinen Gedanken… (optional)',
  },
};

/** Get a UI string by key and language. Falls back to English. */
export function tUI(key: keyof LogicDetectivesUiStrings, lang: string): string {
  const l = (lang as SupportedLang) in UI_STRINGS ? (lang as SupportedLang) : 'en';
  return UI_STRINGS[l][key] ?? UI_STRINGS.en[key];
}

/** Get a localized field from a multilingual object. Falls back to English. */
export function tField(
  field: Partial<Record<SupportedLang, string>> & { en: string },
  lang: string,
): string {
  const l = lang as SupportedLang;
  return field[l] ?? field.en;
}

export type { SupportedLang, LogicDetectivesUiStrings };

